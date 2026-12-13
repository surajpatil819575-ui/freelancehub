package com.freelancehub.user.dto;

import java.math.BigDecimal;
import java.util.List;

public record FreelancerSummaryResponse(
    Long id,
    String name,
    String title,
    String bio,
    List<String> skills,
    BigDecimal hourlyRate,
    String availability,
    double ratingAvg,
    int ratingCount,
    int completedProjects
) {
}
