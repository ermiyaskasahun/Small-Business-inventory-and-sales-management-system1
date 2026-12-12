
package com.sbisms.repository;

import com.sbisms.entity.StockMovement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StockMovementRepository
        extends JpaRepository<StockMovement, Long> {

    // Find stock movements for a product
    List<StockMovement> findByProductId(Long productId);

    // Find stock movements performed by a user
    List<StockMovement> findByPerformedById(Long userId);

    // Find stock movements by type
    List<StockMovement> findByMovementType(String movementType);

    // Display movements, newest first
    List<StockMovement> findAllByOrderByMovementDateDesc();
}
