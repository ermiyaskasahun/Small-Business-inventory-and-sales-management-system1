package com.sbisms.repository;

import com.sbisms.entity.CredentialChangeRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CredentialChangeRequestRepository
        extends JpaRepository<CredentialChangeRequest, Long> {

    List<CredentialChangeRequest> findAllByOrderByRequestedAtDesc();

    List<CredentialChangeRequest> findByStatusOrderByRequestedAtDesc(String status);

    List<CredentialChangeRequest> findByUserIdOrderByRequestedAtDesc(Long userId);

    long countByStatus(String status);

    boolean existsByRequestedUsernameAndStatus(String requestedUsername, String status);
}
