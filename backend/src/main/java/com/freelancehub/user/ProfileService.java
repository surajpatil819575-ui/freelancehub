package com.freelancehub.user;

import com.freelancehub.common.Enums;
import java.util.ArrayList;
import com.freelancehub.common.ApiException;
import com.freelancehub.user.dto.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProfileService {

  private final UserRepository userRepository;
  private final CompanyProfileRepository companyProfileRepository;
  private final FreelancerProfileRepository freelancerProfileRepository;
  private final PortfolioItemRepository portfolioItemRepository;
  private final AuthService authService;

  /** A user may edit their own profile; an admin may edit anyone's. Updates the target, not the caller. */
  @Transactional
  public UserResponse updateProfile(User requester, Long targetId, UpdateProfileRequest req) {
    requireSelfOrAdmin(requester, targetId);
    User target = userRepository.findById(targetId).orElseThrow(() -> ApiException.notFound("User not found"));
    return updateProfile(target, req);
  }

  private void requireSelfOrAdmin(User requester, Long targetId) {
    if (!requester.getId().equals(targetId) && requester.getRole() != Role.ADMIN) {
      throw ApiException.forbidden("You can only edit your own profile");
    }
  }

  @Transactional
  public UserResponse updateProfile(User user, UpdateProfileRequest req) {
    if (req.name() != null) user.setName(req.name());
    userRepository.save(user);

    if (user.getRole() == Role.COMPANY) {
      CompanyProfile profile = companyProfileRepository.findById(user.getId())
          .orElseThrow(() -> ApiException.notFound("Company profile not found"));
      if (req.companyName() != null) profile.setCompanyName(req.companyName());
      if (req.industry() != null) profile.setIndustry(req.industry());
      if (req.website() != null) profile.setWebsite(req.website());
      if (req.description() != null) profile.setDescription(req.description());
      companyProfileRepository.save(profile);
    } else if (user.getRole() == Role.FREELANCER) {
      FreelancerProfile profile = freelancerProfileRepository.findById(user.getId())
          .orElseThrow(() -> ApiException.notFound("Freelancer profile not found"));
      if (req.title() != null) profile.setTitle(req.title());
      if (req.bio() != null) profile.setBio(req.bio());
      if (req.skills() != null) profile.setSkills(req.skills());
      if (req.hourlyRate() != null) profile.setHourlyRate(req.hourlyRate());
      if (req.availability() != null) profile.setAvailability(Enums.parse(Availability.class, req.availability()));
      freelancerProfileRepository.save(profile);
    }

    return authService.toResponse(user);
  }

  @Transactional(readOnly = true)
  public FreelancerSummaryResponse getFreelancerSummary(Long userId) {
    User user = userRepository.findById(userId).orElseThrow(() -> ApiException.notFound("Freelancer not found"));
    FreelancerProfile p = freelancerProfileRepository.findById(userId).orElseThrow(() -> ApiException.notFound("Freelancer profile not found"));
    return toSummary(user, p);
  }

  @Transactional(readOnly = true)
  public List<FreelancerSummaryResponse> searchFreelancers(String search, String skill, String availability) {
    return userRepository.findByRole(Role.FREELANCER).stream()
        .map(u -> {
          var p = freelancerProfileRepository.findById(u.getId()).orElse(null);
          return p == null ? null : toSummary(u, p);
        })
        .filter(java.util.Objects::nonNull)
        .filter(f -> search == null || search.isBlank()
            || f.name().toLowerCase().contains(search.toLowerCase())
            || (f.title() != null && f.title().toLowerCase().contains(search.toLowerCase())))
        .filter(f -> skill == null || skill.isBlank() || f.skills().stream().anyMatch(s -> s.equalsIgnoreCase(skill)))
        .filter(f -> availability == null || availability.isBlank() || f.availability().equalsIgnoreCase(availability))
        .toList();
  }

  private FreelancerSummaryResponse toSummary(User u, FreelancerProfile p) {
    return new FreelancerSummaryResponse(
        u.getId(), u.getName(), p.getTitle(), p.getBio(), new ArrayList<>(p.getSkills()), p.getHourlyRate(),
        p.getAvailability().name(), p.getRatingAvg(), p.getRatingCount(), p.getCompletedProjects()
    );
  }

  @Transactional
  public void addPortfolioItem(User requester, Long userId, PortfolioItemRequest req) {
    requireSelfOrAdmin(requester, userId);
    FreelancerProfile profile = freelancerProfileRepository.findById(userId)
        .orElseThrow(() -> ApiException.notFound("Freelancer profile not found"));
    PortfolioItem item = new PortfolioItem();
    item.setFreelancerProfile(profile);
    item.setTitle(req.title());
    item.setDescription(req.description());
    item.setLink(req.link());
    profile.getPortfolio().add(item);
    freelancerProfileRepository.save(profile);
  }

  @Transactional
  public void removePortfolioItem(User requester, Long userId, Long itemId) {
    requireSelfOrAdmin(requester, userId);
    PortfolioItem item = portfolioItemRepository.findById(itemId)
        .orElseThrow(() -> ApiException.notFound("Portfolio item not found"));
    if (!item.getFreelancerProfile().getId().equals(userId)) {
      throw ApiException.forbidden("Cannot remove another freelancer's portfolio item");
    }
    portfolioItemRepository.delete(item);
  }
}
