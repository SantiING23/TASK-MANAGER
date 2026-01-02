package com.taskmanager.domain.repository;

import com.taskmanager.domain.model.JoinRequest;
import com.taskmanager.domain.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface JoinRequestRepository extends JpaRepository<JoinRequest, Long> {
    List<JoinRequest> findByCompanyIdAndStatus(Long companyId, RequestStatus status);
    Optional<JoinRequest> findByUserIdAndCompanyIdAndStatus(Long userId, Long companyId, RequestStatus status);
    boolean existsByUserIdAndCompanyIdAndStatus(Long userId, Long companyId, RequestStatus status);
}
