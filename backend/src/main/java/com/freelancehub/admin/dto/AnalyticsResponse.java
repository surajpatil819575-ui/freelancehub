package com.freelancehub.admin.dto;

import java.math.BigDecimal;

public record AnalyticsResponse(
    long totalUsers, long totalCompanies, long totalFreelancers,
    long totalProjects, long openProjects, long completedProjects,
    long totalBids, double avgBidsPerProject,
    BigDecimal totalGmv, BigDecimal escrowHeld,
    long openDisputes, long pendingVerifications
) {
}
