package com.svmart.users.service;

import com.svmart.auth.entity.Role;
import com.svmart.auth.entity.User;
import com.svmart.auth.repository.RefreshTokenRepository;
import com.svmart.auth.repository.RoleRepository;
import com.svmart.auth.repository.UserRepository;
import com.svmart.auth.security.AuthenticatedUser;
import com.svmart.common.api.PageResponse;
import com.svmart.common.exception.BusinessException;
import com.svmart.users.dto.UserDtos.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class UserService {

    private static final int MAX_BCRYPT_BYTES = 72;

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            RefreshTokenRepository refreshTokenRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(AuthenticatedUser principal) {
        User user = userRepository.findById(principal.userId())
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found"));
        return toResponse(user);
    }

    @Transactional(readOnly = true)
    public PageResponse<UserResponse> listUsers(String role, Boolean active, String search, Pageable pageable) {
        String normalizedRole = (role == null || role.isBlank()) ? null : role.trim().toUpperCase(Locale.ROOT);
        String searchPattern = (search == null || search.isBlank())
                ? null
                : "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
        Page<User> page = userRepository.searchUsers(normalizedRole, active, searchPattern, pageable);
        return PageResponse.from(page, this::toResponse);
    }

    @Transactional(readOnly = true)
    public UserResponse getUser(UUID publicId) {
        return toResponse(findByPublicId(publicId));
    }

    @Transactional
    public UserResponse createUser(CreateUserRequest req) {
        String username = req.username().trim();
        String email = normalizeBlank(req.email());

        validatePasswordBytes(req.password());

        if (userRepository.existsByUsername(username)) {
            throw new BusinessException(HttpStatus.CONFLICT, "USERNAME_EXISTS", "Username is already taken");
        }
        if (email != null && userRepository.existsByEmail(email)) {
            throw new BusinessException(HttpStatus.CONFLICT, "EMAIL_EXISTS", "Email is already in use");
        }

        Set<Role> roles = resolveRoles(req.roles());

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setFullName(req.fullName().trim());
        user.setPhone(normalizeBlank(req.phone()));
        user.setActive(true);
        user.setRoles(roles);

        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateUser(UUID publicId, UpdateUserRequest req, AuthenticatedUser actor) {
        User user = findByPublicId(publicId);

        if (req.fullName() != null) {
            if (req.fullName().isBlank()) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_FULL_NAME", "Full name cannot be blank");
            }
            user.setFullName(req.fullName().trim());
        }

        if (req.email() != null) {
            String email = normalizeBlank(req.email());
            if (email != null && userRepository.existsByEmailAndIdNot(email, user.getId())) {
                throw new BusinessException(HttpStatus.CONFLICT, "EMAIL_EXISTS", "Email is already in use");
            }
            user.setEmail(email);
        }

        if (req.phone() != null) {
            user.setPhone(normalizeBlank(req.phone()));
        }

        if (req.roles() != null) {
            if (req.roles().isEmpty()) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "ROLES_REQUIRED", "User must have at least one role");
            }
            Set<Role> newRoles = resolveRoles(req.roles());
            boolean isSelf = user.getId().equals(actor.userId());
            boolean removingAdmin = newRoles.stream().noneMatch(r -> "ADMIN".equals(r.getCode()));
            if (isSelf && removingAdmin) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "CANNOT_DEMOTE_SELF", "Cannot remove ADMIN role from yourself");
            }
            user.setRoles(newRoles);
        }

        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateStatus(UUID publicId, UpdateUserStatusRequest req, AuthenticatedUser actor) {
        User user = findByPublicId(publicId);
        boolean active = req.active();

        if (!active && user.getId().equals(actor.userId())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "CANNOT_DEACTIVATE_SELF", "Cannot deactivate your own account");
        }

        user.setActive(active);
        if (!active) {
            user.setTokenVersion(user.getTokenVersion() + 1);
            refreshTokenRepository.revokeAllForUser(user.getId(), Instant.now(), "ACCOUNT_DISABLED");
        }

        return toResponse(userRepository.save(user));
    }

    @Transactional
    public void resetPassword(UUID publicId, ResetPasswordRequest req) {
        validatePasswordBytes(req.newPassword());
        User user = findByPublicId(publicId);
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        user.setTokenVersion(user.getTokenVersion() + 1);
        refreshTokenRepository.revokeAllForUser(user.getId(), Instant.now(), "PASSWORD_RESET");
        userRepository.save(user);
    }

    private User findByPublicId(UUID publicId) {
        return userRepository.findByPublicId(publicId)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found"));
    }

    private Set<Role> resolveRoles(Set<String> roleCodes) {
        Set<Role> resolved = new HashSet<>();
        for (String raw : roleCodes) {
            String code = raw == null ? "" : raw.trim().toUpperCase(Locale.ROOT);
            Role role = roleRepository.findByCode(code)
                    .orElseThrow(() -> new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_ROLE", "Unknown role: " + raw));
            resolved.add(role);
        }
        return resolved;
    }

    private void validatePasswordBytes(String password) {
        if (password.getBytes(StandardCharsets.UTF_8).length > MAX_BCRYPT_BYTES) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "PASSWORD_TOO_LONG", "Password must not exceed 72 UTF-8 bytes");
        }
    }

    private String normalizeBlank(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(
                user.getPublicId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getPhone(),
                user.isActive(),
                user.getRoles().stream().map(Role::getCode).sorted().toList(),
                user.getLastLoginAt(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
