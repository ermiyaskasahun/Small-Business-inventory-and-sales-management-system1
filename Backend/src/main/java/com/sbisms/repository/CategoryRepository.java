
package com.sbisms.repository;

import com.sbisms.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface CategoryRepository
        extends JpaRepository<Category, Long> {

    // Find category by name
    Optional<Category> findByName(String name);

    // Find active categories
    List<Category> findByActiveTrue();
}
