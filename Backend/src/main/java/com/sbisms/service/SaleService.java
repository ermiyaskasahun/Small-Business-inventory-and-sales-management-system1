
package com.sbisms.service;

import com.sbisms.entity.Sale;
import com.sbisms.repository.SaleRepository;
import com.sbisms.exception.ResourceNotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class SaleService {

    private final SaleRepository saleRepository;

    public SaleService(SaleRepository saleRepository) {
        this.saleRepository = saleRepository;
    }

    // Record new sale
    public Sale saveSale(Sale sale) {
        return saleRepository.save(sale);
    }

    // Get all sales
    @Transactional(readOnly = true)
    public List<Sale> getAllSales() {
        return saleRepository.findAll();
    }

    // Find sale by ID
    @Transactional(readOnly = true)
    public Sale getSaleById(Long id) {
        return saleRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Sale not found with ID: " + id
                        ));
    }

    // Delete sale
    public void deleteSale(Long id) {
        if (!saleRepository.existsById(id)) {
            throw new ResourceNotFoundException(
                    "Sale not found with ID: " + id
            );
        }

        saleRepository.deleteById(id);
    }
}
