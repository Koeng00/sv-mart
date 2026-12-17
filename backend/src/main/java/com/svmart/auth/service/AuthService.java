package com.svmart.auth.service;

import com.svmart.auth.dto.AuthTokenResponse;
import com.svmart.auth.dto.LoginRequest;
import com.svmart.auth.dto.UserSummaryResponse;
import com.svmart.auth.entity.Permission;
import com.svmart.auth.entity.RefreshToken;
import com.svmart.auth.entity.Role;
import com.svmart.auth.entity.User;
import com.svmart.auth.repository.RefreshTokenRepository;
import com.svmart.auth.repository.UserRepository;
import com.svmart.auth.security.JwtService;
import com.svmart.common.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.InetAddress;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Value("${app.jwt.access-exp-minutes}")
    private long accessExpMinutes;

    @Value("${app.jwt.refresh-exp-days}")
    private long refreshExpDays;

    public record IssuedSession(AuthTokenResponse response, String rawRefreshToken) {}

    @Transactional
    public IssuedSession login(LoginRequest req, String clientIp) {
        User user = userRepository.findWithRolesByUsername(req.username().trim())
                .orElseThrow(() -> new BusinessException("INVALID_CREDENTIALS", "Invalid username or password", HttpStatus.UNAUTHORIZED));

        if (!user.isActive()) {
            throw new BusinessException("ACCOUNT_DISABLED", "Account is deactivated", HttpStatus.FORBIDDEN);
        }
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new BusinessException("INVALID_CREDENTIALS", "Invalid username or password", HttpStatus.UNAUTHORIZED);
        }

        user.setLastLoginAt(Instant.now());
        String rawRefresh = generateOpaqueToken();
        saveRefreshToken(user, UUID.randomUUID(), rawRefresh, req.deviceInfo(), clientIp);

        return new IssuedSession(buildTokenResponse(user), rawRefresh);
    }

    @Transactional
    public IssuedSession refresh(String rawRefreshToken, String clientIp) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new BusinessException("REFRESH_TOKEN_MISSING", "Refresh token cookie is missing", HttpStatus.UNAUTHORIZED);
        }

        RefreshToken existing = refreshTokenRepository.findByTokenHash(sha256(rawRefreshToken))
                .orElseThrow(() -> new BusinessException("INVALID_REFRESH_TOKEN", "Refresh token is invalid", HttpStatus.UNAUTHORIZED));

        Instant now = Instant.now();

        // Reuse detection: an already-revoked token was replayed -> revoke whole family
        if (existing.isRevoked()) {
            refreshTokenRepository.revokeFamily(existing.getTokenFamilyId(), now, "REUSE_DETECTED");
            throw new BusinessException("TOKEN_REUSE_DETECTED", "Session compromised; please sign in again", HttpStatus.UNAUTHORIZED);
        }

        if (existing.isExpired()) {
            existing.setRevokedAt(now);
            existing.setRevokedReason("EXPIRED");
            throw new BusinessException("REFRESH_TOKEN_EXPIRED", "Refresh token has expired", HttpStatus.UNAUTHORIZED);
        }

        User user = userRepository.findWithRolesByUserId(existing.getUser().getUserId())
                .orElseThrow(() -> new BusinessException("USER_NOT_FOUND", "User no longer exists", HttpStatus.UNAUTHORIZED));

        if (!user.isActive()) {
            refreshTokenRepository.revokeFamily(existing.getTokenFamilyId(), now, "ACCOUNT_DISABLED");
            throw new BusinessException("ACCOUNT_DISABLED", "Account is deactivated", HttpStatus.FORBIDDEN);
        }

        // Rotate token inside the same family
        String nextRawToken = generateOpaqueToken();
        RefreshToken replacement = saveRefreshToken(user, existing.getTokenFamilyId(), nextRawToken, existing.getDeviceInfo(), clientIp);

        existing.setRevokedAt(now);
        existing.setRevokedReason("ROTATED");
        existing.setReplacedByTokenId(replacement.getRefreshTokenId());

        return new IssuedSession(buildTokenResponse(user), nextRawToken);
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) return;
        refreshTokenRepository.findByTokenHash(sha256(rawRefreshToken)).ifPresent(rt -> {
            if (!rt.isRevoked()) {
                rt.setRevokedAt(Instant.now());
                rt.setRevokedReason("LOGOUT");
            }
        });
    }

    @Transactional(readOnly = true)
    public UserSummaryResponse getCurrentUser(Long userId) {
        User user = userRepository.findWithRolesByUserId(userId)
                .orElseThrow(() -> new BusinessException("USER_NOT_FOUND", "User not found", HttpStatus.NOT_FOUND));
        return toSummary(user);
    }

    private RefreshToken saveRefreshToken(User user, UUID familyId, String rawToken, String deviceInfo, String clientIp) {
        var entity = new RefreshToken();
        entity.setUser(user);
        entity.setTokenFamilyId(familyId);
        entity.setTokenHash(sha256(rawToken));
        entity.setDeviceInfo(deviceInfo);
        entity.setIpAddress(parseIp(clientIp));
        entity.setExpiresAt(Instant.now().plus(refreshExpDays, ChronoUnit.DAYS));
        return refreshTokenRepository.save(entity);
    }

    private AuthTokenResponse buildTokenResponse(User user) {
        UserSummaryResponse summary = toSummary(user);
        String accessToken = jwtService.generateAccessToken(
                user.getUserId(),
                user.getPublicId(),
                user.getUsername(),
                user.getTokenVersion(),
                summary.roles(),
                summary.permissions()
        );
        return new AuthTokenResponse(accessToken, "Bearer", accessExpMinutes * 60, summary);
    }

    private UserSummaryResponse toSummary(User user) {
        var roles = user.getRoles().stream().map(Role::getCode).collect(Collectors.toSet());
        var perms = user.getRoles().stream()
                .flatMap(r -> r.getPermissions().stream())
                .map(Permission::getCode)
                .collect(Collectors.toSet());
        return new UserSummaryResponse(
                user.getPublicId(), user.getUsername(), user.getFullName(), user.getEmail(), roles, perms
        );
    }

    private static String generateOpaqueToken() {
        byte[] bytes = new byte[48];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String sha256(String value) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private static InetAddress parseIp(String ip) {
        if (ip == null || ip.isBlank()) return null;
        try {
            return InetAddress.getByName(ip.split(",")[0].trim());
        } catch (Exception e) {
            return null;
        }
    }
}
