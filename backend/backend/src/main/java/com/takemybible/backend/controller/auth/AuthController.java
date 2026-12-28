package com.takemybible.backend.controller.auth;

import com.takemybible.backend.dto.LoginDto;
import com.takemybible.backend.entity.User;
import com.takemybible.backend.repository.UserRepository;
import com.takemybible.backend.service.EmailVerificationService;
import com.takemybible.backend.service.UserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final UserService  userService;
    private final EmailVerificationService emailVerificationService;
    public AuthController(UserRepository userRepository, UserService userService, EmailVerificationService emailVerificationService) {
        this.userRepository = userRepository;
        this.userService = userService;
        this.emailVerificationService = emailVerificationService;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody LoginDto request) {
        return userService.register(request);
    }


    @PostMapping("/email/verification")
    public ResponseEntity<?> requestEmailVerification(@RequestParam String email) {
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        emailVerificationService.sendEmailVerificationToken(user);

        return ResponseEntity.ok().build();
    }

    @PostMapping("/email/verify")
    public ResponseEntity<?> verifyEmail(@RequestParam String token) {
        log.info("Verifying email verification token");
        userService.verifyEmailVerificationToken(token);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginDto request) {
        return userService.login(request);
    }

}
