
package com.sbisms.exception;

// Handles insufficient product stock
public class InsufficientStockException extends RuntimeException {

    public InsufficientStockException(String message) {
        super(message);
    }
}
