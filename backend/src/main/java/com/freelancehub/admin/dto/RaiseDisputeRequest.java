package com.freelancehub.admin.dto;

import jakarta.validation.constraints.NotBlank;

public record RaiseDisputeRequest(@NotBlank String reason) {
}
