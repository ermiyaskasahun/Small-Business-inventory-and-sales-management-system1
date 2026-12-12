package com.sbisms.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class ReturnRequest {

    private Long saleId;
    private Long productId;
    private int quantity;
    private String reason;
    private boolean restockFlag;
}