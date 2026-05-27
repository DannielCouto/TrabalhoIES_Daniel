package com.smartparking.controller;

import com.smartparking.dto.AuthDTOs.RegisterRequest;
import com.smartparking.dto.AuthDTOs.LoginRequest;
import com.smartparking.dto.AuthDTOs.AuthResponse;
import com.smartparking.dto.AuthDTOs.UserResponse;
import com.smartparking.model.User;
import com.smartparking.repository.UserRepository;
import com.smartparking.service.UserService;
import com.smartparking.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000") // Permitir que o Next.js aceda à API
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    private final UserService userService;
    private final AuthService authService;

    public AuthController(UserService userService, AuthService authService) {
        this.userService = userService;
        this.authService = authService;
    }

    private UserResponse toResponse(User user) {
        return UserResponse.from(user);
    }

    //Endpoint de Login Simplificado para a I3 
    // Recebe email e password e devolve os dados do utilizador
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest credentials) {
        AuthResponse resp = authService.login(credentials);
        return ResponseEntity.ok(resp);
    }

    // Endpoint para validar a sessão atual via JWT
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        return userRepository.findByEmail(authentication.getName())
                .<ResponseEntity<?>>map(user -> ResponseEntity.ok(toResponse(user)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not found"));
    }

    
    // Registo de novos condutores (US02)
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        AuthResponse resp = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }
}