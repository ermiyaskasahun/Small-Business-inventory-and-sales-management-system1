package com.sbisms.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

/**
 * Request body for POST /api/v1/products and PUT /api/v1/products/{id}.
 *
 * expiryDate is optional and accepted as an ISO-8601 string (YYYY-MM-DD).
 */
@Getter
@Setter
@NoArgsConstructor
public class ProductRequest {

    private String  name;
    private String  sku;
    private String  barcode;
    private double  costPrice;
    private double  sellingPrice;
    private int     quantity;
    private int     reorderLevel;
    private String  unit;
    private String  expiryDate;      // "YYYY-MM-DD" or null
    private Long    categoryId;
}
