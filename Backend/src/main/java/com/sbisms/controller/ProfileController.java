package com.sbisms.controller;

import com.sbisms.entity.CredentialChangeRequest;
import com.sbisms.entity.User;
import com.sbisms.exception.BadRequestException;
import com.sbisms.exception.ResourceNotFoundException;
import com.sbisms.repository.CredentialChangeRequestRepository;
import com.sbisms.repository.UserRepository;
import com.sbisms.security.CustomUserDetailsService;
import com.sbisms.security.JwtService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/profile")
public class ProfileController {

    private final UserRepository userRepository;
    private final CredentialChangeRequestRepository requestRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    public ProfileController(UserRepository userRepository,
                             CredentialChangeRequestRepository requestRepository,
                             PasswordEncoder passwordEncoder,
                             JwtService jwtService,
                             CustomUserDetailsService userDetailsService) {
        this.userRepository = userRepository;
        this.requestRepository = requestRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getProfile(Authentication auth) {
        User user = requireCurrentUser(auth);
        List<CredentialChangeRequest> myRequests =
                requestRepository.findByUserIdOrderByRequestedAtDesc(user.getId());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("user", toUserMap(user));
        result.put("requests", myRequests.stream().map(CredentialRequestController::toDto).toList());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/credential-change")
    public ResponseEntity<Map<String, Object>> submitCredentialChange(
            @RequestBody Map<String, String> body,
            Authentication auth) {

        User user = requireCurrentUser(auth);
        String currentPassword = body.get("currentPassword");
        String rawUsername = body.get("newUsername");
        String newPassword = body.get("newPassword");
        String reason = body.get("reason");

        if (currentPassword == null || currentPassword.isBlank()) {
            throw new BadRequestException("Current password is required");
        }
        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        String requestedUsername = (rawUsername != null && !rawUsername.isBlank())
                ? rawUsername.trim()
                : null;
        if (requestedUsername != null && requestedUsername.equals(user.getUsername())) {
            requestedUsername = null;
        }
        boolean hasPasswordChange = newPassword != null && !newPassword.isBlank();

        if (requestedUsername == null && !hasPasswordChange) {
            throw new BadRequestException("Provide a new username and/or a new password");
        }

        if (requestedUsername != null) {
            if (requestedUsername.length() < 3) {
                throw new BadRequestException("Username must be at least 3 characters");
            }
            if (userRepository.existsByUsername(requestedUsername)
                    || requestRepository.existsByRequestedUsernameAndStatus(requestedUsername, "PENDING")) {
                throw new BadRequestException("Username is already taken or pending approval");
            }
        }

        if (hasPasswordChange && newPassword.length() < 6) {
            throw new BadRequestException("New password must be at least 6 characters");
        }

        // Owner updates apply immediately
        if ("OWNER".equalsIgnoreCase(user.getRole())) {
            if (requestedUsername != null) {
                user.setUsername(requestedUsername);
            }
            if (hasPasswordChange) {
                user.setPassword(passwordEncoder.encode(newPassword));
            }
            userRepository.save(user);

            UserDetails details = userDetailsService.loadUserByUsername(user.getUsername());
            String newToken = jwtService.generateToken(details);

            Map<String, Object> res = new LinkedHashMap<>();
            res.put("status", "APPLIED");
            res.put("message", "Credentials updated immediately.");
            res.put("token", newToken);
            res.put("user", toUserMap(user));
            return ResponseEntity.ok(res);
        }

        // Cashier & Inventory Manager requests are saved as PENDING for Owner approval
        CredentialChangeRequest req = new CredentialChangeRequest();
        req.setUser(user);
        req.setCurrentUsername(user.getUsername());
        req.setRequestedUsername(requestedUsername);
        if (hasPasswordChange) {
            req.setRequestedPasswordHash(passwordEncoder.encode(newPassword));
        }
        req.setHasPasswordChange(hasPasswordChange);
        req.setReason(reason != null && !reason.isBlank() ? reason.trim() : null);
        req.setStatus("PENDING");

        CredentialChangeRequest saved = requestRepository.save(req);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("status", "PENDING");
        res.put("message", "Credential change request submitted for Owner approval.");
        res.put("request", CredentialRequestController.toDto(saved));
        return ResponseEntity.ok(res);
    }

    private User requireCurrentUser(Authentication auth) {
        if (auth == null || auth.getName() == null) {
            throw new BadRequestException("Not authenticated");
        }
        return userRepository.findByUsername(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public static Map<String, Object> toUserMap(User user) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", user.getId());
        map.put("fullName", user.getFullName());
        map.put("username", user.getUsername());
        map.put("role", user.getRole());
        map.put("active", user.isActive());
        map.put("createdAt", user.getCreatedAt());
        return map;
    }
}
