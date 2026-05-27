package com.smartparking.service;

import com.smartparking.dto.AuthDTOs.*;
import com.smartparking.model.User;
import com.smartparking.exception.ConflictException;
import com.smartparking.repository.UserRepository;
import com.smartparking.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authManager;
    private final JwtUtil jwtUtil;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.email()))
            throw new ConflictException("Email already registered: " + req.email());
        // Determine role from request (default to CUSTOMER)
        String r = req.role() == null ? "" : req.role().toString().toLowerCase();
        User.Role role = User.Role.CUSTOMER;
        if (r.contains("manager") || r.contains("admin")) role = User.Role.ADMIN;
        else if (r.contains("support")) role = User.Role.SUPPORT_AGENT;

        User user = User.builder()
                .email(req.email())
                .passwordHash(passwordEncoder.encode(req.password()))
                .role(role)
                .build();
        userRepository.save(user);
        String token = jwtUtil.generateToken(user);
        return new AuthResponse(user.getId(), token, user.getEmail(), user.getRole());
    }

    public AuthResponse login(LoginRequest req) {
        authManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.email(), req.password()));
        User user = userRepository.findByEmail(req.email()).orElseThrow();
        String token = jwtUtil.generateToken(user);
        return new AuthResponse(user.getId(), token, user.getEmail(), user.getRole());
    }
}
