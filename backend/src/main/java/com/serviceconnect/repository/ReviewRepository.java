package com.serviceconnect.repository;

import com.serviceconnect.model.Review;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewRepository extends JpaRepository<Review, Long> {
  List<Review> findByProviderIdOrderByCreatedAtDesc(Long providerId);
  boolean existsByBookingId(Long bookingId);
}
