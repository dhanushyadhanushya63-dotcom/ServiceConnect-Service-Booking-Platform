package com.serviceconnect.controller;

import com.serviceconnect.dto.Dtos.CategoryRequest;
import com.serviceconnect.dto.Dtos.ComplaintResolutionRequest;
import com.serviceconnect.dto.Dtos.StatusUpdateRequest;
import com.serviceconnect.service.AdminService;
import com.serviceconnect.service.BookingService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

  private final AdminService adminService;
  private final BookingService bookingService;

  public AdminController(AdminService adminService, BookingService bookingService) {
    this.adminService = adminService;
    this.bookingService = bookingService;
  }

  @GetMapping("/providers")
  public List<Map<String, Object>> getAllProviders() {
    return adminService.getAllProviders();
  }

  @PatchMapping("/providers/{providerId}/approval")
  public Map<String, Object> updateProviderApproval(
      @PathVariable Long providerId,
      @Valid @RequestBody StatusUpdateRequest request) {
    return adminService.updateProviderApproval(providerId, request.status());
  }

  @GetMapping("/bookings")
  public List<Map<String, Object>> getAllBookings() {
    return bookingService.getAllBookings();
  }

  @PostMapping("/categories")
  public Map<String, Object> addCategory(@Valid @RequestBody CategoryRequest request) {
    return adminService.addCategory(request);
  }

  @PatchMapping("/categories/{categoryId}/toggle")
  public Map<String, Object> toggleCategory(@PathVariable Long categoryId) {
    return adminService.toggleCategory(categoryId);
  }

  @GetMapping("/users")
  public List<Map<String, Object>> getAllUsers() {
    return adminService.getAllUsers();
  }

  @PatchMapping("/users/{userId}/toggle")
  public Map<String, Object> toggleUserStatus(@PathVariable Long userId) {
    return adminService.toggleUserStatus(userId);
  }

  @GetMapping("/complaints")
  public List<Map<String, Object>> getAllComplaints() {
    return adminService.getAllComplaints();
  }

  @PatchMapping("/complaints/{complaintId}")
  public Map<String, Object> resolveComplaint(
      @PathVariable Long complaintId,
      @Valid @RequestBody ComplaintResolutionRequest request) {
    return adminService.resolveComplaint(complaintId, request);
  }

  @GetMapping("/reports")
  public Map<String, Object> getBusinessReport() {
    return adminService.getBusinessReport();
  }
}
