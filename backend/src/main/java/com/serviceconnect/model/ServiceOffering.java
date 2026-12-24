package com.serviceconnect.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "services")
public class ServiceOffering {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "provider_id", nullable = false)
  private Long providerId;

  @Column(name = "category_id", nullable = false)
  private Long categoryId;

  @Column(nullable = false, length = 140)
  private String name;

  @Column(nullable = false, length = 255)
  private String description;

  @Column(name = "base_price", nullable = false, precision = 10, scale = 2)
  private BigDecimal basePrice;

  @Column(name = "duration_mins", nullable = false)
  private int durationMins = 60;

  @Column(nullable = false)
  private boolean active = true;

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public Long getProviderId() { return providerId; }
  public void setProviderId(Long providerId) { this.providerId = providerId; }
  public Long getCategoryId() { return categoryId; }
  public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
  public String getDescription() { return description; }
  public void setDescription(String description) { this.description = description; }
  public BigDecimal getBasePrice() { return basePrice; }
  public void setBasePrice(BigDecimal basePrice) { this.basePrice = basePrice; }
  public int getDurationMins() { return durationMins; }
  public void setDurationMins(int durationMins) { this.durationMins = durationMins; }
  public boolean isActive() { return active; }
  public void setActive(boolean active) { this.active = active; }
}
