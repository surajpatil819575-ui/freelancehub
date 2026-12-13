package com.freelancehub.payment.dto;

import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record CreatePaymentRequest(@NotNull Long projectId, Long milestoneId, @NotNull Long freelancerId, @NotNull @Positive BigDecimal amount) {
}
