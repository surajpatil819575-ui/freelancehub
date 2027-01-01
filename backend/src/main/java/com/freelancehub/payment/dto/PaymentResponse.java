package com.freelancehub.payment.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record PaymentResponse(
    Long id, Long projectId, Long milestoneId, String milestoneStatus, Long companyId, Long freelancerId,
    BigDecimal amount, String status, Instant createdAt, Instant releasedAt
) {
}
