package com.serviceconnect.model;

import com.serviceconnect.model.Enums.BookingStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "bookings")
public class Booking {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "booking_code", nullable = false, unique = true, length = 24)
  private String bookingCode;

  @Column(name = "customer_id", nullable = false)
  private Long customerId;

  @Column(name = "provider_id", nullable = false)
  private Long providerId;

  @Column(name = "service_id", nullable = false)
  private Long serviceId;

  @Column(name = "category_id", nullable = false)
  private Long categoryId;

  @Column(name = "service_date", nullable = false)
  private LocalDate serviceDate;

  @Column(name = "time_slot", nullable = false, length = 60)
  private String timeSlot;

  @Column(nullable = false, length = 255)
  private String address;

  @Column(length = 255)
  private String notes;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private BookingStatus status = BookingStatus.PENDING;

  @Column(nullable = false, precision = 10, scale = 2)
  private BigDecimal amount;

  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt = Instant.now();

  @Column(name = "updated_at", nullable = false)
  private Instant updatedAt = Instant.now();

  @PreUpdate
  public void onUpdate() {
    this.updatedAt = Instant.now();
  }

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getBookingCode() { return bookingCode; }
  public void setBookingCode(String bookingCode) { this.bookingCode = bookingCode; }
  public Long getCustomerId() { return customerId; }
  public void setCustomerId(Long customerId) { this.customerId = customerId; }
  public Long getProviderId() { return providerId; }
  public void setProviderId(Long providerId) { this.providerId = providerId; }
  public Long getServiceId() { return serviceId; }
  public void setServiceId(Long serviceId) { this.serviceId = serviceId; }
  public Long getCategoryId() { return categoryId; }
  public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
  public LocalDate getServiceDate() { return serviceDate; }
  public void setServiceDate(LocalDate serviceDate) { this.serviceDate = serviceDate; }
  public String getTimeSlot() { return timeSlot; }
  public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }
  public String getAddress() { return address; }
  public void setAddress(String address) { this.address = address; }
  public String getNotes() { return notes; }
  public void setNotes(String notes) { this.notes = notes; }
  public BookingStatus getStatus() { return status; }
  public void setStatus(BookingStatus status) { this.status = status; }
  public BigDecimal getAmount() { return amount; }
  public void setAmount(BigDecimal amount) { this.amount = amount; }
  public Instant getCreatedAt() { return createdAt; }
  public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
  public Instant getUpdatedAt() { return updatedAt; }
  public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
