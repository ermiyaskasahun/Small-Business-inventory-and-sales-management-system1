
package com.sbisms.service;

import com.sbisms.entity.SalesReturn;
import com.sbisms.repository.SalesReturnRepository;
import com.sbisms.exception.ResourceNotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ReturnService {

    private final SalesReturnRepository salesReturnRepository;

    public ReturnService(SalesReturnRepository salesReturnRepository) {
        this.salesReturnRepository = salesReturnRepository;
    }

    // Record customer return
    public SalesReturn saveReturn(SalesReturn salesReturn) {
        return salesReturnRepository.save(salesReturn);
    }

    // Get all returns
    @Transactional(readOnly = true)
    public List<SalesReturn> getAllReturns() {
        return salesReturnRepository.findAll();
    }

    // Find return by ID
    @Transactional(readOnly = true)
    public SalesReturn getReturnById(Long id) {
        return salesReturnRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Return not found with ID: " + id
                        ));
    }

    // Delete return
    public void deleteReturn(Long id) {
        if (!salesReturnRepository.existsById(id)) {
            throw new ResourceNotFoundException(
                    "Return not found with ID: " + id
            );
        }

        salesReturnRepository.deleteById(id);
    }
}
