package com.freelancehub.project;

import com.freelancehub.common.Enums;
import com.freelancehub.project.dto.CreateProjectRequest;
import com.freelancehub.project.dto.ProjectResponse;
import com.freelancehub.security.CurrentUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

  private final ProjectService projectService;
  private final CurrentUser currentUser;

  @GetMapping
  public List<ProjectResponse> search(
      @RequestParam(required = false) String status,
      @RequestParam(required = false) String category,
      @RequestParam(required = false) String search,
      @RequestParam(required = false) BigDecimal minBudget,
      @RequestParam(required = false) BigDecimal maxBudget
  ) {
    return projectService.search(status, category, search, minBudget, maxBudget);
  }

  @GetMapping("/mine")
  public List<ProjectResponse> mine() {
    return projectService.mine(currentUser.get());
  }

  @GetMapping("/{id}")
  public ProjectResponse get(@PathVariable Long id) {
    return projectService.getById(id);
  }

  @PostMapping
  public ProjectResponse create(@Valid @RequestBody CreateProjectRequest request) {
    return projectService.create(currentUser.get(), request);
  }

  @PutMapping("/{id}")
  public ProjectResponse update(@PathVariable Long id, @RequestBody CreateProjectRequest request) {
    return projectService.update(currentUser.get(), id, request);
  }

  @DeleteMapping("/{id}")
  public void delete(@PathVariable Long id) {
    projectService.delete(currentUser.get(), id);
  }

  @PatchMapping("/{id}/status")
  public ProjectResponse updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
    ProjectStatus status = Enums.parse(ProjectStatus.class, body.get("status"));
    return projectService.updateStatus(currentUser.get(), id, status);
  }
}
