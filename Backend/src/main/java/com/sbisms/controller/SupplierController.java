package com.sbisms.controller;

import com.sbisms.entity.Supplier;
import com.sbisms.service.SupplierService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/suppliers")
public class SupplierController {

    private final SupplierService supplierService;

    public SupplierController(SupplierService supplierService) {
        this.supplierService = supplierService;
    }

    @GetMapping
    public ResponseEntity<List<Supplier>> getAll() {
        return ResponseEntity.ok(supplierService.getAllSuppliers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Supplier> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(supplierService.getSupplierById(id));
    }

    @PostMapping
    public ResponseEntity<Supplier> create(@RequestBody Map<String, String> body) {
        Supplier s = new Supplier();
        s.setName(body.get("name"));
        s.setPhone(body.get("phone"));
        s.setEmail(body.get("email"));
        s.setAddress(body.get("address"));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(supplierService.saveSupplier(s));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Supplier> update(@PathVariable Long id,
                                           @RequestBody Map<String, String> body) {
        Supplier existing = supplierService.getSupplierById(id);
        if (body.get("name")    != null) existing.setName(body.get("name"));
        if (body.get("phone")   != null) existing.setPhone(body.get("phone"));
        if (body.get("email")   != null) existing.setEmail(body.get("email"));
        if (body.get("address") != null) existing.setAddress(body.get("address"));
        return ResponseEntity.ok(supplierService.saveSupplier(existing));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        supplierService.deleteSupplier(id);
        return ResponseEntity.noContent().build();
    }
}
