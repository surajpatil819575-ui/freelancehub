package com.freelancehub.user.dto;

import java.math.BigDecimal;
import java.util.List;

/** Fields are all optional/nullable — only non-null values are applied (partial update). */
public record UpdateProfileRequest(
    String name,
    // company fields
    String companyName,
    String industry,
    String website,
    String description,
    // freelancer fields
    String title,
    String bio,
    List<String> skills,
    BigDecimal hourlyRate,
    String availability
) {
}
