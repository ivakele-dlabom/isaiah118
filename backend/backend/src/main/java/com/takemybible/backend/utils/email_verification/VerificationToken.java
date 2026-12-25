package com.takemybible.backend.utils.email_verification;

import com.takemybible.backend.entity.User;
import jakarta.persistence.*;
import lombok.Data;

import java.time.Instant;

@Entity
@Data
public class VerificationToken {
    @Id
    @GeneratedValue
    private Long id;
    @Column(unique = true) private String token;
    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, columnDefinition = "BIGINT UNSIGNED")
    private User user;
    private Instant expiresAt;

    public VerificationToken(String token, User user, Instant plus) {
       this.token = token;
       this.user = user;
       this.expiresAt = plus;
    }
    protected VerificationToken() {}
}
