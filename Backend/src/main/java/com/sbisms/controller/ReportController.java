package com.sbisms.controller;

import com.sbisms.entity.Product;
import com.sbisms.entity.Sale;
import com.sbisms.entity.SaleItem;
import com.sbisms.entity.User;
import com.sbisms.repository.CredentialChangeRequestRepository;
import com.sbisms.repository.ProductRepository;
import com.sbisms.repository.SaleRepository;
import com.sbisms.repository.SupplierRepository;
import com.sbisms.repository.UserRepository;
import com.sbisms.service.ReportService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

/**
 * GET /api/v1/reports/dashboard         – role-aware KPI summary counts
 * GET /api/v1/reports/period?from=&to=  – period sales/profit breakdown
 */
@RestController
@RequestMapping("/api/v1/reports")
public class ReportController {

    private final ReportService reportService;
    private final SaleRepository saleRepository;
    private final ProductRepository productRepository;
    private final SupplierRepository supplierRepository;
    private final UserRepository userRepository;
    private final CredentialChangeRequestRepository credentialRequestRepository;

    public ReportController(ReportService reportService,
                            SaleRepository saleRepository,
                            ProductRepository productRepository,
                            SupplierRepository supplierRepository,
                            UserRepository userRepository,
                            CredentialChangeRequestRepository credentialRequestRepository) {
        this.reportService = reportService;
        this.saleRepository = saleRepository;
        this.productRepository = productRepository;
        this.supplierRepository = supplierRepository;
        this.userRepository = userRepository;
        this.credentialRequestRepository = credentialRequestRepository;
    }

