package com.freelancehub.user.dto;

import jakarta.validation.constraints.NotBlank;

public record PortfolioItemRequest(@NotBlank String title, String description, String link) {
}
