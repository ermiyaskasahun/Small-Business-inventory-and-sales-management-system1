
package com.sbisms.repository;

import com.sbisms.entity.Purchase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PurchaseRepository
        extends JpaRepository<Purchase, Long> {

    // Find purchase by purchase number
    Optional<Purchase> findByPurchaseNumber(String purchaseNumber);

    // Find purchases from a particular supplier
    List<Purchase> findBySupplierId(Long supplierId);

    // Display all purchases, newest first
    List<Purchase> findAllByOrderByPurchaseDateDesc();
}
