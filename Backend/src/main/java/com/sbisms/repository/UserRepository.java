
package com.sbisms.repository;

import com.sbisms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository
        extends JpaRepository<User, Long> {

    // Find user by username
    Optional<User> findByUsername(String username);

    // Check whether username already exists
    boolean existsByUsername(String username);

    // Find users by role
    List<User> findByRole(String role);

    // Find active users
    List<User> findByActiveTrue();
}
