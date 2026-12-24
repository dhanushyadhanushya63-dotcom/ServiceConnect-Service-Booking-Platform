package com.serviceconnect.repository;

import com.serviceconnect.model.Complaint;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
  List<Complaint> findAllByOrderByCreatedAtDesc();
  List<Complaint> findByRaisedByUserIdOrderByCreatedAtDesc(Long raisedByUserId);
}
