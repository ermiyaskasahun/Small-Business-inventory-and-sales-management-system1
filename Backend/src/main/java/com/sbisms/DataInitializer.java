package com.sbisms;

import com.sbisms.entity.User;
import com.sbisms.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds three demo accounts on first startup so both the backend
 * and the frontend mock-data layer use the same credentials:
 *
 *   owner     / owner123   → role OWNER
 *   cashier   / cashier123 → role CASHIER
 *   inventory / inv1234    → role INVENTORY_MANAGER
 *
 * NOTE: application.properties currently has ddl-auto=create-drop so
 * the schema is rebuilt clean on every restart. Once the tables look
 * correct change that back to ddl-auto=update so your data persists.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUser("owner",     "owner123",   "OWNER",               "System Owner");
        seedUser("cashier",   "cashier123", "CASHIER",             "Halima Cashier");
        seedUser("inventory", "inv1234",    "INVENTORY_MANAGER",   "Khalid Stockman");
    }

    private void seedUser(String username, String rawPassword,
                          String role, String fullName) {
        if (userRepository.findByUsername(username).isEmpty()) {
            User u = new User();
            u.setFullName(fullName);
            u.setUsername(username);
            u.setPassword(passwordEncoder.encode(rawPassword));
            u.setRole(role);
            u.setActive(true);
            userRepository.save(u);
            System.out.println("[DataInitializer] Created user: " + username + " (" + role + ")");
        }
    }
}
