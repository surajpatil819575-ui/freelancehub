package com.freelancehub.project;

import com.freelancehub.bid.Bid;
import com.freelancehub.bid.BidRepository;
import com.freelancehub.bid.BidStatus;
import com.freelancehub.common.ApiException;
import com.freelancehub.user.Role;
import com.freelancehub.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Optional;

/** One place for "who is allowed to touch this project" checks. */
@Component
@RequiredArgsConstructor
public class ProjectAccess {

  private final BidRepository bidRepository;

  public Optional<User> acceptedFreelancer(Project project) {
    return bidRepository.findByProjectId(project.getId()).stream()
        .filter(b -> b.getStatus() == BidStatus.ACCEPTED)
        .map(Bid::getFreelancer)
        .findFirst();
  }

  public boolean isOwner(Project project, User user) {
    return project.getCompany().getId().equals(user.getId());
  }

  public boolean isAcceptedFreelancer(Project project, User user) {
    return acceptedFreelancer(project).map(f -> f.getId().equals(user.getId())).orElse(false);
  }

  public void requireOwnerOrAdmin(Project project, User user) {
    if (!isOwner(project, user) && user.getRole() != Role.ADMIN) {
      throw ApiException.forbidden("You do not own this project");
    }
  }

  public void requireParticipantOrAdmin(Project project, User user) {
    if (!isOwner(project, user) && !isAcceptedFreelancer(project, user) && user.getRole() != Role.ADMIN) {
      throw ApiException.forbidden("You are not part of this project");
    }
  }
}
