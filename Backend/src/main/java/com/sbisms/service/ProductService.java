
package com.sbisms.service;

import com.sbisms.entity.Product;
import com.sbisms.repository.ProductRepository;
import com.sbisms.exception.ResourceNotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    // Add new product
    public Product saveProduct(Product product) {
        return productRepository.save(product);
    }

    // Get all products
    @Transactional(readOnly = true)
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // Find product by ID
    @Transactional(readOnly = true)
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found with ID: " + id
                        ));
    }

    // Update product
    public Product updateProduct(Long id, Product product) {
        Product existing = getProductById(id);

        existing.setName(product.getName());
        existing.setSellingPrice(product.getSellingPrice());
        existing.setQuantity(product.getQuantity());

        return productRepository.save(existing);
    }

    // Delete product
    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException(
                    "Product not found with ID: " + id
            );
        }

        productRepository.deleteById(id);
    }

    // Search products by name
    @Transactional(readOnly = true)
    public List<Product> searchProducts(String name) {
        return productRepository.findAll()
                .stream()
                .filter(p -> p.getName() != null &&
                        p.getName().toLowerCase()
                                .contains(name.toLowerCase()))
                .toList();
    }
}
