
package com.sbisms.repository;

import com.sbisms.entity.Supplier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SupplierRepository
        extends JpaRepository<Supplier, Long> {

    // Find supplier by name
    Optional<Supplier> findByName(String name);

    // Find supplier by phone
    Optional<Supplier> findByPhone(String phone);

    // Find supplier by email
    Optional<Supplier> findByEmail(String email);

    // Search suppliers by name
    List<Supplier> findByNameContainingIgnoreCase(String name);
}
