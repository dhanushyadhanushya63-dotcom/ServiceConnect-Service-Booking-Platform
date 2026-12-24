package com.serviceconnect.model;

import com.serviceconnect.model.Enums.PaymentMethod;
import com.serviceconnect.model.Enums.PaymentStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "payments")
public class Payment {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "booking_id", nullable = false, unique = true)
  private Long bookingId;

  @Column(nullable = false, precision = 10, scale = 2)
  private BigDecimal amount;

  @Column(name = "commission_amount", nullable = false, precision = 10, scale = 2)
  private BigDecimal commissionAmount = BigDecimal.ZERO;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 16)
  private PaymentMethod method = PaymentMethod.UPI;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 16)
  private PaymentStatus status = PaymentStatus.PENDING;

  @Column(name = "paid_at")
  private Instant paidAt;

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public Long getBookingId() { return bookingId; }
  public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
  public BigDecimal getAmount() { return amount; }
  public void setAmount(BigDecimal amount) { this.amount = amount; }
  public BigDecimal getCommissionAmount() { return commissionAmount; }
  public void setCommissionAmount(BigDecimal commissionAmount) { this.commissionAmount = commissionAmount; }
  public PaymentMethod getMethod() { return method; }
  public void setMethod(PaymentMethod method) { this.method = method; }
  public PaymentStatus getStatus() { return status; }
  public void setStatus(PaymentStatus status) { this.status = status; }
  public Instant getPaidAt() { return paidAt; }
  public void setPaidAt(Instant paidAt) { this.paidAt = paidAt; }
}
