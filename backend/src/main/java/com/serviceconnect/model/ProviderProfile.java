package com.serviceconnect.model;

import com.serviceconnect.model.Enums.ApprovalStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "providers")
public class ProviderProfile {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "user_id", nullable = false, unique = true)
  private Long userId;

  @Column(name = "category_id", nullable = false)
  private Long categoryId;

  @Column(nullable = false, columnDefinition = "TEXT")
  private String bio;

  @Column(name = "experience_years", nullable = false)
  private int experienceYears = 1;

  @Column(nullable = false, length = 80)
  private String city = "Chennai";

  @Column(nullable = false, length = 140)
  private String area;

  @Column(nullable = false)
  private boolean available = true;

  @Column(name = "working_hours", nullable = false, length = 80)
  private String workingHours = "09:00 AM – 07:00 PM";

  @Enumerated(EnumType.STRING)
  @Column(name = "approval_status", nullable = false, length = 20)
  private ApprovalStatus approvalStatus = ApprovalStatus.PENDING;

  @Column(nullable = false)
  private boolean verified = false;

  @Column(name = "completed_jobs", nullable = false)
  private int completedJobs = 0;

  @Column(name = "rating_avg", nullable = false, precision = 3, scale = 1)
  private BigDecimal ratingAvg = BigDecimal.ZERO;

  @Column(name = "review_count", nullable = false)
  private int reviewCount = 0;

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public Long getUserId() { return userId; }
  public void setUserId(Long userId) { this.userId = userId; }
  public Long getCategoryId() { return categoryId; }
  public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
  public String getBio() { return bio; }
  public void setBio(String bio) { this.bio = bio; }
  public int getExperienceYears() { return experienceYears; }
  public void setExperienceYears(int experienceYears) { this.experienceYears = experienceYears; }
  public String getCity() { return city; }
  public void setCity(String city) { this.city = city; }
  public String getArea() { return area; }
  public void setArea(String area) { this.area = area; }
  public boolean isAvailable() { return available; }
  public void setAvailable(boolean available) { this.available = available; }
  public String getWorkingHours() { return workingHours; }
  public void setWorkingHours(String workingHours) { this.workingHours = workingHours; }
  public ApprovalStatus getApprovalStatus() { return approvalStatus; }
  public void setApprovalStatus(ApprovalStatus approvalStatus) { this.approvalStatus = approvalStatus; }
  public boolean isVerified() { return verified; }
  public void setVerified(boolean verified) { this.verified = verified; }
  public int getCompletedJobs() { return completedJobs; }
  public void setCompletedJobs(int completedJobs) { this.completedJobs = completedJobs; }
  public BigDecimal getRatingAvg() { return ratingAvg; }
  public void setRatingAvg(BigDecimal ratingAvg) { this.ratingAvg = ratingAvg; }
  public int getReviewCount() { return reviewCount; }
  public void setReviewCount(int reviewCount) { this.reviewCount = reviewCount; }
}
