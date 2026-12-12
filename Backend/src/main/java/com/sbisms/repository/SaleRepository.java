
package com.sbisms.repository;

import com.sbisms.entity.Sale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SaleRepository
        extends JpaRepository<Sale, Long> {

    // Find sale using receipt number
    Optional<Sale> findByReceiptNumber(String receiptNumber);

    // Find sales made by a particular cashier
    List<Sale> findByCashierId(Long cashierId);

    // Find sales made for a particular customer
    List<Sale> findByCustomerId(Long customerId);

    // Display sales, newest first
    List<Sale> findAllByOrderBySaleDateDesc();
}
