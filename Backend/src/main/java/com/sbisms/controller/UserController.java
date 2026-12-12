package com.sbisms.controller;

import com.sbisms.dto.UserRequest;
import com.sbisms.entity.User;
import com.sbisms.service.UserService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST controller for user management.
 * Secured to OWNER role only via SecurityConfig.
 *
 * GET    /api/v1/users          – list all users
 * GET    /api/v1/users/{id}     – get one user
 * POST   /api/v1/users          – create user
 * PUT    /api/v1/users/{id}     – update user
 * DELETE /api/v1/users/{id}     – delete user
 * PATCH  /api/v1/users/{id}/role   – change role
 * PATCH  /api/v1/users/{id}/active – toggle active flag
 */
@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserService userService;
    private final PasswordEncoder passwordEncoder;

    public UserController(UserService userService,
                          PasswordEncoder passwordEncoder) {
        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
    }

    // ── List all users ──────────────────────────────────────────────────
    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    // ── Get one user ────────────────────────────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<User> getUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    // ── Create user ─────────────────────────────────────────────────────
    @PostMapping
    public ResponseEntity<User> createUser(@RequestBody UserRequest req) {
        User user = new User();
        user.setFullName(req.getFullName());
        user.setUsername(req.getUsername());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setRole(req.getRole() != null ? req.getRole() : "CASHIER");
        user.setActive(true);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userService.saveUser(user));
    }

    // ── Update user (name / role; password optional) ─────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<User> updateUser(@PathVariable Long id,
                                           @RequestBody UserRequest req) {
        User existing = userService.getUserById(id);
        if (req.getFullName() != null) existing.setFullName(req.getFullName());
        if (req.getRole()     != null) existing.setRole(req.getRole());
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            existing.setPassword(passwordEncoder.encode(req.getPassword()));
        }
        return ResponseEntity.ok(userService.saveUser(existing));
    }

    // ── Delete user ─────────────────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    // ── Change role ─────────────────────────────────────────────────────
    @PatchMapping("/{id}/role")
    public ResponseEntity<User> changeRole(@PathVariable Long id,
                                           @RequestBody Map<String, String> body) {
        User user = userService.getUserById(id);
        user.setRole(body.get("role"));
        return ResponseEntity.ok(userService.saveUser(user));
    }

    // ── Toggle active / inactive ─────────────────────────────────────────
    @PatchMapping("/{id}/active")
    public ResponseEntity<User> toggleActive(@PathVariable Long id,
                                             @RequestBody Map<String, Boolean> body) {
        User user = userService.getUserById(id);
        user.setActive(Boolean.TRUE.equals(body.get("active")));
        return ResponseEntity.ok(userService.saveUser(user));
    }
}
