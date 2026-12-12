package com.sbisms.controller;

import com.sbisms.dto.ReturnRequest;
import com.sbisms.entity.*;
import com.sbisms.exception.BadRequestException;
import com.sbisms.repository.*;
import com.sbisms.service.ReturnService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * POST /api/v1/returns          – process a sales return
 * GET  /api/v1/returns          – list all returns
 * GET  /api/v1/returns/{id}     – get one return
 * DELETE /api/v1/returns/{id}   – delete return record
 */
@RestController
@RequestMapping("/api/v1/returns")
public class ReturnController {

    private final ReturnService returnService;
    private final SaleRepository saleRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public ReturnController(ReturnService returnService,
                            SaleRepository saleRepository,
                            ProductRepository productRepository,
                            UserRepository userRepository) {
        this.returnService = returnService;
        this.saleRepository = saleRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<SalesReturn>> getAll() {
        return ResponseEntity.ok(returnService.getAllReturns());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SalesReturn> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(returnService.getReturnById(id));
    }

    @PostMapping
    public ResponseEntity<SalesReturn> create(
            @RequestBody ReturnRequest req,
            Authentication auth) {

        Sale sale = saleRepository.findById(req.getSaleId())
                .orElseThrow(() -> new BadRequestException(
                        "Sale not found: " + req.getSaleId()));

        // Find the matching sale item
        SaleItem saleItem = sale.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(req.getProductId()))
                .findFirst()
                .orElseThrow(() -> new BadRequestException(
                        "Product not part of this sale"));

        if (req.getQuantity() > saleItem.getQuantity()) {
            throw new BadRequestException(
                    "Cannot return more than sold (" + saleItem.getQuantity() + ")");
        }

        BigDecimal refund = saleItem.getUnitPrice()
                .multiply(BigDecimal.valueOf(req.getQuantity()));

        SalesReturn ret = new SalesReturn();
        ret.setSale(sale);
        ret.setReturnDate(LocalDateTime.now());
        ret.setReason(req.getReason());
        ret.setRefundAmount(refund);

        // Restock product
        if (req.isRestockFlag()) {
            Product product = saleItem.getProduct();
            product.setQuantity(product.getQuantity() + req.getQuantity());
            productRepository.save(product);
        }

        // Attach processor
        if (auth != null) {
            userRepository.findByUsername(auth.getName())
                    .ifPresent(ret::setProcessedBy);
        }

        // Build return item
        ReturnItem item = new ReturnItem();
        item.setQuantity(req.getQuantity());
        item.setRefundAmount(refund);
        item.setRestocked(req.isRestockFlag());
        item.setSalesReturn(ret);
        item.setProduct(saleItem.getProduct());
        ret.getItems().add(item);

        SalesReturn saved = returnService.saveReturn(ret);
        saved.setReturnNumber("RT-" + (2000 + saved.getId()));
        returnService.saveReturn(saved);

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        returnService.deleteReturn(id);
        return ResponseEntity.noContent().build();
    }
}