    // ── Dashboard KPI summary (role-aware) ────────────────────────────────
    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> dashboard(Authentication auth) {
        Map<String, Object> data = new HashMap<>(reportService.getDashboardSummary());

        User currentUser = (auth != null && auth.getName() != null)
                ? userRepository.findByUsername(auth.getName()).orElse(null)
                : null;
        String role = currentUser != null ? currentUser.getRole() : "OWNER";

        List<Product> allProducts = productRepository.findAll();
        long lowStockCount = allProducts.stream()
                .filter(p -> p.getQuantity() <= p.getReorderLevel())
                .count();
        long outOfStockCount = allProducts.stream()
                .filter(p -> p.getQuantity() <= 0)
                .count();
        double inventoryValue = allProducts.stream()
                .mapToDouble(p -> p.getCostPrice() != null
                        ? p.getCostPrice().doubleValue() * p.getQuantity() : 0)
                .sum();

        data.put("totalSuppliers", supplierRepository.count());
        data.put("lowStockCount", lowStockCount);
        data.put("outOfStockCount", outOfStockCount);
        data.put("inventoryValue", inventoryValue);

        if ("OWNER".equalsIgnoreCase(role)) {
            data.put("pendingCredentialRequestsCount",
                    credentialRequestRepository.countByStatus("PENDING"));
        }

        if ("CASHIER".equalsIgnoreCase(role)) {
            data.put("shiftStatus", "ACTIVE");
            data.put("shiftStartedAt", LocalDate.now().atStartOfDay().toString());
        }

        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        List<Sale> allSales = "INVENTORY_MANAGER".equalsIgnoreCase(role)
                ? Collections.emptyList()
                : saleRepository.findAll();

        List<Sale> scopedSales = ("CASHIER".equalsIgnoreCase(role) && currentUser != null)
                ? allSales.stream()
                    .filter(s -> s.getCashier() != null && Objects.equals(s.getCashier().getId(), currentUser.getId()))
                    .toList()
                : allSales;

        List<Sale> todaySales = scopedSales.stream()
                .filter(s -> s.getSaleDate() != null && !s.getSaleDate().isBefore(startOfDay))
                .toList();

        double todayRevenue = todaySales.stream()
                .mapToDouble(s -> s.getFinalAmount() != null ? s.getFinalAmount().doubleValue() : 0)
                .sum();
        double todayProfit = todaySales.stream()
                .mapToDouble(this::computeSaleProfit)
                .sum();

        data.put("todaySalesCount", todaySales.size());
        data.put("todayRevenue", todayRevenue);
        data.put("todayProfit", todayProfit);
        if ("CASHIER".equalsIgnoreCase(role)) {
            data.put("myTodaySalesCount", todaySales.size());
            data.put("myTodayRevenue", todayRevenue);
        }

        // 7-day trend
        List<Map<String, Object>> trend = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate day = LocalDate.now().minusDays(i);
            final LocalDateTime start = day.atStartOfDay();
            final LocalDateTime end = day.plusDays(1).atStartOfDay();
            List<Sale> daySales = scopedSales.stream()
                    .filter(s -> s.getSaleDate() != null
                            && !s.getSaleDate().isBefore(start)
                            && s.getSaleDate().isBefore(end))
                    .toList();
            double rev = daySales.stream()
                    .mapToDouble(s -> s.getFinalAmount() != null ? s.getFinalAmount().doubleValue() : 0)
                    .sum();
            double prof = daySales.stream()
                    .mapToDouble(this::computeSaleProfit)
                    .sum();
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("date", day.toString());
            entry.put("label", day.getDayOfWeek().name().substring(0, 3));
            entry.put("revenue", rev);
            entry.put("profit", prof);
            entry.put("count", daySales.size());
            trend.add(entry);
        }
        data.put("trend", trend);
        return ResponseEntity.ok(data);
    }

    private double computeSaleProfit(Sale sale) {
        if (sale.getItems() == null) return 0.0;
        double itemProfit = 0.0;
        for (SaleItem item : sale.getItems()) {
            double unitPrice = item.getUnitPrice() != null ? item.getUnitPrice().doubleValue() : 0.0;
            double costPrice = (item.getProduct() != null && item.getProduct().getCostPrice() != null)
                    ? item.getProduct().getCostPrice().doubleValue()
                    : 0.0;
            itemProfit += (unitPrice - costPrice) * item.getQuantity();
        }
        double discount = sale.getDiscount() != null ? sale.getDiscount().doubleValue() : 0.0;
        return itemProfit - discount;
    }

    // ── Period report ────────────────────────────────────────────────────
    @GetMapping("/period")
    public ResponseEntity<Map<String, Object>> period(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {

        LocalDateTime start = from.atStartOfDay();
        LocalDateTime end   = to.plusDays(1).atStartOfDay();

        List<Sale> sales = saleRepository.findAll().stream()
                .filter(s -> s.getSaleDate() != null
                        && s.getSaleDate().isAfter(start)
                        && s.getSaleDate().isBefore(end))
                .sorted(Comparator.comparing(Sale::getSaleDate).reversed())
                .toList();

        double revenue = sales.stream()
                .mapToDouble(s -> s.getFinalAmount() != null
                        ? s.getFinalAmount().doubleValue() : 0)
                .sum();
        double discount = sales.stream()
                .mapToDouble(s -> s.getDiscount() != null
                        ? s.getDiscount().doubleValue() : 0)
                .sum();

        // By day
        Map<String, Map<String, Object>> byDayMap = new LinkedHashMap<>();
        for (Sale s : sales) {
            String key = s.getSaleDate().toLocalDate().toString();
            byDayMap.computeIfAbsent(key, k -> {
                Map<String, Object> e = new LinkedHashMap<>();
                e.put("date", k); e.put("revenue", 0.0);
                e.put("profit", 0.0); e.put("count", 0);
                return e;
            });
            Map<String, Object> e = byDayMap.get(key);
            double rev = s.getFinalAmount() != null
                    ? s.getFinalAmount().doubleValue() : 0;
            e.put("revenue", (double) e.get("revenue") + rev);
            e.put("count",   (int)    e.get("count")   + 1);
        }

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("period",  Map.of("from", from.toString(), "to", to.toString()));
        report.put("totals",  Map.of(
                "salesCount", sales.size(),
                "revenue",    revenue,
                "profit",     0.0,
                "discount",   discount));
        report.put("byDay",   new ArrayList<>(byDayMap.values()));
        report.put("byProduct", Collections.emptyList());
        report.put("sales",   sales);
        return ResponseEntity.ok(report);
    }
}
