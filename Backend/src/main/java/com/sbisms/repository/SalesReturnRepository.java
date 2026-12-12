
package com.sbisms.repository;

import com.sbisms.entity.SalesReturn;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SalesReturnRepository
        extends JpaRepository<SalesReturn, Long> {

    // Find return using return number
    Optional<SalesReturn> findByReturnNumber(String returnNumber);

    // Find returns associated with a sale
    List<SalesReturn> findBySaleId(Long saleId);

    // Display returns, newest first
    List<SalesReturn> findAllByOrderByReturnDateDesc();
}
