package com.sbisms.controller;

import com.sbisms.entity.Customer;
import com.sbisms.service.CustomerService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/customers")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @GetMapping
    public ResponseEntity<List<Customer>> getAll() {
        return ResponseEntity.ok(customerService.getAllCustomers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Customer> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getCustomerById(id));
    }

    @PostMapping
    public ResponseEntity<Customer> create(@RequestBody Map<String, String> body) {
        Customer c = new Customer();
        c.setFullName(body.get("fullName"));
        c.setPhone(body.get("phone"));
        c.setEmail(body.get("email"));
        c.setAddress(body.get("address"));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(customerService.saveCustomer(c));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Customer> update(@PathVariable Long id,
                                           @RequestBody Map<String, String> body) {
        Customer existing = customerService.getCustomerById(id);
        if (body.get("fullName") != null) existing.setFullName(body.get("fullName"));
        if (body.get("phone")    != null) existing.setPhone(body.get("phone"));
        if (body.get("email")    != null) existing.setEmail(body.get("email"));
        if (body.get("address")  != null) existing.setAddress(body.get("address"));
        return ResponseEntity.ok(customerService.saveCustomer(existing));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        customerService.deleteCustomer(id);
        return ResponseEntity.noContent().build();
    }
}
