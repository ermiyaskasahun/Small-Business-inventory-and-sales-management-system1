
package com.sbisms.service;

import com.sbisms.entity.StockMovement;
import com.sbisms.repository.StockMovementRepository;
import com.sbisms.exception.ResourceNotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class StockService {

    private final StockMovementRepository stockMovementRepository;

    public StockService(
            StockMovementRepository stockMovementRepository) {

        this.stockMovementRepository = stockMovementRepository;
    }

    // Record stock movement
    public StockMovement saveStockMovement(
            StockMovement movement) {

        return stockMovementRepository.save(movement);
    }

    // Get all stock movements
    @Transactional(readOnly = true)
    public List<StockMovement> getAllStockMovements() {
        return stockMovementRepository.findAll();
    }

    // Find movement by ID
    @Transactional(readOnly = true)
    public StockMovement getStockMovementById(Long id) {

        return stockMovementRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Stock movement not found with ID: " + id
                        ));
    }

    // Delete stock movement
    public void deleteStockMovement(Long id) {

        if (!stockMovementRepository.existsById(id)) {
            throw new ResourceNotFoundException(
                    "Stock movement not found with ID: " + id
            );
        }

        stockMovementRepository.deleteById(id);
    }
}
