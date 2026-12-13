package com.freelancehub.user.dto;

public record AuthResponse(String token, UserResponse user) {
}
