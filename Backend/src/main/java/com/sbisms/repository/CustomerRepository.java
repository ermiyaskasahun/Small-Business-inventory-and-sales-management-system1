
package com.sbisms.repository;

import com.sbisms.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository
        extends JpaRepository<Customer, Long> {

    // Find customer by phone
    Optional<Customer> findByPhone(String phone);

    // Find customer by email
    Optional<Customer> findByEmail(String email);

    // Search customers by full name
    List<Customer> findByFullNameContainingIgnoreCase(String name);
}
