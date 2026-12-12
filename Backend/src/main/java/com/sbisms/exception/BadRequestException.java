
package com.sbisms.exception;

// Handles invalid requests
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
