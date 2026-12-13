package com.freelancehub.review.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CreateReviewRequest(
    @NotNull Long revieweeId,
    @Min(1) @Max(5) int rating,
    @Min(1) @Max(5) int communication,
    @Min(1) @Max(5) int quality,
    @Min(1) @Max(5) int timeliness,
    String comment
) {
}
