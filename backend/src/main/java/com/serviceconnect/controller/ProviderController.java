package com.serviceconnect.controller;

import com.serviceconnect.dto.Dtos.ProviderUpdateRequest;
import com.serviceconnect.dto.Dtos.ServiceCreateRequest;
import com.serviceconnect.service.MarketplaceService;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ProviderController {

  private final MarketplaceService marketplaceService;

  public ProviderController(MarketplaceService marketplaceService) {
    this.marketplaceService = marketplaceService;
  }

  @GetMapping("/providers/by-user/{userId}")
  public Map<String, Object> getByUserId(@PathVariable Long userId) {
    return marketplaceService.getProviderByUserId(userId);
  }

  @PutMapping("/providers/{providerId}")
  public Map<String, Object> updateProfile(
      @PathVariable Long providerId,
      @RequestBody ProviderUpdateRequest request) {
    return marketplaceService.updateProviderProfile(providerId, request);
  }

  @PostMapping("/providers/{providerId}/services")
  public Map<String, Object> addService(
      @PathVariable Long providerId,
      @Valid @RequestBody ServiceCreateRequest request) {
    return marketplaceService.addProviderService(providerId, request);
  }

  @DeleteMapping("/services/{serviceId}")
  public Map<String, Object> deleteService(@PathVariable Long serviceId) {
    return marketplaceService.deleteProviderService(serviceId);
  }
}
