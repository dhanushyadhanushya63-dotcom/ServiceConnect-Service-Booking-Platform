package com.serviceconnect.repository;

import com.serviceconnect.model.Enums.ApprovalStatus;
import com.serviceconnect.model.ProviderProfile;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProviderRepository extends JpaRepository<ProviderProfile, Long> {
  Optional<ProviderProfile> findByUserId(Long userId);
  List<ProviderProfile> findByApprovalStatus(ApprovalStatus approvalStatus);
  long countByCategoryIdAndApprovalStatus(Long categoryId, ApprovalStatus approvalStatus);
  long countByApprovalStatus(ApprovalStatus approvalStatus);
}
