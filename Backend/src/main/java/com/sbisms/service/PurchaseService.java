
package com.sbisms.service;

import com.sbisms.entity.Purchase;
import com.sbisms.repository.PurchaseRepository;
import com.sbisms.exception.ResourceNotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class PurchaseService {

    private final PurchaseRepository purchaseRepository;

    public PurchaseService(PurchaseRepository purchaseRepository) {
        this.purchaseRepository = purchaseRepository;
    }

    // Record purchase
    public Purchase savePurchase(Purchase purchase) {
        return purchaseRepository.save(purchase);
    }

    // Get all purchases
    @Transactional(readOnly = true)
    public List<Purchase> getAllPurchases() {
        return purchaseRepository.findAll();
    }

    // Find purchase by ID
    @Transactional(readOnly = true)
    public Purchase getPurchaseById(Long id) {
        return purchaseRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Purchase not found with ID: " + id
                        ));
    }

    // Update purchase
    public Purchase updatePurchase(Long id, Purchase purchase) {
        Purchase existing = getPurchaseById(id);

        existing.setPurchaseNumber(purchase.getPurchaseNumber());

        return purchaseRepository.save(existing);
    }

    // Delete purchase
    public void deletePurchase(Long id) {
        if (!purchaseRepository.existsById(id)) {
            throw new ResourceNotFoundException(
                    "Purchase not found with ID: " + id
            );
        }

        purchaseRepository.deleteById(id);
    }
}
