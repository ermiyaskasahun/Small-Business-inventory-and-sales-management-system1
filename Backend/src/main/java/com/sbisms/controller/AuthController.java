package com.sbisms.controller;

import com.sbisms.dto.LoginRequest;
import com.sbisms.dto.LoginResponse;
import com.sbisms.entity.User;
import com.sbisms.repository.UserRepository;
import com.sbisms.service.AuthService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    public AuthController(AuthService authService,
                          UserRepository userRepository) {
        this.authService = authService;
        this.userRepository = userRepository;
    }

    /**
     * POST /api/v1/auth/login
     *
     * Request body : { "username": "owner", "password": "owner123" }
     *
     * Response body:
     * {
     *   "token": "<jwt>",
     *   "user": {
     *     "id": 1, "fullName": "System Owner",
     *     "username": "owner", "role": "OWNER", "active": true
     *   }
     * }
     *
     * The frontend's authService.login() expects exactly this shape:
     * data.token and data.user (with data.user.role present).
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

        // Authenticate and generate JWT (throws BadCredentialsException on failure)
        String token = authService.login(
                request.getUsername(),
                request.getPassword()
        );

        // Load the user record so we can return it to the frontend
        User user = userRepository
                .findByUsername(request.getUsername())
                .orElseThrow();

        return ResponseEntity.ok(Map.of(
                "token", token,
                "user",  ProfileController.toUserMap(user)
        ));
    }
}
