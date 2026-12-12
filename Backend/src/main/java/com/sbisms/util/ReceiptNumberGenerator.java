
package com.sbisms.util;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicLong;

public class ReceiptNumberGenerator {

    private static final AtomicLong counter =
            new AtomicLong(0);

    // Generate receipt number
    public static String generateReceiptNumber() {

        String date = LocalDate.now().format(
                DateTimeFormatter.ofPattern("yyyyMMdd")
        );

        long number = counter.incrementAndGet();

        return String.format(
                "SBISMS-%s-%04d",
                date,
                number
        );
    }
}
