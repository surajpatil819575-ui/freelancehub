package com.freelancehub.milestone.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record MilestoneResponse(
    Long id, Long projectId, String title, String description, BigDecimal amount,
    Instant dueDate, String status, int orderIndex, String submissionNote, Instant createdAt
) {
}
