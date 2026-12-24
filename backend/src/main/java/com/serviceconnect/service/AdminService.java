package com.serviceconnect.service;

import com.serviceconnect.dto.Dtos.CategoryRequest;
import com.serviceconnect.dto.Dtos.ComplaintResolutionRequest;
import com.serviceconnect.model.*;
import com.serviceconnect.model.Enums.*;
import com.serviceconnect.repository.*;
import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class AdminService {

  private final UserRepository userRepo;
  private final ProviderRepository providerRepo;
  private final CategoryRepository categoryRepo;
  private final BookingRepository bookingRepo;
  private final PaymentRepository paymentRepo;
  private final ComplaintRepository complaintRepo;
  private final MarketplaceService marketplaceService;

  public AdminService(
      UserRepository userRepo,
      ProviderRepository providerRepo,
      CategoryRepository categoryRepo,
      BookingRepository bookingRepo,
      PaymentRepository paymentRepo,
      ComplaintRepository complaintRepo,
      MarketplaceService marketplaceService) {
    this.userRepo = userRepo;
    this.providerRepo = providerRepo;
    this.categoryRepo = categoryRepo;
    this.bookingRepo = bookingRepo;
    this.paymentRepo = paymentRepo;
    this.complaintRepo = complaintRepo;
    this.marketplaceService = marketplaceService;
  }

  public List<Map<String, Object>> getAllProviders() {
    return providerRepo.findAll().stream().map(marketplaceService::enrichProvider).toList();
  }

  public Map<String, Object> updateProviderApproval(Long providerId, String statusStr) {
    ProviderProfile p = providerRepo.findById(providerId)
        .orElseThrow(() -> new IllegalArgumentException("Provider not found."));
    ApprovalStatus status = ApprovalStatus.valueOf(statusStr.trim().toUpperCase());
    p.setApprovalStatus(status);
    p.setVerified(status == ApprovalStatus.APPROVED);
    return Map.of("ok", true, "provider", marketplaceService.enrichProvider(providerRepo.save(p)));
  }

  public Map<String, Object> addCategory(CategoryRequest req) {
    if (categoryRepo.existsByNameIgnoreCase(req.name().trim())) {
      throw new IllegalStateException("Category already exists.");
    }
    Category c = new Category();
    c.setName(req.name().trim());
    c.setIcon(req.icon() != null && !req.icon().isBlank() ? req.icon().trim() : "🛠️");
    c.setDescription(req.description() != null && !req.description().isBlank()
        ? req.description().trim()
        : "Local doorstep service category.");
    c.setActive(true);
    return Map.of("ok", true, "category", categoryRepo.save(c));
  }

  public Map<String, Object> toggleCategory(Long categoryId) {
    Category c = categoryRepo.findById(categoryId)
        .orElseThrow(() -> new IllegalArgumentException("Category not found."));
    c.setActive(!c.isActive());
    return Map.of("ok", true, "category", categoryRepo.save(c));
  }

  public List<Map<String, Object>> getAllUsers() {
    return userRepo.findAll().stream().map(AuthService::toSafeUser).toList();
  }

  public Map<String, Object> toggleUserStatus(Long userId) {
    User u = userRepo.findById(userId)
        .orElseThrow(() -> new IllegalArgumentException("User not found."));
    if (u.getRole() == Role.ADMIN) {
      throw new IllegalStateException("Admin account cannot be suspended.");
    }
    u.setStatus(u.getStatus() == AccountStatus.ACTIVE ? AccountStatus.SUSPENDED : AccountStatus.ACTIVE);
    return Map.of("ok", true, "user", AuthService.toSafeUser(userRepo.save(u)));
  }

  public List<Map<String, Object>> getAllComplaints() {
    return complaintRepo.findAllByOrderByCreatedAtDesc().stream().map(c -> {
      User u = userRepo.findById(c.getRaisedByUserId()).orElse(null);
      Booking b = bookingRepo.findById(c.getBookingId()).orElse(null);
      Map<String, Object> m = new LinkedHashMap<>();
      m.put("id", c.getId());
      m.put("bookingId", c.getBookingId());
      m.put("bookingCode", b != null ? b.getBookingCode() : "SC-" + c.getBookingId());
      m.put("raisedByUserId", c.getRaisedByUserId());
      m.put("userName", u != null ? u.getName() : "Customer");
      m.put("subject", c.getSubject());
      m.put("description", c.getDescription());
      m.put("status", c.getStatus().name());
      m.put("resolutionNote", c.getResolutionNote());
      m.put("createdAt", c.getCreatedAt());
      return m;
    }).toList();
  }

  public Map<String, Object> resolveComplaint(Long complaintId, ComplaintResolutionRequest req) {
    Complaint c = complaintRepo.findById(complaintId)
        .orElseThrow(() -> new IllegalArgumentException("Support ticket not found."));
    c.setStatus(ComplaintStatus.valueOf(req.status().trim().toUpperCase()));
    c.setResolutionNote(req.resolutionNote() != null ? req.resolutionNote().trim() : "");
    return Map.of("ok", true, "complaint", complaintRepo.save(c));
  }

  public Map<String, Object> getBusinessReport() {
    List<Booking> allBookings = bookingRepo.findAll();
    List<Payment> paidPayments = paymentRepo.findAll().stream()
        .filter(p -> p.getStatus() == PaymentStatus.PAID)
        .toList();

    BigDecimal grossRevenue = paidPayments.stream().map(Payment::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
    BigDecimal platformCommission = paidPayments.stream().map(Payment::getCommissionAmount).reduce(BigDecimal.ZERO, BigDecimal::add);

    long completedBookings = allBookings.stream().filter(b -> b.getStatus() == BookingStatus.COMPLETED).count();
    long openComplaints = complaintRepo.findAll().stream().filter(c -> c.getStatus() != ComplaintStatus.RESOLVED).count();

    List<Map<String, Object>> categoryBreakdown = categoryRepo.findAll().stream().map(c -> {
      long count = allBookings.stream().filter(b -> b.getCategoryId().equals(c.getId())).count();
      BigDecimal rev = allBookings.stream()
          .filter(b -> b.getCategoryId().equals(c.getId()) && b.getStatus() == BookingStatus.COMPLETED)
          .map(Booking::getAmount)
          .reduce(BigDecimal.ZERO, BigDecimal::add);
      Map<String, Object> row = new LinkedHashMap<>();
      row.put("id", c.getId());
      row.put("name", c.getName());
      row.put("icon", c.getIcon());
      row.put("bookingsCount", count);
      row.put("revenue", rev);
      return row;
    }).toList();

    List<Map<String, Object>> statusBreakdown = List.of(BookingStatus.values()).stream().map(st -> {
      long cnt = allBookings.stream().filter(b -> b.getStatus() == st).count();
      Map<String, Object> row = new LinkedHashMap<>();
      row.put("status", st.name());
      row.put("count", cnt);
      return row;
    }).toList();

    Map<String, Object> report = new LinkedHashMap<>();
    report.put("totalUsers", userRepo.count());
    report.put("totalProviders", providerRepo.count());
    report.put("pendingApprovals", providerRepo.countByApprovalStatus(ApprovalStatus.PENDING));
    report.put("totalBookings", allBookings.size());
    report.put("completedBookings", completedBookings);
    report.put("openComplaints", openComplaints);
    report.put("grossRevenue", grossRevenue);
    report.put("platformCommission", platformCommission);
    report.put("categoryBreakdown", categoryBreakdown);
    report.put("statusBreakdown", statusBreakdown);
    return report;
  }
}
