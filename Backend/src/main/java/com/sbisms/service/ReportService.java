
package com.sbisms.service;

import com.sbisms.repository.ProductRepository;
import com.sbisms.repository.SaleRepository;
import com.sbisms.repository.PurchaseRepository;
import com.sbisms.repository.CustomerRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class ReportService {

    private final ProductRepository productRepository;
    private final SaleRepository saleRepository;
    private final PurchaseRepository purchaseRepository;
    private final CustomerRepository customerRepository;

    public ReportService(
            ProductRepository productRepository,
            SaleRepository saleRepository,
            PurchaseRepository purchaseRepository,
            CustomerRepository customerRepository) {

        this.productRepository = productRepository;
        this.saleRepository = saleRepository;
        this.purchaseRepository = purchaseRepository;
        this.customerRepository = customerRepository;
    }

    // Generate dashboard summary
    public Map<String, Long> getDashboardSummary() {

        Map<String, Long> summary = new HashMap<>();

        summary.put("totalProducts", productRepository.count());
        summary.put("totalSales", saleRepository.count());
        summary.put("totalPurchases", purchaseRepository.count());
        summary.put("totalCustomers", customerRepository.count());

        return summary;
    }
}
