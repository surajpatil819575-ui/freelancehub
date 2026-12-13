package com.freelancehub.project.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record ProjectResponse(
    Long id,
    Long companyId,
    String companyName,
    String title,
    String description,
    String category,
    List<String> technologies,
    BigDecimal budgetMin,
    BigDecimal budgetMax,
    Instant deadline,
    Instant biddingDeadline,
    String status,
    List<RequirementDto> requirements,
    List<DocumentDto> documents,
    int bidCount,
    Instant createdAt
) {
}
