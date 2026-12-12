package com.sbisms.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class SaleResponse {

    private Long id;
    private String receiptNo;
    private double total;
    private double discount;
    private String paymentMethod;
    private LocalDateTime saleDate;
    private String message;
}