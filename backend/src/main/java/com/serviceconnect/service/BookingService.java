package com.serviceconnect.service;

import com.serviceconnect.dto.Dtos.ComplaintRequest;
import com.serviceconnect.dto.Dtos.CreateBookingRequest;
import com.serviceconnect.dto.Dtos.ReviewRequest;
import com.serviceconnect.model.*;
import com.serviceconnect.model.Enums.*;
import com.serviceconnect.repository.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {

  private static final Map<BookingStatus, List<BookingStatus>> ALLOWED_TRANSITIONS = Map.of(
      BookingStatus.PENDING, List.of(BookingStatus.ACCEPTED, BookingStatus.REJECTED, BookingStatus.CANCELLED),
      BookingStatus.ACCEPTED, List.of(BookingStatus.IN_PROGRESS, BookingStatus.CANCELLED),
      BookingStatus.IN_PROGRESS, List.of(BookingStatus.COMPLETED),
      BookingStatus.COMPLETED, List.of(),
      BookingStatus.REJECTED, List.of(),
      BookingStatus.CANCELLED, List.of()
  );

  private final BookingRepository bookingRepo;
  private final ProviderRepository providerRepo;
  private final ServiceOfferingRepository serviceRepo;
  private final CategoryRepository categoryRepo;
  private final UserRepository userRepo;
  private final PaymentRepository paymentRepo;
  private final ReviewRepository reviewRepo;
  private final ComplaintRepository complaintRepo;

  public BookingService(
      BookingRepository bookingRepo,
      ProviderRepository providerRepo,
      ServiceOfferingRepository serviceRepo,
      CategoryRepository categoryRepo,
      UserRepository userRepo,
      PaymentRepository paymentRepo,
      ReviewRepository reviewRepo,
      ComplaintRepository complaintRepo) {
    this.bookingRepo = bookingRepo;
    this.providerRepo = providerRepo;
    this.serviceRepo = serviceRepo;
    this.categoryRepo = categoryRepo;
    this.userRepo = userRepo;
    this.paymentRepo = paymentRepo;
    this.reviewRepo = reviewRepo;
    this.complaintRepo = complaintRepo;
  }

  @Transactional
  public Map<String, Object> createBooking(CreateBookingRequest req) {
    ProviderProfile provider = providerRepo.findById(req.providerId())
        .orElseThrow(() -> new IllegalArgumentException("Selected professional not found."));
    if (!provider.isAvailable()) {
      throw new IllegalStateException("This professional is currently unavailable.");
    }
    ServiceOffering service = serviceRepo.findById(req.serviceId())
        .orElseThrow(() -> new IllegalArgumentException("Selected service not found."));

    Booking booking = new Booking();
    booking.setBookingCode("SC-TEMP");
    booking.setCustomerId(req.customerId());
    booking.setProviderId(provider.getId());
    booking.setServiceId(service.getId());
    booking.setCategoryId(service.getCategoryId());
    booking.setServiceDate(req.serviceDate());
    booking.setTimeSlot(req.timeSlot().trim());
    booking.setAddress(req.address().trim());
    booking.setNotes(req.notes() != null ? req.notes().trim() : "");
    booking.setStatus(BookingStatus.PENDING);
    booking.setAmount(service.getBasePrice());
    booking = bookingRepo.save(booking);

    booking.setBookingCode("SC-" + (5000 + booking.getId()));
    booking = bookingRepo.save(booking);

    Payment payment = new Payment();
    payment.setBookingId(booking.getId());
    payment.setAmount(service.getBasePrice());
    payment.setCommissionAmount(service.getBasePrice().multiply(BigDecimal.valueOf(0.10)).setScale(2, RoundingMode.HALF_UP));
    PaymentMethod method = PaymentMethod.UPI;
    if (req.paymentMethod() != null) {
      try {
        method = PaymentMethod.valueOf(req.paymentMethod().trim().toUpperCase());
      } catch (IllegalArgumentException ignored) {}
    }
    payment.setMethod(method);
    payment.setStatus(PaymentStatus.PENDING);
    paymentRepo.save(payment);

    return Map.of("ok", true, "booking", enrichBooking(booking));
  }

  public List<Map<String, Object>> getBookingsForCustomer(Long customerId) {
    return bookingRepo.findByCustomerIdOrderByCreatedAtDesc(customerId).stream().map(this::enrichBooking).toList();
  }

  public List<Map<String, Object>> getBookingsForProvider(Long providerId) {
    return bookingRepo.findByProviderIdOrderByCreatedAtDesc(providerId).stream().map(this::enrichBooking).toList();
  }

  public List<Map<String, Object>> getAllBookings() {
    return bookingRepo.findAllByOrderByCreatedAtDesc().stream().map(this::enrichBooking).toList();
  }

  @Transactional
  public Map<String, Object> updateStatus(Long bookingId, String nextStatusStr) {
    Booking booking = bookingRepo.findById(bookingId)
        .orElseThrow(() -> new IllegalArgumentException("Booking not found."));

    BookingStatus nextStatus;
    try {
      nextStatus = BookingStatus.valueOf(nextStatusStr.trim().toUpperCase());
    } catch (IllegalArgumentException ex) {
      throw new IllegalArgumentException("Invalid booking status: " + nextStatusStr);
    }

    List<BookingStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(booking.getStatus(), List.of());
    if (!allowed.contains(nextStatus)) {
      throw new IllegalStateException("Cannot transition booking from " + booking.getStatus() + " to " + nextStatus);
    }

    booking.setStatus(nextStatus);
    booking = bookingRepo.save(booking);

    paymentRepo.findByBookingId(booking.getId()).ifPresent(p -> {
      if (nextStatus == BookingStatus.COMPLETED) {
        p.setStatus(PaymentStatus.PAID);
        p.setPaidAt(Instant.now());
      } else if (nextStatus == BookingStatus.REJECTED || nextStatus == BookingStatus.CANCELLED) {
        p.setStatus(PaymentStatus.REFUNDED);
      }
      paymentRepo.save(p);
    });

    if (nextStatus == BookingStatus.COMPLETED) {
      recalculateProviderStats(booking.getProviderId());
    }
    return Map.of("ok", true, "booking", enrichBooking(booking));
  }

  @Transactional
  public Map<String, Object> submitReview(ReviewRequest req) {
    Booking booking = bookingRepo.findById(req.bookingId())
        .orElseThrow(() -> new IllegalArgumentException("Booking not found."));
    if (booking.getStatus() != BookingStatus.COMPLETED) {
      throw new IllegalStateException("Only completed services can be reviewed.");
    }
    if (reviewRepo.existsByBookingId(booking.getId())) {
      throw new IllegalStateException("You already reviewed this service.");
    }

    Review review = new Review();
    review.setBookingId(booking.getId());
    review.setCustomerId(req.customerId());
    review.setProviderId(booking.getProviderId());
    review.setRating(req.rating());
    review.setComment(req.comment().trim());
    review = reviewRepo.save(review);

    recalculateProviderStats(booking.getProviderId());
    return Map.of("ok", true, "review", review);
  }

  public Map<String, Object> createComplaint(ComplaintRequest req) {
    Complaint c = new Complaint();
    c.setBookingId(req.bookingId());
    c.setRaisedByUserId(req.raisedByUserId());
    c.setSubject(req.subject().trim());
    c.setDescription(req.description().trim());
    c.setStatus(ComplaintStatus.OPEN);
    return Map.of("ok", true, "complaint", complaintRepo.save(c));
  }

  private void recalculateProviderStats(Long providerId) {
    providerRepo.findById(providerId).ifPresent(p -> {
      List<Review> reviews = reviewRepo.findByProviderIdOrderByCreatedAtDesc(providerId);
      p.setReviewCount(reviews.size());
      if (!reviews.isEmpty()) {
        double avg = reviews.stream().mapToInt(Review::getRating).average().orElse(0.0);
        p.setRatingAvg(BigDecimal.valueOf(avg).setScale(1, RoundingMode.HALF_UP));
      }
      long completed = bookingRepo.countByProviderIdAndStatus(providerId, BookingStatus.COMPLETED);
      p.setCompletedJobs((int) completed);
      providerRepo.save(p);
    });
  }

  public Map<String, Object> enrichBooking(Booking b) {
    User customer = userRepo.findById(b.getCustomerId()).orElse(null);
    ProviderProfile prov = providerRepo.findById(b.getProviderId()).orElse(null);
    User provUser = prov != null ? userRepo.findById(prov.getUserId()).orElse(null) : null;
    ServiceOffering svc = serviceRepo.findById(b.getServiceId()).orElse(null);
    Category cat = categoryRepo.findById(b.getCategoryId()).orElse(null);
    Payment payment = paymentRepo.findByBookingId(b.getId()).orElse(null);

    Map<String, Object> m = new LinkedHashMap<>();
    m.put("id", b.getId());
    m.put("bookingCode", b.getBookingCode());
    m.put("customerId", b.getCustomerId());
    m.put("providerId", b.getProviderId());
    m.put("serviceId", b.getServiceId());
    m.put("categoryId", b.getCategoryId());
    m.put("serviceDate", b.getServiceDate());
    m.put("timeSlot", b.getTimeSlot());
    m.put("address", b.getAddress());
    m.put("notes", b.getNotes());
    m.put("status", b.getStatus().name());
    m.put("amount", b.getAmount());
    m.put("createdAt", b.getCreatedAt());
    m.put("updatedAt", b.getUpdatedAt());
    m.put("customerName", customer != null ? customer.getName() : "Customer");
    m.put("customerPhone", customer != null ? customer.getPhone() : "");
    m.put("providerName", provUser != null ? provUser.getName() : "Professional");
    m.put("providerPhone", provUser != null ? provUser.getPhone() : "");
    m.put("providerArea", prov != null ? prov.getArea() : "");
    m.put("serviceName", svc != null ? svc.getName() : "Service");
    m.put("categoryName", cat != null ? cat.getName() : "General");
    m.put("categoryIcon", cat != null ? cat.getIcon() : "🛠️");
    m.put("payment", payment);
    return m;
  }
}
