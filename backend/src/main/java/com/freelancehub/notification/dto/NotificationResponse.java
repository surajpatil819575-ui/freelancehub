package com.freelancehub.notification.dto;

import java.time.Instant;

public record NotificationResponse(
    Long id, String type, String title, String message, boolean isRead, Long relatedEntityId, Instant createdAt
) {
}
