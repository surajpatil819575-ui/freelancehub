package com.freelancehub.project;

import java.util.ArrayList;
import com.freelancehub.bid.BidRepository;
import com.freelancehub.common.ApiException;
import com.freelancehub.project.dto.*;
import com.freelancehub.user.Role;
import com.freelancehub.user.User;
import com.freelancehub.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectService {

  private final ProjectAccess projectAccess;
  private final ProjectRepository projectRepository;
  private final UserRepository userRepository;
  private final BidRepository bidRepository;

  @Transactional
  public ProjectResponse create(User company, CreateProjectRequest req) {
    if (company.getRole() != Role.COMPANY) {
      throw ApiException.forbidden("Only companies can post projects");
    }
    Project project = new Project();
    project.setCompany(company);
    project.setTitle(req.title());
    project.setDescription(req.description());
    project.setCategory(req.category());
    if (req.technologies() != null) project.setTechnologies(req.technologies());
    project.setBudgetMin(req.budgetMin());
    project.setBudgetMax(req.budgetMax());
    project.setDeadline(req.deadline());
    project.setBiddingDeadline(req.biddingDeadline());
    project.setStatus(ProjectStatus.OPEN);

    if (req.requirements() != null) {
      req.requirements().forEach(r -> project.getRequirements().add(new RequirementItem(r.label(), r.details(), r.mandatory())));
    }
    if (req.documents() != null) {
      req.documents().forEach(d -> project.getDocuments().add(new ProjectDocument(d.name(), d.sizeKb(), d.type())));
    }

    Project saved = projectRepository.save(project);
    return toResponse(saved);
  }

  @Transactional
  public ProjectResponse update(User requester, Long id, CreateProjectRequest req) {
    Project project = getOwned(requester, id);
    if (req.title() != null) project.setTitle(req.title());
    if (req.description() != null) project.setDescription(req.description());
    if (req.category() != null) project.setCategory(req.category());
    if (req.technologies() != null) project.setTechnologies(req.technologies());
    if (req.budgetMin() != null) project.setBudgetMin(req.budgetMin());
    if (req.budgetMax() != null) project.setBudgetMax(req.budgetMax());
    if (req.deadline() != null) project.setDeadline(req.deadline());
    if (req.biddingDeadline() != null) project.setBiddingDeadline(req.biddingDeadline());
    if (req.requirements() != null) {
      project.getRequirements().clear();
      req.requirements().forEach(r -> project.getRequirements().add(new RequirementItem(r.label(), r.details(), r.mandatory())));
    }
    if (req.documents() != null) {
      project.getDocuments().clear();
      req.documents().forEach(d -> project.getDocuments().add(new ProjectDocument(d.name(), d.sizeKb(), d.type())));
    }
    Project savedUpdate = projectRepository.save(project);
    return toResponse(savedUpdate);
  }

  @Transactional
  public void delete(User requester, Long id) {
    Project project = getOwned(requester, id);
    projectRepository.delete(project);
  }

  @Transactional
  public ProjectResponse updateStatus(User requester, Long id, ProjectStatus status) {
    Project project = getOwned(requester, id);
    project.setStatus(status);
    return toResponse(projectRepository.save(project));
  }

  @Transactional(readOnly = true)
  public ProjectResponse getById(Long id) {
    return toResponse(getEntity(id));
  }

  public Project getEntity(Long id) {
    return projectRepository.findById(id).orElseThrow(() -> ApiException.notFound("Project not found"));
  }

  @Transactional(readOnly = true)
  public List<ProjectResponse> search(String status, String category, String search, BigDecimal minBudget, BigDecimal maxBudget) {
    ProjectStatus statusEnum = null;
    if (status != null && !status.isBlank()) {
      try {
        statusEnum = ProjectStatus.valueOf(status.toUpperCase());
      } catch (IllegalArgumentException ignored) {
        // unknown status filter -> no results rather than a 500
        return List.of();
      }
    }
    return projectRepository.search(statusEnum, category, search, minBudget, maxBudget)
        .stream().map(this::toResponse).toList();
  }

  @Transactional(readOnly = true)
  public List<ProjectResponse> byCompany(Long companyId) {
    return projectRepository.findByCompanyId(companyId).stream().map(this::toResponse).toList();
  }

  private Project getOwned(User requester, Long id) {
    Project project = getEntity(id);
    if (!project.getCompany().getId().equals(requester.getId()) && requester.getRole() != Role.ADMIN) {
      throw ApiException.forbidden("You do not own this project");
    }
    return project;
  }

  /** Awarded work where the user is the owning company or the hired freelancer. */
  @org.springframework.transaction.annotation.Transactional(readOnly = true)
  public List<ProjectResponse> mine(com.freelancehub.user.User user) {
    var working = java.util.EnumSet.of(ProjectStatus.AWARDED, ProjectStatus.IN_PROGRESS,
        ProjectStatus.COMPLETED, ProjectStatus.DISPUTED);
    return projectRepository.findAll().stream()
        .filter(p -> working.contains(p.getStatus()))
        .filter(p -> projectAccess.isOwner(p, user) || projectAccess.isAcceptedFreelancer(p, user))
        .map(this::toResponse)
        .toList();
  }

  public ProjectResponse toResponse(Project p) {
    List<RequirementDto> reqs = p.getRequirements().stream()
        .map(r -> new RequirementDto(r.getLabel(), r.getDetails(), r.isMandatory())).toList();
    List<DocumentDto> docs = p.getDocuments().stream()
        .map(d -> new DocumentDto(d.getName(), d.getSizeKb(), d.getType())).toList();

    String companyName = userRepository.findById(p.getCompany().getId()).map(User::getName).orElse(null);

    return new ProjectResponse(
        p.getId(), p.getCompany().getId(), companyName, p.getTitle(), p.getDescription(), p.getCategory(),
        new ArrayList<>(p.getTechnologies()), p.getBudgetMin(), p.getBudgetMax(), p.getDeadline(), p.getBiddingDeadline(),
        p.getStatus().name(), reqs, docs, (int) bidRepository.countByProjectId(p.getId()), p.getCreatedAt()
    );
  }
}
