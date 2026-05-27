package com.smartparking.dto;

import com.smartparking.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDTOs {

    public record RegisterRequest(
        @NotBlank @Email String email,
        @NotBlank @Size(min = 8) String password,
        String role
    ) {}

    public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password
    ) {}

    public record AuthResponse(
        Long id,
        String token,
        String email,
        User.Role role
    ) {}

    public record UserResponse(Long id, String email, User.Role role, String createdAt) {
        public static UserResponse from(User user) {
            return new UserResponse(
                    user.getId(),
                    user.getEmail(),
                    user.getRole(),
                    user.getCreatedAt() != null ? user.getCreatedAt().toString() : null
            );
        }
    }
}