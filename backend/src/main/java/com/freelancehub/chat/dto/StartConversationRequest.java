package com.freelancehub.chat.dto;

import jakarta.validation.constraints.NotNull;
public record StartConversationRequest(@NotNull Long otherUserId, Long projectId) {
}
