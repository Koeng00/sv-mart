package com.svmart.auth.service;

import com.svmart.auth.dto.AuthDtos.*;
import com.svmart.auth.entity.RefreshToken;
import com.svmart.auth.entity.Role;
import com.svmart.auth.entity.User;
import com.svmart.auth.repository.RefreshTokenRepository;
import com.svmart.auth.repository.UserRepository;
import com.svmart.auth.security.JwtService;
import com.svmart.common.exception.BusinessException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

@Slf4j
@Service
public class AuthService {

    private static final int MAX_BCRYPT_BYTES = 72;

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final long refreshExpDays;
    private final String dummyPasswordHash;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            @Value("${app.jwt.refresh-exp-days:14}") long refreshExpDays
    ) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.refreshExpDays = refreshExpDays;
        this.dummyPasswordHash = passwordEncoder.encode(UUID.randomUUID().toString());
    }

    @Transactional
    public AuthTokenResponse login(LoginRequest req, String deviceInfo) {
        if (req.password().getBytes(StandardCharsets.UTF_8).length > MAX_BCRYPT_BYTES) {
            log.warn("Failed login: password exceeds BCrypt byte limit for username='{}'", req.username());
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid username or password");
        }

        User user = userRepository.findByUsername(req.username()).orElse(null);

        // Always perform a BCrypt check to minimize username/status timing differences
        if (user == null) {
            passwordEncoder.matches(req.password(), dummyPasswordHash);
            log.warn("Failed login: unknown username='{}'", req.username());
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid username or password");
        }

        boolean passwordMatches = passwordEncoder.matches(req.password(), user.getPasswordHash());
        if (!user.isActive() || !passwordMatches) {
            log.warn("Failed login: userId={} active={} passwordMatch={}",
                    user.getPublicId(), user.isActive(), passwordMatches);
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid username or password");
        }

        user.setLastLoginAt(Instant.now());

        String rawRefresh = generateOpaqueToken();
        saveRefreshToken(user, UUID.randomUUID(), rawRefresh, deviceInfo);

        log.info("User logged in: userId={}", user.getPublicId());
        return buildResponse(user, rawRefresh);
    }

    @Transactional(noRollbackFor = BusinessException.class)
    public AuthTokenResponse refresh(RefreshRequest req, String deviceInfo) {
        String hash = sha256(req.refreshToken());
        RefreshToken existing = refreshTokenRepository.findByTokenHashForUpdate(hash)
                .orElseThrow(() -> new BusinessException(HttpStatus.UNAUTHORIZED, "INVALID_REFRESH_TOKEN", "Invalid refresh token"));

        User user = existing.getUser();

        if (existing.isRevoked()) {
            if ("LOGOUT".equals(existing.getRevokedReason())) {
                log.info("Refresh attempt with logged-out token: userId={}", user.getPublicId());
                throw new BusinessException(HttpStatus.UNAUTHORIZED, "INVALID_REFRESH_TOKEN", "Invalid refresh token");
            }

            // Reuse detected -> revoke entire token family AND bump tokenVersion to evict active access tokens
            user.setTokenVersion(user.getTokenVersion() + 1);
            int revokedCount = refreshTokenRepository.revokeFamily(
                    existing.getTokenFamilyId(), Instant.now(), "TOKEN_REUSE_DETECTED");
            log.warn("Refresh token reuse detected: userId={} familyId={} revokedCount={} tokenVersion={}",
                    user.getPublicId(), existing.getTokenFamilyId(), revokedCount, user.getTokenVersion());
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "TOKEN_REUSE_DETECTED", "Session revoked. Please log in again.");
        }

        if (existing.isExpired()) {
            existing.setRevokedAt(Instant.now());
            existing.setRevokedReason("EXPIRED");
            log.debug("Expired refresh token rejected: userId={}", user.getPublicId());
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "REFRESH_TOKEN_EXPIRED", "Refresh token expired");
        }

        if (!user.isActive()) {
            log.warn("Refresh rejected for disabled account: userId={}", user.getPublicId());
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "ACCOUNT_DISABLED", "User account is disabled");
        }

        String newRawRefresh = generateOpaqueToken();
        RefreshToken next = saveRefreshToken(user, existing.getTokenFamilyId(), newRawRefresh, deviceInfo);

        existing.setRevokedAt(Instant.now());
        existing.setRevokedReason("ROTATED");
        existing.setReplacedByTokenId(next.getId());

        return buildResponse(user, newRawRefresh);
    }

    @Transactional
    public void logout(RefreshRequest req) {
        String hash = sha256(req.refreshToken());
        refreshTokenRepository.findByTokenHashForUpdate(hash).ifPresent(token -> {
            if (!token.isRevoked()) {
                token.setRevokedAt(Instant.now());
                token.setRevokedReason("LOGOUT");
                log.info("User logged out: userId={}", token.getUser().getPublicId());
            }
        });
    }

    private RefreshToken saveRefreshToken(User user, UUID familyId, String rawToken, String deviceInfo) {
        RefreshToken rt = new RefreshToken();
        rt.setUser(user);
        rt.setTokenFamilyId(familyId);
        rt.setTokenHash(sha256(rawToken));
        rt.setDeviceInfo(deviceInfo != null && deviceInfo.length() > 255
                ? deviceInfo.substring(0, 255)
                : deviceInfo);
        rt.setExpiresAt(Instant.now().plus(refreshExpDays, ChronoUnit.DAYS));
        return refreshTokenRepository.save(rt);
    }

    private AuthTokenResponse buildResponse(User user, String rawRefresh) {
        String accessToken = jwtService.generateAccessToken(user);
        UserSummary summary = new UserSummary(
                user.getPublicId(),
                user.getUsername(),
                user.getFullName(),
                user.getRoles().stream().map(Role::getCode).sorted().toList()
        );
        return new AuthTokenResponse(accessToken, rawRefresh, summary);
    }

    private String generateOpaqueToken() {
        byte[] bytes = new byte[48];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String sha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}