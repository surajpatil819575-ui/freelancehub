package com.freelancehub.bid.dto;

public record BidScoreResponse(
    Long bidId,
    Long freelancerId,
    String freelancerName,
    double priceScore,
    double ratingScore,
    double experienceScore,
    double deliveryScore,
    double totalScore
) {
}
