package com.takemybible.backend.service;

import com.takemybible.backend.dto.AuthRequest;
import com.takemybible.backend.dto.AuthResponse;
import com.takemybible.backend.entity.User;
import com.takemybible.backend.repository.EmailVerificationTokenRepository;
import com.takemybible.backend.repository.UserRepository;
import com.takemybible.backend.security.JwtUtil;
import com.takemybible.backend.utils.email_verification.VerificationToken;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.web.server.ResponseStatusException;
import org.thymeleaf.context.Context;
import org.thymeleaf.TemplateEngine;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.Year;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.UUID;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final EmailVerificationTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    public UserService(UserRepository userRepository, EmailVerificationTokenRepository tokenRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil, JavaMailSender mailSender, TemplateEngine templateEngine) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
    }

    public User getUserById( Long userId) {
        return userRepository.findById(userId).orElseThrow();
    }

    public void sendEmailVerificationToken(String token, User user) {

        try {
            String link = "http://localhost:9090/api/auth/email/verify?token=" + token;
            Context ctx = new Context();
            ctx.setVariable("email", user.getEmail());
            ctx.setVariable("link", link);
            ctx.setVariable("year", Year.now().getValue());
            String html = templateEngine.process("verify-email", ctx);
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setText(html, true);

            mailSender.send(message);
        } catch (MessagingException e) {
            throw new RuntimeException(e);
        }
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


        String token = UUID.randomUUID().toString();
        tokenRepository.save(new VerificationToken(token, user, Instant.now().plus(24, ChronoUnit.HOURS)));

        sendEmailVerificationToken(token, user);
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
