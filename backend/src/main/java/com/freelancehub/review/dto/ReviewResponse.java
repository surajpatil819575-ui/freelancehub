package com.freelancehub.review.dto;

import java.time.Instant;

public record ReviewResponse(
    Long id, Long projectId, Long reviewerId, String reviewerName, Long revieweeId,
    int rating, int communication, int quality, int timeliness, String comment, Instant createdAt
) {
}
