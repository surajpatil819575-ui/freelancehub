package com.freelancehub.milestone.dto;

import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.time.Instant;

public record MilestoneRequest(@NotBlank String title, String description, @Positive BigDecimal amount, Instant dueDate, Integer orderIndex) {
}
