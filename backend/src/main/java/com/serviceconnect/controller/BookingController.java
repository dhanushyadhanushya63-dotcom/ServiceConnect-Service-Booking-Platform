package com.serviceconnect.controller;

import com.serviceconnect.dto.Dtos.ComplaintRequest;
import com.serviceconnect.dto.Dtos.CreateBookingRequest;
import com.serviceconnect.dto.Dtos.ReviewRequest;
import com.serviceconnect.dto.Dtos.StatusUpdateRequest;
import com.serviceconnect.service.BookingService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class BookingController {

  private final BookingService bookingService;

  public BookingController(BookingService bookingService) {
    this.bookingService = bookingService;
  }

  @PostMapping("/bookings")
  public Map<String, Object> createBooking(@Valid @RequestBody CreateBookingRequest request) {
    return bookingService.createBooking(request);
  }

  @GetMapping("/bookings/customer/{customerId}")
  public List<Map<String, Object>> getCustomerBookings(@PathVariable Long customerId) {
    return bookingService.getBookingsForCustomer(customerId);
  }

  @GetMapping("/bookings/provider/{providerId}")
  public List<Map<String, Object>> getProviderBookings(@PathVariable Long providerId) {
    return bookingService.getBookingsForProvider(providerId);
  }

  @PatchMapping("/bookings/{bookingId}/status")
  public Map<String, Object> updateStatus(
      @PathVariable Long bookingId,
      @Valid @RequestBody StatusUpdateRequest request) {
    return bookingService.updateStatus(bookingId, request.status());
  }

  @PostMapping("/reviews")
  public Map<String, Object> submitReview(@Valid @RequestBody ReviewRequest request) {
    return bookingService.submitReview(request);
  }

  @PostMapping("/complaints")
  public Map<String, Object> createComplaint(@Valid @RequestBody ComplaintRequest request) {
    return bookingService.createComplaint(request);
  }
}
