package com.serviceconnect.repository;

import com.serviceconnect.model.Booking;
import com.serviceconnect.model.Enums.BookingStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingRepository extends JpaRepository<Booking, Long> {
  List<Booking> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
  List<Booking> findByProviderIdOrderByCreatedAtDesc(Long providerId);
  List<Booking> findAllByOrderByCreatedAtDesc();
  Optional<Booking> findByBookingCodeIgnoreCase(String bookingCode);
  long countByProviderIdAndStatus(Long providerId, BookingStatus status);
}
