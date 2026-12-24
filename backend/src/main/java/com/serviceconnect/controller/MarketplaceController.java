package com.serviceconnect.controller;

import com.serviceconnect.service.MarketplaceService;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class MarketplaceController {

  private final MarketplaceService marketplaceService;

  public MarketplaceController(MarketplaceService marketplaceService) {
    this.marketplaceService = marketplaceService;
  }

  @GetMapping("/health")
  public Map<String, Object> health() {
    return Map.of("ok", true, "service", "ServiceConnect Spring Boot API");
  }

  @GetMapping("/categories")
  public List<Map<String, Object>> getCategories(
      @RequestParam(defaultValue = "false") boolean includeInactive) {
    return marketplaceService.getCategories(includeInactive);
  }

  @GetMapping("/providers")
  public List<Map<String, Object>> getApprovedProviders(
      @RequestParam(required = false) Long categoryId,
      @RequestParam(required = false) String query,
      @RequestParam(required = false) String city,
      @RequestParam(defaultValue = "false") boolean availableOnly,
      @RequestParam(defaultValue = "rating") String sortBy) {
    return marketplaceService.getApprovedProviders(categoryId, query, city, availableOnly, sortBy);
  }

  @GetMapping("/providers/{providerId}")
  public Map<String, Object> getProvider(@PathVariable Long providerId) {
    return marketplaceService.getProviderById(providerId);
  }
}
