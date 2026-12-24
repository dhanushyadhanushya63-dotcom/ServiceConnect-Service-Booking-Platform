package com.serviceconnect.service;

import com.serviceconnect.dto.Dtos.ProviderUpdateRequest;
import com.serviceconnect.dto.Dtos.ServiceCreateRequest;
import com.serviceconnect.model.Category;
import com.serviceconnect.model.Enums.ApprovalStatus;
import com.serviceconnect.model.ProviderProfile;
import com.serviceconnect.model.Review;
import com.serviceconnect.model.ServiceOffering;
import com.serviceconnect.model.User;
import com.serviceconnect.repository.CategoryRepository;
import com.serviceconnect.repository.ProviderRepository;
import com.serviceconnect.repository.ReviewRepository;
import com.serviceconnect.repository.ServiceOfferingRepository;
import com.serviceconnect.repository.UserRepository;
import java.math.BigDecimal;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class MarketplaceService {

  private final CategoryRepository categoryRepo;
  private final ProviderRepository providerRepo;
  private final UserRepository userRepo;
  private final ServiceOfferingRepository serviceRepo;
  private final ReviewRepository reviewRepo;

  public MarketplaceService(
      CategoryRepository categoryRepo,
      ProviderRepository providerRepo,
      UserRepository userRepo,
      ServiceOfferingRepository serviceRepo,
      ReviewRepository reviewRepo) {
    this.categoryRepo = categoryRepo;
    this.providerRepo = providerRepo;
    this.userRepo = userRepo;
    this.serviceRepo = serviceRepo;
    this.reviewRepo = reviewRepo;
  }

  public List<Map<String, Object>> getCategories(boolean includeInactive) {
    List<Category> list = includeInactive ? categoryRepo.findAll() : categoryRepo.findByActiveTrue();
    return list.stream().map(c -> {
      Map<String, Object> m = new LinkedHashMap<>();
      m.put("id", c.getId());
      m.put("name", c.getName());
      m.put("icon", c.getIcon());
      m.put("description", c.getDescription());
      m.put("active", c.isActive());
      m.put("providerCount", providerRepo.countByCategoryIdAndApprovalStatus(c.getId(), ApprovalStatus.APPROVED));
      return m;
    }).toList();
  }

  public List<Map<String, Object>> getApprovedProviders(Long categoryId, String query, String city, boolean availableOnly, String sortBy) {
    List<Map<String, Object>> list = providerRepo.findByApprovalStatus(ApprovalStatus.APPROVED).stream()
        .filter(p -> categoryId == null || p.getCategoryId().equals(categoryId))
        .filter(p -> !availableOnly || p.isAvailable())
        .filter(p -> city == null || city.isBlank() || "ALL".equalsIgnoreCase(city) || p.getCity().equalsIgnoreCase(city.trim()))
        .map(this::enrichProvider)
        .filter(m -> {
          if (query == null || query.isBlank()) return true;
          String q = query.trim().toLowerCase();
          @SuppressWarnings("unchecked")
          List<ServiceOffering> svcs = (List<ServiceOffering>) m.get("services");
          return String.valueOf(m.get("name")).toLowerCase().contains(q)
              || String.valueOf(m.get("categoryName")).toLowerCase().contains(q)
              || String.valueOf(m.get("area")).toLowerCase().contains(q)
              || String.valueOf(m.get("bio")).toLowerCase().contains(q)
              || svcs.stream().anyMatch(s -> s.getName().toLowerCase().contains(q));
        })
        .toList();

    Comparator<Map<String, Object>> cmp = switch (sortBy == null ? "rating" : sortBy) {
      case "price_asc" -> Comparator.comparing(m -> (BigDecimal) m.get("startingPrice"));
      case "experience" -> Comparator.comparing((Map<String, Object> m) -> (Integer) m.get("experienceYears")).reversed();
      default -> Comparator.comparing((Map<String, Object> m) -> (BigDecimal) m.get("ratingAvg")).reversed();
    };
    return list.stream().sorted(cmp).toList();
  }

  public Map<String, Object> getProviderById(Long providerId) {
    ProviderProfile p = providerRepo.findById(providerId)
        .orElseThrow(() -> new IllegalArgumentException("Provider not found."));
    return enrichProvider(p);
  }

  public Map<String, Object> getProviderByUserId(Long userId) {
    ProviderProfile p = providerRepo.findByUserId(userId)
        .orElseThrow(() -> new IllegalArgumentException("Provider profile not found for user."));
    return enrichProvider(p);
  }

  public Map<String, Object> updateProviderProfile(Long providerId, ProviderUpdateRequest req) {
    ProviderProfile p = providerRepo.findById(providerId)
        .orElseThrow(() -> new IllegalArgumentException("Provider profile not found."));
    if (req.available() != null) p.setAvailable(req.available());
    if (req.bio() != null) p.setBio(req.bio().trim());
    if (req.area() != null) p.setArea(req.area().trim());
    if (req.city() != null) p.setCity(req.city().trim());
    if (req.workingHours() != null) p.setWorkingHours(req.workingHours().trim());
    if (req.experienceYears() != null) p.setExperienceYears(Math.max(0, req.experienceYears()));
    if (req.categoryId() != null) p.setCategoryId(req.categoryId());
    return Map.of("ok", true, "provider", enrichProvider(providerRepo.save(p)));
  }

  public Map<String, Object> addProviderService(Long providerId, ServiceCreateRequest req) {
    ProviderProfile p = providerRepo.findById(providerId)
        .orElseThrow(() -> new IllegalArgumentException("Provider not found."));
    ServiceOffering svc = new ServiceOffering();
    svc.setProviderId(p.getId());
    svc.setCategoryId(p.getCategoryId());
    svc.setName(req.name().trim());
    svc.setDescription(req.description() != null && !req.description().isBlank() ? req.description().trim() : "Standard doorstep service.");
    svc.setBasePrice(req.basePrice());
    svc.setDurationMins(req.durationMins() != null ? req.durationMins() : 60);
    svc.setActive(true);
    return Map.of("ok", true, "service", serviceRepo.save(svc));
  }

  public Map<String, Object> deleteProviderService(Long serviceId) {
    ServiceOffering svc = serviceRepo.findById(serviceId)
        .orElseThrow(() -> new IllegalArgumentException("Service not found."));
    svc.setActive(false);
    serviceRepo.save(svc);
    return Map.of("ok", true);
  }

  public Map<String, Object> enrichProvider(ProviderProfile p) {
    User u = userRepo.findById(p.getUserId()).orElse(null);
    Category c = categoryRepo.findById(p.getCategoryId()).orElse(null);
    List<ServiceOffering> services = serviceRepo.findByProviderIdAndActiveTrue(p.getId());
    List<Map<String, Object>> reviews = reviewRepo.findByProviderIdOrderByCreatedAtDesc(p.getId()).stream()
        .map(r -> enrichReview(r))
        .toList();
    BigDecimal minPrice = services.stream()
        .map(ServiceOffering::getBasePrice)
        .min(Comparator.naturalOrder())
        .orElse(BigDecimal.ZERO);

    Map<String, Object> m = new LinkedHashMap<>();
    m.put("id", p.getId());
    m.put("userId", p.getUserId());
    m.put("categoryId", p.getCategoryId());
    m.put("name", u != null ? u.getName() : "Service Pro");
    m.put("email", u != null ? u.getEmail() : "");
    m.put("phone", u != null ? u.getPhone() : "");
    m.put("categoryName", c != null ? c.getName() : "General");
    m.put("categoryIcon", c != null ? c.getIcon() : "🛠️");
    m.put("bio", p.getBio());
    m.put("experienceYears", p.getExperienceYears());
    m.put("city", p.getCity());
    m.put("area", p.getArea());
    m.put("available", p.isAvailable());
    m.put("workingHours", p.getWorkingHours());
    m.put("approvalStatus", p.getApprovalStatus().name());
    m.put("verified", p.isVerified());
    m.put("completedJobs", p.getCompletedJobs());
    m.put("ratingAvg", p.getRatingAvg());
    m.put("reviewCount", p.getReviewCount());
    m.put("startingPrice", minPrice);
    m.put("services", services);
    m.put("reviews", reviews);
    return m;
  }

  private Map<String, Object> enrichReview(Review r) {
    String customerName = userRepo.findById(r.getCustomerId()).map(User::getName).orElse("Verified Customer");
    Map<String, Object> m = new LinkedHashMap<>();
    m.put("id", r.getId());
    m.put("bookingId", r.getBookingId());
    m.put("customerId", r.getCustomerId());
    m.put("providerId", r.getProviderId());
    m.put("rating", r.getRating());
    m.put("comment", r.getComment());
    m.put("customerName", customerName);
    m.put("createdAt", r.getCreatedAt());
    return m;
  }
}
