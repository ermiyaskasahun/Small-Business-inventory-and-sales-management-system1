
package com.sbisms.repository;

import com.sbisms.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository
        extends JpaRepository<Product, Long> {

    // Find product by name
    Optional<Product> findByName(String name);

    // Find product by SKU
    Optional<Product> findBySku(String sku);

    // Find product by barcode
    Optional<Product> findByBarcode(String barcode);

    // Find products in a category
    List<Product> findByCategoryId(Long categoryId);

    // Find products with low stock
    List<Product> findByQuantityLessThanEqual(int quantity);

    // Find active products
    List<Product> findByActiveTrue();
}
