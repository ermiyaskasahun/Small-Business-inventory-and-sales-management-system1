package com.sbisms.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
public class ProductResponse {

    private Long id;
    private String name;
    private String sku;
    private String barcode;
    private double costPrice;
    private double sellingPrice;
    private int quantity;
    private int reorderLevel;
    private LocalDate expiryDate;
    private String categoryName;
}