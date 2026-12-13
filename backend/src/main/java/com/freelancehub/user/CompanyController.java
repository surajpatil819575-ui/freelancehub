package com.freelancehub.user;

import com.freelancehub.security.CurrentUser;
import com.freelancehub.user.dto.UpdateProfileRequest;
import com.freelancehub.user.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/companies")
@RequiredArgsConstructor
public class CompanyController {

  private final UserRepository userRepository;
  private final AuthService authService;
  private final ProfileService profileService;
  private final CurrentUser currentUser;
  private final com.freelancehub.project.ProjectService projectService;

  @GetMapping("/{id}")
  public UserResponse get(@PathVariable Long id) {
    User user = userRepository.findById(id)
        .filter(u -> u.getRole() == Role.COMPANY)
        .orElseThrow(() -> com.freelancehub.common.ApiException.notFound("Company not found"));
    return authService.toResponse(user);
  }

  @PutMapping("/{id}")
  public UserResponse update(@PathVariable Long id, @RequestBody UpdateProfileRequest request) {
    return profileService.updateProfile(currentUser.get(), id, request);
  }

  @GetMapping("/{id}/projects")
  public java.util.List<com.freelancehub.project.dto.ProjectResponse> projects(@PathVariable Long id) {
    return projectService.byCompany(id);
  }
}
