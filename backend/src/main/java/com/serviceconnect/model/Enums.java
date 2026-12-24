package com.serviceconnect.model;

public final class Enums {
  private Enums() {}

  public enum Role { CUSTOMER, PROVIDER, ADMIN }
  public enum AccountStatus { ACTIVE, SUSPENDED }
  public enum ApprovalStatus { PENDING, APPROVED, REJECTED }
  public enum BookingStatus { PENDING, ACCEPTED, IN_PROGRESS, COMPLETED, REJECTED, CANCELLED }
  public enum PaymentMethod { UPI, CASH, CARD }
  public enum PaymentStatus { PENDING, PAID, REFUNDED }
  public enum ComplaintStatus { OPEN, IN_REVIEW, RESOLVED }
}
