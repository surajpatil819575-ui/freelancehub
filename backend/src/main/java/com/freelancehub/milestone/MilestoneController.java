package com.freelancehub.milestone;

import jakarta.validation.Valid;
import com.freelancehub.security.CurrentUser;
import com.freelancehub.common.Enums;
import com.freelancehub.milestone.dto.MilestoneRequest;
import com.freelancehub.milestone.dto.MilestoneResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class MilestoneController {

  private final MilestoneService milestoneService;
  private final CurrentUser currentUser;

  @GetMapping("/api/projects/{projectId}/milestones")
  public List<MilestoneResponse> byProject(@PathVariable Long projectId) {
    return milestoneService.byProject(currentUser.get(), projectId);
  }

  @PostMapping("/api/projects/{projectId}/milestones")
  public MilestoneResponse create(@PathVariable Long projectId, @Valid @RequestBody MilestoneRequest request) {
    return milestoneService.create(currentUser.get(), projectId, request);
  }

  @PatchMapping("/api/milestones/{id}/status")
  public MilestoneResponse updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
    return milestoneService.updateStatus(currentUser.get(), id, Enums.parse(MilestoneStatus.class, body.get("status")));
  }

  @PostMapping("/api/milestones/{id}/submit")
  public MilestoneResponse submit(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
    String note = body != null ? body.get("note") : null;
    return milestoneService.submit(currentUser.get(), id, note);
  }
}
