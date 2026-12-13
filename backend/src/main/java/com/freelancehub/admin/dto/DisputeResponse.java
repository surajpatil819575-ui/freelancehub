package com.freelancehub.admin.dto;

import java.time.Instant;

public record DisputeResponse(
    Long id, Long projectId, String projectTitle, Long raisedById, String raisedByName,
    String reason, String status, String resolutionNote, Instant createdAt, Instant resolvedAt
) {
}
