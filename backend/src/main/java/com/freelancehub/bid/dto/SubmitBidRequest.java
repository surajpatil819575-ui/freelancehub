package com.freelancehub.bid.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record SubmitBidRequest(
    @NotNull @DecimalMin(value = "0.0", inclusive = false) BigDecimal price,
    @Min(1) int deliveryDays,
    String proposal
) {
}
