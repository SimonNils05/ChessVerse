package com.chessverse.config;

import com.chessverse.user.AppUser;
import com.chessverse.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("local")
public class LocalTestUserSeeder implements ApplicationRunner {
    private static final String USERNAME = "admin";
    private static final String EMAIL = "admin@localhost";
    private static final Logger LOGGER = LoggerFactory.getLogger(LocalTestUserSeeder.class);

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final String testUserPassword;

    public LocalTestUserSeeder(
        UserRepository users,
        PasswordEncoder passwordEncoder,
        @Value("${app.local-test-user.password:}") String testUserPassword
    ) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.testUserPassword = testUserPassword;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (users.existsByUsername(USERNAME)) return;
        if (testUserPassword.isBlank()) {
            LOGGER.info("Local test account is disabled; set LOCAL_TEST_USER_PASSWORD to enable it.");
            return;
        }
        if (users.existsByEmail(EMAIL)) {
            throw new IllegalStateException("The local test account email is already in use.");
        }

        users.save(new AppUser(USERNAME, EMAIL, "Admin", passwordEncoder.encode(testUserPassword)));
        LOGGER.info("Created the local test account.");
    }
}
