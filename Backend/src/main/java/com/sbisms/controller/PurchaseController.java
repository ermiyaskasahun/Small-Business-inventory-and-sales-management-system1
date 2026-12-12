package com.sbisms.controller;

import com.sbisms.entity.*;
import com.sbisms.exception.BadRequestException;
import com.sbisms.repository.*;
import com.sbisms.service.PurchaseService;
import com.sbisms.service.StockService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * POST /api/v1/purchases        – record a supplier delivery (increments stock)
 * GET  /api/v1/purchases        – list all purchases
 * GET  /api/v1/purchases/{id}   – get one purchase
 */
@RestController
@RequestMapping("/api/v1/purchases")
public class PurchaseController {

    private final PurchaseService purchaseService;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final StockService stockService;

    public PurchaseController(PurchaseService purchaseService,
                              SupplierRepository supplierRepository,
                              ProductRepository productRepository,
                              UserRepository userRepository,
                              StockService stockService) {
        this.purchaseService = purchaseService;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.stockService = stockService;
    }

    @GetMapping
    public ResponseEntity<List<Purchase>> getAll() {
        return ResponseEntity.ok(purchaseService.getAllPurchases());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Purchase> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseService.getPurchaseById(id));
    }

    /**
     * Request body:
     * {
     *   "supplierId": 1,
     *   "items": [{ "productId": 3, "quantity": 20, "unitCost": 90.0 }]
     * }
     */
    @PostMapping
    public ResponseEntity<Purchase> create(
            @RequestBody Map<String, Object> body,
            Authentication auth) {

        Long supplierId = body.get("supplierId") != null
                ? Long.valueOf(body.get("supplierId").toString()) : null;
        if (supplierId == null) throw new BadRequestException("supplierId is required");

        Supplier supplier = supplierRepository.findById(supplierId)
                .orElseThrow(() -> new BadRequestException(
                        "Supplier not found: " + supplierId));

        Purchase purchase = new Purchase();
        purchase.setPurchaseDate(LocalDateTime.now());
        purchase.setSupplier(supplier);

        if (auth != null) {
            userRepository.findByUsername(auth.getName())
                    .ifPresent(purchase::setReceivedBy);
        }

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> items =
                (List<Map<String, Object>>) body.get("items");

        if (items == null || items.isEmpty()) {
            throw new BadRequestException("Purchase must have at least one item");
        }

        BigDecimal totalAmount = BigDecimal.ZERO;
        for (Map<String, Object> line : items) {
            Long productId = Long.valueOf(line.get("productId").toString());
            int quantity = Integer.parseInt(line.get("quantity").toString());
            double unitCostRaw = line.get("unitCost") != null
                    ? Double.parseDouble(line.get("unitCost").toString()) : 0;

            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new BadRequestException(
                            "Product not found: " + productId));

            BigDecimal unitCost = unitCostRaw > 0
                    ? BigDecimal.valueOf(unitCostRaw)
                    : product.getCostPrice();

            PurchaseItem pi = new PurchaseItem();
            pi.setProduct(product);
            pi.setQuantity(quantity);
            pi.setUnitCost(unitCost);
            pi.setSubtotal(unitCost.multiply(BigDecimal.valueOf(quantity)));
            pi.setPurchase(purchase);
            purchase.getItems().add(pi);
            totalAmount = totalAmount.add(pi.getSubtotal());

            // Increment product stock
            product.setQuantity(product.getQuantity() + quantity);
            if (unitCostRaw > 0) product.setCostPrice(unitCost);
            productRepository.save(product);

            // Log stock movement
            StockMovement movement = new StockMovement();
            movement.setMovementType("STOCK_IN");
            movement.setQuantity(quantity);
            movement.setReason("Purchase from " + supplier.getName());
            movement.setMovementDate(LocalDateTime.now());
            movement.setProduct(product);
            if (auth != null) {
                userRepository.findByUsername(auth.getName())
                        .ifPresent(movement::setPerformedBy);
            }
            stockService.saveStockMovement(movement);
        }

        purchase.setTotalAmount(totalAmount);

        Purchase saved = purchaseService.savePurchase(purchase);
        saved.setPurchaseNumber("PO-" + (1000 + saved.getId()));
        purchaseService.savePurchase(saved);

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }
}
