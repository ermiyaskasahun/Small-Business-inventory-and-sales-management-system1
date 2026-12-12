
package com.sbisms.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

public class ProfitCalculator {

    // Calculate profit for one product
    public static BigDecimal calculateProfit(
            BigDecimal sellingPrice,
            BigDecimal costPrice) {

        return sellingPrice.subtract(costPrice);
    }

    // Calculate total profit for multiple products
    public static BigDecimal calculateTotalProfit(
            BigDecimal sellingPrice,
            BigDecimal costPrice,
            int quantity) {

        if (quantity < 0) {
            throw new IllegalArgumentException(
                    "Quantity cannot be negative"
            );
        }

        BigDecimal profitPerItem =
                calculateProfit(sellingPrice, costPrice);

        return profitPerItem.multiply(
                BigDecimal.valueOf(quantity)
        );
    }

    // Calculate profit percentage
    public static BigDecimal calculateProfitPercentage(
            BigDecimal sellingPrice,
            BigDecimal costPrice) {

        if (costPrice.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Cost price must be greater than zero"
            );
        }

        BigDecimal profit =
                calculateProfit(sellingPrice, costPrice);

        return profit.multiply(BigDecimal.valueOf(100))
                .divide(costPrice, 2, RoundingMode.HALF_UP);
    }
}
