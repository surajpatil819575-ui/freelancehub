package com.freelancehub.user.dto;

import com.freelancehub.user.Role;
import com.freelancehub.user.VerificationStatus;

public record UserResponse(
    Long id,
    String name,
    String email,
    Role role,
    VerificationStatus verificationStatus,
    boolean suspended,
    // role-specific extras, null when not applicable
    String companyName,
    String title,
    Double ratingAvg,
    Integer ratingCount
) {
}
