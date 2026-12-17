package com.svmart.auth.config;

import com.svmart.auth.entity.User;
import com.svmart.auth.repository.RoleRepository;
import com.svmart.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@RequiredArgsConstructor
public class AdminBootstrapRunner implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap.admin-username}")
    private String adminUsername;

    @Value("${app.bootstrap.admin-password}")
    private String adminPassword;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.existsByUsername(adminUsername)) {
            return;
        }
        var adminRole = roleRepository.findByCode("ADMIN")
                .orElseThrow(() -> new IllegalStateException("Seeded ADMIN role missing"));

        var admin = new User();
        admin.setUsername(adminUsername);
        admin.setFullName("System Administrator");
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        admin.setActive(true);
        admin.getRoles().add(adminRole);

        userRepository.save(admin);
        log.info("Bootstrapped initial ADMIN user '{}'", adminUsername);
    }
}
