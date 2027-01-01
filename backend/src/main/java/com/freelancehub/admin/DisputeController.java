package com.freelancehub.admin;

import org.springframework.transaction.annotation.Transactional;
import com.freelancehub.project.ProjectAccess;
import com.freelancehub.admin.dto.DisputeResponse;
import com.freelancehub.admin.dto.RaiseDisputeRequest;
import com.freelancehub.common.ApiException;
import com.freelancehub.project.Project;
import com.freelancehub.project.ProjectRepository;
import com.freelancehub.project.ProjectStatus;
import com.freelancehub.security.CurrentUser;
import com.freelancehub.user.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class DisputeController {

  private final DisputeRepository disputeRepository;
  private final ProjectRepository projectRepository;
  private final CurrentUser currentUser;
  private final ProjectAccess projectAccess;

  @PostMapping("/api/projects/{projectId}/disputes")
  @Transactional
  public DisputeResponse raise(@PathVariable Long projectId, @Valid @RequestBody RaiseDisputeRequest request) {
    Project project = projectRepository.findById(projectId).orElseThrow(() -> ApiException.notFound("Project not found"));
    User user = currentUser.get();
    projectAccess.requireParticipantOrAdmin(project, user);

    ProjectStatus current = project.getStatus();
    boolean inProgress = current == ProjectStatus.AWARDED
        || current == ProjectStatus.IN_PROGRESS
        || current == ProjectStatus.COMPLETED;
    if (!inProgress || projectAccess.acceptedFreelancer(project).isEmpty()) {
      throw ApiException.badRequest("Disputes can only be raised on projects in progress");
    }

    Dispute dispute = new Dispute();
    dispute.setProject(project);
    dispute.setRaisedBy(user);
    dispute.setReason(request.reason());
    dispute.setStatus(DisputeStatus.OPEN);
    dispute = disputeRepository.save(dispute);

    project.setStatus(ProjectStatus.DISPUTED);
    projectRepository.save(project);

    return new DisputeResponse(dispute.getId(), project.getId(), project.getTitle(), user.getId(), user.getName(),
        dispute.getReason(), dispute.getStatus().name(), dispute.getResolutionNote(), dispute.getCreatedAt(), dispute.getResolvedAt());
  }
}