package com.sbisms.controller;

import com.sbisms.entity.CredentialChangeRequest;
import com.sbisms.entity.User;
import com.sbisms.exception.BadRequestException;
import com.sbisms.exception.ResourceNotFoundException;
import com.sbisms.repository.CredentialChangeRequestRepository;
import com.sbisms.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/credential-requests")
public class CredentialRequestController {

    private final CredentialChangeRequestRepository requestRepository;
    private final UserRepository userRepository;

    public CredentialRequestController(CredentialChangeRequestRepository requestRepository,
                                       UserRepository userRepository) {
        this.requestRepository = requestRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAll(
            @RequestParam(required = false) String status) {
        List<CredentialChangeRequest> items = (status != null && !status.isBlank())
                ? requestRepository.findByStatusOrderByRequestedAtDesc(status.toUpperCase())
                : requestRepository.findAllByOrderByRequestedAtDesc();
        return ResponseEntity.ok(items.stream().map(CredentialRequestController::toDto).toList());
    }

    @PostMapping("/{id}/approve")
    @Transactional
    public ResponseEntity<Map<String, Object>> approve(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body,
            Authentication auth) {

        CredentialChangeRequest req = requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found: " + id));

        if (!"PENDING".equals(req.getStatus())) {
            throw new BadRequestException("Request has already been reviewed");
        }

        User target = req.getUser();
        if (req.getRequestedUsername() != null && !req.getRequestedUsername().isBlank()) {
            String nextUsername = req.getRequestedUsername().trim();
            if (!nextUsername.equals(target.getUsername())
                    && userRepository.existsByUsername(nextUsername)) {
                throw new BadRequestException("Requested username is already in use: " + nextUsername);
            }
            target.setUsername(nextUsername);
        }

        if (req.isHasPasswordChange() && req.getRequestedPasswordHash() != null) {
            target.setPassword(req.getRequestedPasswordHash());
        }

        userRepository.save(target);

        req.setStatus("APPROVED");
        req.setReviewedAt(LocalDateTime.now());
        if (auth != null) {
            userRepository.findByUsername(auth.getName()).ifPresent(req::setReviewedBy);
        }
        if (body != null && body.get("reviewNote") != null && !body.get("reviewNote").isBlank()) {
            req.setReviewNote(body.get("reviewNote").trim());
        }

        CredentialChangeRequest saved = requestRepository.save(req);
        return ResponseEntity.ok(toDto(saved));
    }

    @PostMapping("/{id}/reject")
    @Transactional
    public ResponseEntity<Map<String, Object>> reject(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body,
            Authentication auth) {

        CredentialChangeRequest req = requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found: " + id));

        if (!"PENDING".equals(req.getStatus())) {
            throw new BadRequestException("Request has already been reviewed");
        }

        req.setStatus("REJECTED");
        req.setReviewedAt(LocalDateTime.now());
        if (auth != null) {
            userRepository.findByUsername(auth.getName()).ifPresent(req::setReviewedBy);
        }
        if (body != null && body.get("reviewNote") != null && !body.get("reviewNote").isBlank()) {
            req.setReviewNote(body.get("reviewNote").trim());
        }

        CredentialChangeRequest saved = requestRepository.save(req);
        return ResponseEntity.ok(toDto(saved));
    }

    public static Map<String, Object> toDto(CredentialChangeRequest req) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", req.getId());
        dto.put("userId", req.getUser() != null ? req.getUser().getId() : null);
        dto.put("userFullName", req.getUser() != null ? req.getUser().getFullName() : "—");
        dto.put("userRole", req.getUser() != null ? req.getUser().getRole() : null);
        dto.put("currentUsername", req.getCurrentUsername());
        dto.put("requestedUsername", req.getRequestedUsername());
        dto.put("hasPasswordChange", req.isHasPasswordChange());
        dto.put("reason", req.getReason());
        dto.put("status", req.getStatus());
        dto.put("requestedAt", req.getRequestedAt());
        dto.put("reviewedAt", req.getReviewedAt());
        dto.put("reviewedByName", req.getReviewedBy() != null ? req.getReviewedBy().getFullName() : null);
        dto.put("reviewNote", req.getReviewNote());
        return dto;
    }
}
