package com.freelancehub.chat.dto;

import java.time.Instant;

public record MessageResponse(Long id, Long conversationId, Long senderId, String senderName, String content, boolean isRead, Instant createdAt) {
}
