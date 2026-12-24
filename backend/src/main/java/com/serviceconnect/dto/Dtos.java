package com.serviceconnect.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public final class Dtos {
  private Dtos() {}

  public record LoginRequest(
      @NotBlank @Email String email,
      @NotBlank String password
  ) {}

  public record RegisterRequest(
      @NotBlank String name,
      @NotBlank @Email String email,
      @NotBlank @Size(min = 6) String password,
      @NotBlank String phone,
      String role,
      String city,
      Long categoryId,
      Integer experienceYears,
      String area,
      String serviceName,
      BigDecimal basePrice,
      String bio
  ) {}

  public record CategoryRequest(
      @NotBlank String name,
      String icon,
      String description
  ) {}

  public record ProviderUpdateRequest(
      Boolean available,
      String bio,
      String area,
      String city,
      String workingHours,
      Integer experienceYears,
      Long categoryId
  ) {}

  public record ServiceCreateRequest(
      @NotBlank String name,
      String description,
      @NotNull @DecimalMin("1.0") BigDecimal basePrice,
      @Min(15) Integer durationMins
  ) {}

  public record CreateBookingRequest(
      @NotNull Long customerId,
      @NotNull Long providerId,
      @NotNull Long serviceId,
      @NotNull LocalDate serviceDate,
      @NotBlank String timeSlot,
      @NotBlank String address,
      String notes,
      String paymentMethod
  ) {}

  public record StatusUpdateRequest(@NotBlank String status) {}

  public record ReviewRequest(
      @NotNull Long bookingId,
      @NotNull Long customerId,
      @Min(1) @Max(5) int rating,
      @NotBlank String comment
  ) {}

  public record ComplaintRequest(
      @NotNull Long bookingId,
      @NotNull Long raisedByUserId,
      @NotBlank String subject,
      @NotBlank String description
  ) {}

  public record ComplaintResolutionRequest(
      @NotBlank String status,
      String resolutionNote
  ) {}
}
