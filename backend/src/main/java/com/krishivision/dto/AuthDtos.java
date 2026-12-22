package com.krishivision.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Name is required") @Size(max = 120) String name,
            @NotBlank(message = "Email is required") @Email(message = "Valid email is required") String email,
            @NotBlank(message = "Password is required") @Size(min = 6, max = 100, message = "Password must be at least 6 characters") String password,
            String phone,
            String location,
            String preferredLanguage,
            String farmInfo
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required") @Email String email,
            @NotBlank(message = "Password is required") String password
    ) {}

    public record UpdateProfileRequest(
            @NotBlank @Size(max = 120) String name,
            String phone,
            String location,
            String preferredLanguage,
            String farmInfo
    ) {}

    public record UserProfileResponse(
            Long id,
            String name,
            String email,
            String role,
            String phone,
            String location,
            String preferredLanguage,
            String farmInfo
    ) {}

    public record AuthResponse(
            String token,
            UserProfileResponse user
    ) {}
}
