package com.serviceconnect.model;

import com.serviceconnect.model.Enums.ComplaintStatus;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "complaints")
public class Complaint {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "booking_id", nullable = false)
  private Long bookingId;

  @Column(name = "raised_by_user_id", nullable = false)
  private Long raisedByUserId;

  @Column(nullable = false, length = 160)
  private String subject;

  @Column(nullable = false, length = 500)
  private String description;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private ComplaintStatus status = ComplaintStatus.OPEN;

  @Column(name = "resolution_note", length = 500)
  private String resolutionNote = "";

  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt = Instant.now();

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public Long getBookingId() { return bookingId; }
  public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
  public Long getRaisedByUserId() { return raisedByUserId; }
  public void setRaisedByUserId(Long raisedByUserId) { this.raisedByUserId = raisedByUserId; }
  public String getSubject() { return subject; }
  public void setSubject(String subject) { this.subject = subject; }
  public String getDescription() { return description; }
  public void setDescription(String description) { this.description = description; }
  public ComplaintStatus getStatus() { return status; }
  public void setStatus(ComplaintStatus status) { this.status = status; }
  public String getResolutionNote() { return resolutionNote; }
  public void setResolutionNote(String resolutionNote) { this.resolutionNote = resolutionNote; }
  public Instant getCreatedAt() { return createdAt; }
  public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
