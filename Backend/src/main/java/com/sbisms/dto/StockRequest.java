package com.sbisms.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class StockRequest {

    private Long productId;
    private int quantity;
    private String type;
    private String reason;
    private String unit;
}