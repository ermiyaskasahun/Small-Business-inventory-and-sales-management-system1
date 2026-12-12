package com.sbisms.controller;

import com.sbisms.dto.ProductRequest;
import com.sbisms.entity.Category;
import com.sbisms.entity.Product;
import com.sbisms.repository.CategoryRepository;
import com.sbisms.service.ProductService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Random;

/**
 * GET    /api/v1/products                – list all
 * GET    /api/v1/products/{id}           – get one
 * GET    /api/v1/products/search?keyword – search by name/sku/barcode
 * GET    /api/v1/products/barcode/{code} – lookup by barcode or sku
 * POST   /api/v1/products                – create
 * POST   /api/v1/products/generate-barcode – generate a unique barcode
 * PUT    /api/v1/products/{id}           – update
 * DELETE /api/v1/products/{id}           – delete
 */
@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductService productService;
    private final CategoryRepository categoryRepository;

    public ProductController(ProductService productService,
                             CategoryRepository categoryRepository) {
        this.productService = productService;
        this.categoryRepository = categoryRepository;
    }

    // ── List all ────────────────────────────────────────────────────────
    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts() {
        return ResponseEntity.ok(productService.getAllProducts());
    }

    // ── Get one ─────────────────────────────────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<Product> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    // ── Search ──────────────────────────────────────────────────────────
    @GetMapping("/search")
    public ResponseEntity<List<Product>> search(
            @RequestParam(defaultValue = "") String keyword) {
        return ResponseEntity.ok(productService.searchProducts(keyword));
    }

    // ── Barcode / SKU lookup ────────────────────────────────────────────
    @GetMapping("/barcode/{code}")
    public ResponseEntity<Product> findByBarcode(@PathVariable String code) {
        // Try barcode first, then fall back to SKU
        return productService.getAllProducts().stream()
                .filter(p -> code.equals(p.getBarcode()) || code.equals(p.getSku()))
                .findFirst()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ── Generate a unique barcode ────────────────────────────────────────
    @PostMapping("/generate-barcode")
    public ResponseEntity<Map<String, String>> generateBarcode() {
        String barcode = "62" + (1_000_000_00L + new Random().nextInt(900_000_00));
        return ResponseEntity.ok(Map.of("barcode", barcode));
    }

    // ── Create ──────────────────────────────────────────────────────────
    @PostMapping
    public ResponseEntity<Product> createProduct(
            @RequestBody ProductRequest req) {

        Product product = mapRequest(new Product(), req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productService.saveProduct(product));
    }

    // ── Update ──────────────────────────────────────────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(
            @PathVariable Long id,
            @RequestBody ProductRequest req) {

        Product existing = productService.getProductById(id);
        mapRequest(existing, req);
        return ResponseEntity.ok(productService.saveProduct(existing));
    }

    // ── Delete ──────────────────────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    // ── Helper: map ProductRequest → Product entity ──────────────────────
    private Product mapRequest(Product product, ProductRequest req) {
        if (req.getName()         != null) product.setName(req.getName());
        if (req.getSku()          != null) product.setSku(req.getSku());
        if (req.getBarcode()      != null) product.setBarcode(req.getBarcode());
        if (req.getCostPrice()    > 0)     product.setCostPrice(BigDecimal.valueOf(req.getCostPrice()));
        if (req.getSellingPrice() > 0)     product.setSellingPrice(BigDecimal.valueOf(req.getSellingPrice()));
        if (req.getQuantity()     >= 0)    product.setQuantity(req.getQuantity());
        if (req.getReorderLevel() >= 0)    product.setReorderLevel(req.getReorderLevel());
        if (req.getUnit() != null && !req.getUnit().isBlank()) {
            product.setUnit(req.getUnit().trim());
        } else if (product.getUnit() == null || product.getUnit().isBlank()) {
            product.setUnit("pcs");
        }
        if (req.getExpiryDate()   != null && !req.getExpiryDate().isBlank())
            product.setExpiryDate(LocalDate.parse(req.getExpiryDate()));

        if (req.getCategoryId() != null) {
            Category cat = categoryRepository.findById(req.getCategoryId())
                    .orElse(null);
            product.setCategory(cat);
        }
        product.setActive(true);
        return product;
    }
}

