package com.sbisms.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class SaleRequest {

    private Long customerId;
    private double discount;
    private String paymentMethod;
    private Double amountTendered;
    private Double changeAmount;
    private String paymentReference;
    private String paymentPhone;
    private String paymentNotes;
    private List<SaleItemRequest> items;

    // Represents one product inside a sale
    @Getter
    @Setter
    @NoArgsConstructor
    public static class SaleItemRequest {

        private Long productId;
        private int quantity;
    }
}