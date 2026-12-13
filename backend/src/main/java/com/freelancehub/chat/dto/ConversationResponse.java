package com.freelancehub.chat.dto;

import java.time.Instant;

public record ConversationResponse(
    Long id, Long otherUserId, String otherUserName, Long projectId,
    String lastMessagePreview, Instant lastMessageAt, int unreadCount
) {
}
