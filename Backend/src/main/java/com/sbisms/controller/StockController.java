package com.sbisms.controller;

import com.sbisms.dto.StockRequest;
import com.sbisms.entity.Product;
import com.sbisms.entity.StockMovement;
import com.sbisms.entity.User;
import com.sbisms.exception.BadRequestException;
import com.sbisms.repository.ProductRepository;
import com.sbisms.repository.UserRepository;
import com.sbisms.service.StockService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * POST /api/v1/stock/in         – receive stock for a product
 * POST /api/v1/stock/out        – remove stock (damage / expiry)
 * GET  /api/v1/stock/movements  – full movement history (newest first)
 * GET  /api/v1/stock/low        – products at or below reorder level
 */
@RestController
@RequestMapping("/api/v1/stock")
public class StockController {

    private final StockService stockService;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public StockController(StockService stockService,
                           ProductRepository productRepository,
                           UserRepository userRepository) {
        this.stockService = stockService;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    // ── Stock-In ────────────────────────────────────────────────────────
    @PostMapping("/in")
    public ResponseEntity<StockMovement> stockIn(
            @RequestBody StockRequest req,
            Authentication auth) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(recordMovement(req, "STOCK_IN", auth));
    }

    // ── Stock-Out / Adjustment ──────────────────────────────────────────
    @PostMapping("/out")
    public ResponseEntity<StockMovement> stockOut(
            @RequestBody StockRequest req,
            Authentication auth) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(recordMovement(req, "STOCK_OUT", auth));
    }

    // ── Movement history ────────────────────────────────────────────────
    @GetMapping("/movements")
    public ResponseEntity<List<StockMovement>> getMovements() {
        return ResponseEntity.ok(
                stockService.getAllStockMovements()
        );
    }

    // ── Low-stock products ──────────────────────────────────────────────
    @GetMapping("/low")
    public ResponseEntity<List<Product>> getLowStock() {
        List<Product> low = productRepository.findAll().stream()
                .filter(p -> p.getQuantity() <= p.getReorderLevel())
                .toList();
        return ResponseEntity.ok(low);
    }

    // ── Shared helper ────────────────────────────────────────────────────
    private StockMovement recordMovement(StockRequest req,
                                         String defaultType,
                                         Authentication auth) {
        if (req.getProductId() == null) {
            throw new BadRequestException("productId is required");
        }
        if (req.getQuantity() <= 0) {
            throw new BadRequestException("quantity must be greater than 0");
        }

        Product product = productRepository.findById(req.getProductId())
                .orElseThrow(() -> new BadRequestException(
                        "Product not found: " + req.getProductId()));

        String movementType = req.getType() != null ? req.getType() : defaultType;

        if ("STOCK_OUT".equals(movementType) || "ADJUSTMENT".equals(movementType)) {
            if (product.getQuantity() < req.getQuantity()) {
                throw new BadRequestException(
                        "Insufficient stock for " + product.getName()
                        + " (available: " + product.getQuantity() + ")");
            }
            product.setQuantity(product.getQuantity() - req.getQuantity());
        } else {
            product.setQuantity(product.getQuantity() + req.getQuantity());
        }
        if (req.getUnit() != null && !req.getUnit().isBlank()) {
            product.setUnit(req.getUnit().trim());
        }
        productRepository.save(product);

        StockMovement movement = new StockMovement();
        movement.setMovementType(movementType);
        movement.setQuantity("STOCK_IN".equals(movementType)
                ? req.getQuantity() : -req.getQuantity());
        movement.setReason(req.getReason() != null
                ? req.getReason() : movementType);
        movement.setMovementDate(LocalDateTime.now());
        movement.setProduct(product);

        // Attach the authenticated user as performer
        if (auth != null) {
            userRepository.findByUsername(auth.getName())
                    .ifPresent(movement::setPerformedBy);
        }

        return stockService.saveStockMovement(movement);
    }
}
