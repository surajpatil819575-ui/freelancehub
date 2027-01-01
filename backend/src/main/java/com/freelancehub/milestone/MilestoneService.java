package com.freelancehub.milestone;

import com.freelancehub.project.ProjectAccess;
import com.freelancehub.common.ApiException;
import com.freelancehub.milestone.dto.MilestoneRequest;
import com.freelancehub.milestone.dto.MilestoneResponse;
import com.freelancehub.notification.NotificationService;
import com.freelancehub.notification.NotificationType;
import com.freelancehub.project.Project;
import com.freelancehub.project.ProjectRepository;
import com.freelancehub.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MilestoneService {

  private final MilestoneRepository milestoneRepository;
  private final ProjectAccess projectAccess;
  private final ProjectRepository projectRepository;
  private final NotificationService notificationService;

  @Transactional(readOnly = true)
  public List<MilestoneResponse> byProject(User requester, Long projectId) {
    Project project = projectRepository.findById(projectId).orElseThrow(() -> ApiException.notFound("Project not found"));
    projectAccess.requireParticipantOrAdmin(project, requester);
    return milestoneRepository.findByProjectIdOrderByOrderIndexAsc(projectId).stream().map(this::toResponse).toList();
  }

  @Transactional
  public MilestoneResponse create(User requester, Long projectId, MilestoneRequest req) {
    Project project = projectRepository.findById(projectId).orElseThrow(() -> ApiException.notFound("Project not found"));
    projectAccess.requireOwnerOrAdmin(project, requester);
    if (projectAccess.acceptedFreelancer(project).isEmpty()) {
      throw ApiException.badRequest("Accept a bid before adding milestones");
    }
    Milestone m = new Milestone();
    m.setProject(project);
    m.setTitle(req.title());
    m.setDescription(req.description());
    m.setAmount(req.amount());
    m.setDueDate(req.dueDate());
    m.setOrderIndex(req.orderIndex() != null ? req.orderIndex() : milestoneRepository.findByProjectIdOrderByOrderIndexAsc(projectId).size());
    return toResponse(milestoneRepository.save(m));
  }

  @Transactional
  public MilestoneResponse updateStatus(User requester, Long id, MilestoneStatus status) {
    Milestone m = getEntity(id);
    MilestoneStatus current = m.getStatus();
    boolean startingWork = status == MilestoneStatus.IN_PROGRESS && current == MilestoneStatus.PENDING
        && projectAccess.isAcceptedFreelancer(m.getProject(), requester);
    if (!startingWork) {
      projectAccess.requireOwnerOrAdmin(m.getProject(), requester);
      boolean review = status == MilestoneStatus.APPROVED || status == MilestoneStatus.REJECTED;
      if (!review || current != MilestoneStatus.SUBMITTED) {
        throw ApiException.badRequest("Only submitted milestones can be approved or rejected");
      }
    }
    m.setStatus(status);
    m = milestoneRepository.save(m);

    if (status == MilestoneStatus.APPROVED || status == MilestoneStatus.REJECTED) {
      Milestone updated = m;
      projectAccess.acceptedFreelancer(m.getProject()).ifPresent(freelancer ->
          notificationService.notify(freelancer, NotificationType.MILESTONE_UPDATE,
              "Milestone " + status.name().toLowerCase(),
              updated.getTitle() + " on \"" + updated.getProject().getTitle() + "\"", updated.getProject().getId()));
    }
    return toResponse(m);
  }

  @Transactional
  public MilestoneResponse submit(User requester, Long id, String note) {
    Milestone m = getEntity(id);
    if (!projectAccess.isAcceptedFreelancer(m.getProject(), requester)) {
      throw ApiException.forbidden("Only the hired freelancer can submit this milestone");
    }
    if (m.getStatus() == MilestoneStatus.SUBMITTED || m.getStatus() == MilestoneStatus.APPROVED) {
      throw ApiException.badRequest("This milestone is already submitted or approved");
    }
    m.setStatus(MilestoneStatus.SUBMITTED);
    m.setSubmissionNote(note);
    m = milestoneRepository.save(m);
    notificationService.notify(m.getProject().getCompany(), NotificationType.MILESTONE_UPDATE,
        "Milestone submitted", m.getTitle() + " is ready for review", m.getProject().getId());
    return toResponse(m);
  }

  private Milestone getEntity(Long id) {
    return milestoneRepository.findById(id).orElseThrow(() -> ApiException.notFound("Milestone not found"));
  }

  private MilestoneResponse toResponse(Milestone m) {
    return new MilestoneResponse(m.getId(), m.getProject().getId(), m.getTitle(), m.getDescription(),
        m.getAmount(), m.getDueDate(), m.getStatus().name(), m.getOrderIndex(), m.getSubmissionNote(), m.getCreatedAt());
  }
}
