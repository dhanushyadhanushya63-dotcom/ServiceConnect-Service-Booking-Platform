package com.serviceconnect.service;

import com.serviceconnect.dto.Dtos.LoginRequest;
import com.serviceconnect.dto.Dtos.RegisterRequest;
import com.serviceconnect.model.Enums.AccountStatus;
import com.serviceconnect.model.Enums.ApprovalStatus;
import com.serviceconnect.model.Enums.Role;
import com.serviceconnect.model.ProviderProfile;
import com.serviceconnect.model.ServiceOffering;
import com.serviceconnect.model.User;
import com.serviceconnect.repository.ProviderRepository;
import com.serviceconnect.repository.ServiceOfferingRepository;
import com.serviceconnect.repository.UserRepository;
import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

  private final UserRepository userRepo;
  private final ProviderRepository providerRepo;
  private final ServiceOfferingRepository serviceRepo;

  public AuthService(UserRepository userRepo, ProviderRepository providerRepo, ServiceOfferingRepository serviceRepo) {
    this.userRepo = userRepo;
    this.providerRepo = providerRepo;
    this.serviceRepo = serviceRepo;
  }

  public Map<String, Object> login(LoginRequest req) {
    User user = userRepo.findByEmailIgnoreCase(req.email().trim())
        .orElseThrow(() -> new IllegalArgumentException("Incorrect email or password."));
    if (!user.getPassword().equals(req.password())) {
      throw new IllegalArgumentException("Incorrect email or password.");
    }
    if (user.getStatus() != AccountStatus.ACTIVE) {
      throw new IllegalStateException("Your account is currently suspended. Contact support.");
    }
    return Map.of("ok", true, "user", toSafeUser(user));
  }

  @Transactional
  public Map<String, Object> register(RegisterRequest req) {
    String email = req.email().trim().toLowerCase();
    if (userRepo.existsByEmailIgnoreCase(email)) {
      throw new IllegalStateException("An account with this email already exists.");
    }

    Role role = "PROVIDER".equalsIgnoreCase(req.role()) ? Role.PROVIDER : Role.CUSTOMER;
    User user = new User();
    user.setName(req.name().trim());
    user.setEmail(email);
    user.setPassword(req.password());
    user.setPhone(req.phone().trim());
    user.setRole(role);
    user.setCity(req.city() != null && !req.city().isBlank() ? req.city().trim() : "Chennai");
    user.setStatus(AccountStatus.ACTIVE);
    user = userRepo.save(user);

    if (role == Role.PROVIDER) {
      long catId = req.categoryId() != null ? req.categoryId() : 1L;
      ProviderProfile profile = new ProviderProfile();
      profile.setUserId(user.getId());
      profile.setCategoryId(catId);
      profile.setBio(req.bio() != null && !req.bio().isBlank()
          ? req.bio().trim()
          : "Dedicated local service professional ready to help.");
      profile.setExperienceYears(req.experienceYears() != null ? req.experienceYears() : 2);
      profile.setCity(user.getCity());
      profile.setArea(req.area() != null && !req.area().isBlank() ? req.area().trim() : user.getCity());
      profile.setAvailable(true);
      profile.setApprovalStatus(ApprovalStatus.PENDING);
      profile.setVerified(false);
      profile = providerRepo.save(profile);

      if (req.serviceName() != null && !req.serviceName().isBlank() && req.basePrice() != null) {
        ServiceOffering svc = new ServiceOffering();
        svc.setProviderId(profile.getId());
        svc.setCategoryId(catId);
        svc.setName(req.serviceName().trim());
        svc.setDescription("Standard doorstep service.");
        svc.setBasePrice(req.basePrice().compareTo(BigDecimal.ZERO) > 0 ? req.basePrice() : BigDecimal.valueOf(399));
        svc.setDurationMins(60);
        svc.setActive(true);
        serviceRepo.save(svc);
      }
    }

    return Map.of("ok", true, "user", toSafeUser(user));
  }

  public static Map<String, Object> toSafeUser(User u) {
    Map<String, Object> map = new LinkedHashMap<>();
    map.put("id", u.getId());
    map.put("name", u.getName());
    map.put("email", u.getEmail());
    map.put("phone", u.getPhone());
    map.put("role", u.getRole().name());
    map.put("city", u.getCity());
    map.put("status", u.getStatus().name());
    map.put("createdAt", u.getCreatedAt());
    return map;
  }
}
