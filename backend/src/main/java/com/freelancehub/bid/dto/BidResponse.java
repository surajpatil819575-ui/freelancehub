package com.freelancehub.bid.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record BidResponse(
    Long id,
    Long projectId,
    Long freelancerId,
    String freelancerName,
    Double freelancerRating,
    Integer freelancerRatingCount,
    BigDecimal price,
    int deliveryDays,
    String proposal,
    String status,
    boolean isLowestPrice,
    Instant createdAt
) {
}
