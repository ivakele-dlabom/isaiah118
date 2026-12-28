package com.takemybible.backend.service;

import com.takemybible.backend.entity.User;
import com.takemybible.backend.repository.EmailVerificationTokenRepository;
import com.takemybible.backend.utils.email_verification.VerificationToken;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.apache.commons.logging.Log;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.time.Instant;
import java.time.Year;
import java.time.temporal.ChronoUnit;
import java.util.UUID;


@Service
public class EmailVerificationService {


    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    private final EmailVerificationTokenRepository tokenRepository;

    public EmailVerificationService(JavaMailSender mailSender, TemplateEngine templateEngine, EmailVerificationTokenRepository tokenRepository) {
        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
        this.tokenRepository = tokenRepository;
    }

    @Transactional
    public void sendEmailVerificationToken( User user) {

        try {

            deleteEmailVerification(user);
            String token = UUID.randomUUID().toString();
            tokenRepository.save(new VerificationToken(token, user, Instant.now().plus(24, ChronoUnit.HOURS)));

            String link = "http://localhost:5173/email/verify?token=" + token + "&email=" + user.getEmail();
            Context ctx = new Context();
            ctx.setVariable("email", user.getEmail());
            ctx.setVariable("link", link);
            ctx.setVariable("year", Year.now().getValue());
            String html = templateEngine.process("verify-email", ctx);
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(user.getEmail());
            helper.setText(html, true);

            mailSender.send(message);
        } catch (MessagingException e) {
            throw new RuntimeException(e);
        }
    }

    private void deleteEmailVerification(User user) {
        tokenRepository.findByUser(user).ifPresent(tokenRepository::delete);
    }
}
