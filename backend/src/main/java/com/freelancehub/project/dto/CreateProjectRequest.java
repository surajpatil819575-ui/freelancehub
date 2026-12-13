package com.freelancehub.project.dto;

import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record CreateProjectRequest(
    @NotBlank String title,
    String description,
    String category,
    List<String> technologies,
    BigDecimal budgetMin,
    BigDecimal budgetMax,
    Instant deadline,
    Instant biddingDeadline,
    List<RequirementDto> requirements,
    List<DocumentDto> documents
) {
}
