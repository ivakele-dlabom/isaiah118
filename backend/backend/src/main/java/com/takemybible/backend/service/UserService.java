package com.takemybible.backend.service;

import com.takemybible.backend.dto.AuthRequest;
import com.takemybible.backend.dto.AuthResponse;
import com.takemybible.backend.entity.User;
import com.takemybible.backend.repository.EmailVerificationTokenRepository;
import com.takemybible.backend.repository.UserRepository;
import com.takemybible.backend.security.JwtUtil;
import com.takemybible.backend.utils.email_verification.VerificationToken;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.server.ResponseStatusException;
import org.thymeleaf.TemplateEngine;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.UUID;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final EmailVerificationTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final EmailVerificationService emailVerificationService;

    public UserService(UserRepository userRepository, EmailVerificationTokenRepository tokenRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil, JavaMailSender mailSender, TemplateEngine templateEngine, EmailVerificationService emailVerificationService) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.emailVerificationService = emailVerificationService;
    }

    public User getUserById( Long userId) {
        return userRepository.findById(userId).orElseThrow();
    }


    @Transactional
    public ResponseEntity<?> register(AuthRequest request) {


        if (request.getEmail() == null || request.getEmail().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
        }
        if (request.getPassword() == null || request.getPassword().length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Password must be at least 6 characters"));
        }
        if (request.getUsername() == null || request.getUsername().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Username is required"));
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Email already registered"));
        }

        User user = new User(
                request.getEmail(),
                request.getUsername(),
                passwordEncoder.encode(request.getPassword())
        );
        user = userRepository.save(user);

        String jwtToken = jwtUtil.generateToken(user.getId(), user.getEmail());
        emailVerificationService.sendEmailVerificationToken(user);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new AuthResponse(jwtToken, user.getId(), user.getEmail(), user.getUsername()));
    }

    public void verifyEmailVerificationToken(String token) {

        VerificationToken vt = tokenRepository.findByToken(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Verification token not found"));
        if (vt.getExpiresAt().isBefore(Instant.now())){
            throw new ResponseStatusException(HttpStatus.GONE, "Token expired");
        }


        User user = vt.getUser();
        user.setEnabled(true);
        userRepository.save(user);
        tokenRepository.delete(vt);
    }
}
