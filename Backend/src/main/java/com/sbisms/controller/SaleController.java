package com.sbisms.controller;

import com.sbisms.dto.SaleRequest;
import com.sbisms.entity.*;
import com.sbisms.exception.BadRequestException;
import com.sbisms.repository.*;
import com.sbisms.service.SaleService;
import com.sbisms.service.StockService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * POST /api/v1/sales          – create sale (decrements stock)
 * GET  /api/v1/sales          – list all sales newest-first
 * GET  /api/v1/sales/{id}     – get one sale
 * GET  /api/v1/sales/receipt/{receiptNumber} – receipt lookup for returns
 */
@RestController
@RequestMapping("/api/v1/sales")
public class SaleController {

    private final SaleService saleService;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final StockService stockService;
    private final SaleRepository saleRepository;

    public SaleController(SaleService saleService,
                          ProductRepository productRepository,
                          CustomerRepository customerRepository,
                          UserRepository userRepository,
                          StockService stockService,
                          SaleRepository saleRepository) {
        this.saleService = saleService;
        this.productRepository = productRepository;
        this.customerRepository = customerRepository;
        this.userRepository = userRepository;
        this.stockService = stockService;
        this.saleRepository = saleRepository;
    }

    // ── List all ────────────────────────────────────────────────────────
    @GetMapping
    public ResponseEntity<List<Sale>> getAll() {
        return ResponseEntity.ok(saleService.getAllSales());
    }

    // ── Get one ─────────────────────────────────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<Sale> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(saleService.getSaleById(id));
    }

    // ── Receipt lookup ──────────────────────────────────────────────────
    @GetMapping("/receipt/{receiptNumber}")
    public ResponseEntity<Sale> byReceipt(@PathVariable String receiptNumber) {
        return saleRepository.findByReceiptNumber(receiptNumber)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ── Create sale ──────────────────────────────────────────────────────
    @PostMapping
    public ResponseEntity<Sale> createSale(
            @RequestBody SaleRequest req,
            Authentication auth) {

        if (req.getItems() == null || req.getItems().isEmpty()) {
            throw new BadRequestException("Sale must have at least one item");
        }

        Sale sale = new Sale();
        sale.setSaleDate(LocalDateTime.now());
        sale.setPaymentMethod(req.getPaymentMethod() != null
                ? req.getPaymentMethod() : "CASH");
        sale.setDiscount(BigDecimal.valueOf(req.getDiscount()));

        // Attach customer
        if (req.getCustomerId() != null) {
            customerRepository.findById(req.getCustomerId())
                    .ifPresent(sale::setCustomer);
        }

        // Attach cashier (authenticated user)
        if (auth != null) {
            userRepository.findByUsername(auth.getName())
                    .ifPresent(sale::setCashier);
        }

        // Build line items and validate stock
        BigDecimal totalAmount = BigDecimal.ZERO;
        for (SaleRequest.SaleItemRequest line : req.getItems()) {
            Product product = productRepository.findById(line.getProductId())
                    .orElseThrow(() -> new BadRequestException(
                            "Product not found: " + line.getProductId()));
            if (product.getQuantity() < line.getQuantity()) {
                throw new BadRequestException(
                        "Insufficient stock for " + product.getName()
                        + " (available: " + product.getQuantity() + ")");
            }
            SaleItem item = new SaleItem();
            item.setProduct(product);
            item.setQuantity(line.getQuantity());
            item.setUnitPrice(product.getSellingPrice());
            item.setSubtotal(product.getSellingPrice()
                    .multiply(BigDecimal.valueOf(line.getQuantity())));
            item.setSale(sale);
            sale.getItems().add(item);
            totalAmount = totalAmount.add(item.getSubtotal());

            // Decrement stock
            product.setQuantity(product.getQuantity() - line.getQuantity());
            productRepository.save(product);

            // Log stock movement
            StockMovement movement = new StockMovement();
            movement.setMovementType("SALE");
            movement.setQuantity(-line.getQuantity());
            movement.setReason("Sale");
            movement.setMovementDate(LocalDateTime.now());
            movement.setProduct(product);
            if (auth != null) {
                userRepository.findByUsername(auth.getName())
                        .ifPresent(movement::setPerformedBy);
            }
            stockService.saveStockMovement(movement);
        }

        sale.setTotalAmount(totalAmount);
        BigDecimal finalAmount = totalAmount.subtract(sale.getDiscount());
        if (finalAmount.compareTo(BigDecimal.ZERO) < 0) {
            finalAmount = BigDecimal.ZERO;
        }
        sale.setFinalAmount(finalAmount);

        if (req.getAmountTendered() != null) {
            BigDecimal tendered = BigDecimal.valueOf(req.getAmountTendered());
            if ("CASH".equalsIgnoreCase(sale.getPaymentMethod()) && tendered.compareTo(finalAmount) < 0) {
                throw new BadRequestException("Amount tendered cannot be less than total amount");
            }
            sale.setAmountTendered(tendered);
            BigDecimal change = tendered.subtract(finalAmount);
            sale.setChangeAmount(change.compareTo(BigDecimal.ZERO) > 0 ? change : BigDecimal.ZERO);
        } else if (req.getChangeAmount() != null) {
            sale.setChangeAmount(BigDecimal.valueOf(req.getChangeAmount()));
        }

        if (req.getPaymentReference() != null && !req.getPaymentReference().isBlank()) {
            sale.setPaymentReference(req.getPaymentReference().trim());
        }
        if (req.getPaymentPhone() != null && !req.getPaymentPhone().isBlank()) {
            sale.setPaymentPhone(req.getPaymentPhone().trim());
        }
        if (req.getPaymentNotes() != null && !req.getPaymentNotes().isBlank()) {
            sale.setPaymentNotes(req.getPaymentNotes().trim());
        }

        // Generate receipt number
        Sale saved = saleService.saveSale(sale);
        saved.setReceiptNumber("RCP-" + (1000 + saved.getId()));
        saleService.saveSale(saved);

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }
}
