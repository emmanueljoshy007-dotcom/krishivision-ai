package com.krishivision.controller;

import com.krishivision.dto.AuthDtos.*;
import com.krishivision.entity.FarmerProfile;
import com.krishivision.entity.Role;
import com.krishivision.entity.User;
import com.krishivision.exception.ApiException;
import com.krishivision.repository.FarmerProfileRepository;
import com.krishivision.repository.UserRepository;
import com.krishivision.security.JwtService;
import com.krishivision.service.DtoMapper;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final UserRepository userRepo;
    private final FarmerProfileRepository profileRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final DtoMapper mapper;

    public AuthController(
            UserRepository userRepo,
            FarmerProfileRepository profileRepo,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            DtoMapper mapper
    ) {
        this.userRepo = userRepo;
        this.profileRepo = profileRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.mapper = mapper;
    }

    @PostMapping("/auth/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest req) {
        if (userRepo.existsByEmailIgnoreCase(req.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        User user = new User(
                req.name().trim(),
                req.email().trim().toLowerCase(),
                passwordEncoder.encode(req.password()),
                Role.FARMER
        );
        user = userRepo.save(user);

        FarmerProfile profile = new FarmerProfile(
                user,
                req.phone(),
                req.location(),
                req.preferredLanguage() != null ? req.preferredLanguage() : "en",
                req.farmInfo()
        );
        profile = profileRepo.save(profile);

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new AuthResponse(token, mapper.toUserProfile(user, profile)));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        User user = userRepo.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        FarmerProfile profile = profileRepo.findByUserId(user.getId()).orElse(null);
        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return ResponseEntity.ok(new AuthResponse(token, mapper.toUserProfile(user, profile)));
    }

    @GetMapping("/profile")
    public UserProfileResponse getProfile(Authentication auth) {
        User user = requireUser(auth);
        FarmerProfile profile = profileRepo.findByUserId(user.getId()).orElse(null);
        return mapper.toUserProfile(user, profile);
    }

    @PutMapping("/profile")
    public UserProfileResponse updateProfile(Authentication auth, @Valid @RequestBody UpdateProfileRequest req) {
        User user = requireUser(auth);
        user.setName(req.name().trim());
        userRepo.save(user);

        FarmerProfile profile = profileRepo.findByUserId(user.getId())
                .orElseGet(() -> new FarmerProfile(user, null, null, "en", null));
        profile.setPhone(req.phone());
        profile.setLocation(req.location());
        profile.setPreferredLanguage(req.preferredLanguage() != null ? req.preferredLanguage() : "en");
        profile.setFarmInfo(req.farmInfo());
        profileRepo.save(profile);

        return mapper.toUserProfile(user, profile);
    }

    private User requireUser(Authentication auth) {
        if (auth == null || auth.getName() == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Authentication required.");
        }
        return userRepo.findByEmailIgnoreCase(auth.getName())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
    }
}
