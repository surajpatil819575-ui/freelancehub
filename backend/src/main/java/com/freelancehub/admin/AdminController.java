package com.freelancehub.admin;

import com.freelancehub.common.Enums;
import com.freelancehub.admin.dto.*;
import com.freelancehub.user.VerificationStatus;
import com.freelancehub.user.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

  private final AdminService adminService;

  @GetMapping("/api/admin/companies")
  public List<UserResponse> companies() {
    return adminService.companies();
  }

  @GetMapping("/api/admin/freelancers")
  public List<UserResponse> freelancers() {
    return adminService.freelancers();
  }

  @GetMapping("/api/admin/verifications/pending")
  public List<UserResponse> pendingVerifications() {
    return adminService.pendingVerifications();
  }

  @PatchMapping("/api/admin/users/{id}/verification")
  public UserResponse setVerification(@PathVariable Long id, @RequestBody Map<String, String> body) {
    return adminService.setVerification(id, Enums.parse(VerificationStatus.class, body.get("status")));
  }

  @PatchMapping("/api/admin/users/{id}/suspend")
  public UserResponse toggleSuspend(@PathVariable Long id) {
    return adminService.toggleSuspend(id);
  }

  @GetMapping("/api/admin/disputes")
  public List<DisputeResponse> disputes() {
    return adminService.disputes();
  }

  @PatchMapping("/api/admin/disputes/{id}/resolve")
  public DisputeResponse resolveDispute(@PathVariable Long id, @RequestBody ResolveDisputeRequest request) {
    return adminService.resolveDispute(id, request);
  }

  @GetMapping("/api/admin/analytics")
  public AnalyticsResponse analytics() {
    return adminService.analytics();
  }
}
