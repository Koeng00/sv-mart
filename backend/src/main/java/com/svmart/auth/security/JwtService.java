package com.svmart.auth.security;

import com.svmart.auth.entity.Role;
import com.svmart.auth.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.List;
import java.util.UUID;

@Service
public class JwtService {

    private static final String ISSUER = "sv-mart-api";
    private static final String TOKEN_TYPE_ACCESS = "access";

    private final SecretKey key;
    private final long accessExpMinutes;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.access-exp-minutes:15}") long accessExpMinutes
    ) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessExpMinutes = accessExpMinutes;
    }

    public String generateAccessToken(User user) {
        Instant now = Instant.now();
        List<String> roles = user.getRoles().stream()
                .map(Role::getCode)
                .sorted()
                .toList();

        return Jwts.builder()
                .issuer(ISSUER)
                .subject(user.getPublicId().toString())
                .claim("typ", TOKEN_TYPE_ACCESS)
                .claim("uid", user.getId())
                .claim("username", user.getUsername())
                .claim("tk", user.getTokenVersion())
                .claim("roles", roles)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(accessExpMinutes, ChronoUnit.MINUTES)))
                .signWith(key)
                .compact();
    }

    public AuthenticatedUser parseAndValidate(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(key)
                .requireIssuer(ISSUER)
                .require("typ", TOKEN_TYPE_ACCESS)
                .clockSkewSeconds(30)
                .build()
                .parseSignedClaims(token)
                .getPayload();

        String subject = claims.getSubject();
        if (subject == null || subject.isBlank()) {
            throw new JwtException("Missing token subject");
        }
        UUID publicId;
        try {
            publicId = UUID.fromString(subject);
        } catch (IllegalArgumentException ex) {
            throw new JwtException("Invalid token subject", ex);
        }

        Long userId = claims.get("uid", Long.class);
        String username = claims.get("username", String.class);
        Integer tokenVersion = claims.get("tk", Integer.class);
        if (userId == null || username == null || username.isBlank() || tokenVersion == null) {
            throw new JwtException("Missing required token claims");
        }

        Object rawRoles = claims.get("roles");
        List<String> roles;
        if (rawRoles == null) {
            roles = List.of();
        } else if (rawRoles instanceof List<?> list) {
            roles = list.stream()
                    .map(item -> {
                        if (!(item instanceof String role)) {
                            throw new JwtException("Invalid role claim type");
                        }
                        return role;
                    })
                    .toList();
        } else {
            throw new JwtException("Invalid roles claim");
        }

        return new AuthenticatedUser(userId, publicId, username, tokenVersion, roles);
    }
}
