package com.freelancehub.user;

import jakarta.validation.Valid;
import com.freelancehub.security.CurrentUser;
import com.freelancehub.user.dto.FreelancerSummaryResponse;
import com.freelancehub.user.dto.PortfolioItemRequest;
import com.freelancehub.user.dto.UpdateProfileRequest;
import com.freelancehub.user.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/freelancers")
@RequiredArgsConstructor
public class FreelancerController {

  private final ProfileService profileService;
  private final CurrentUser currentUser;

  @GetMapping
  public List<FreelancerSummaryResponse> search(
      @RequestParam(required = false) String search,
      @RequestParam(required = false) String skill,
      @RequestParam(required = false) String availability
  ) {
    return profileService.searchFreelancers(search, skill, availability);
  }

  @GetMapping("/{id}")
  public FreelancerSummaryResponse get(@PathVariable Long id) {
    return profileService.getFreelancerSummary(id);
  }

  @PutMapping("/{id}")
  public UserResponse update(@PathVariable Long id, @RequestBody UpdateProfileRequest request) {
    return profileService.updateProfile(currentUser.get(), id, request);
  }

  @PostMapping("/{id}/portfolio")
  public void addPortfolio(@PathVariable Long id, @Valid @RequestBody PortfolioItemRequest request) {
    profileService.addPortfolioItem(currentUser.get(), id, request);
  }

  @DeleteMapping("/{id}/portfolio/{itemId}")
  public void removePortfolio(@PathVariable Long id, @PathVariable Long itemId) {
    profileService.removePortfolioItem(currentUser.get(), id, itemId);
  }
}
