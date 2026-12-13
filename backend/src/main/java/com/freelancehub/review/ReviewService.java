package com.freelancehub.review;

import com.freelancehub.project.ProjectAccess;
import com.freelancehub.common.ApiException;
import com.freelancehub.project.Project;
import com.freelancehub.project.ProjectRepository;
import com.freelancehub.review.dto.CreateReviewRequest;
import com.freelancehub.review.dto.ReviewResponse;
import com.freelancehub.user.FreelancerProfile;
import com.freelancehub.user.FreelancerProfileRepository;
import com.freelancehub.user.Role;
import com.freelancehub.user.User;
import com.freelancehub.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

  private final ReviewRepository reviewRepository;
  private final ProjectAccess projectAccess;
  private final ProjectRepository projectRepository;
  private final UserRepository userRepository;
  private final FreelancerProfileRepository freelancerProfileRepository;

  @Transactional
  public ReviewResponse create(User reviewer, Long projectId, CreateReviewRequest req) {
    Project project = projectRepository.findById(projectId).orElseThrow(() -> ApiException.notFound("Project not found"));
    User reviewee = userRepository.findById(req.revieweeId()).orElseThrow(() -> ApiException.notFound("Reviewee not found"));

    boolean companyReviewsFreelancer = projectAccess.isOwner(project, reviewer)
        && projectAccess.isAcceptedFreelancer(project, reviewee);
    boolean freelancerReviewsCompany = projectAccess.isAcceptedFreelancer(project, reviewer)
        && projectAccess.isOwner(project, reviewee);
    if (!companyReviewsFreelancer && !freelancerReviewsCompany) {
      throw ApiException.forbidden("Only the two parties of a project can review each other");
    }
    if (reviewRepository.existsByProjectIdAndReviewerId(projectId, reviewer.getId())) {
      throw ApiException.conflict("You have already reviewed this project");
    }
    Review review = new Review();
    review.setProject(project);
    review.setReviewer(reviewer);
    review.setReviewee(reviewee);
    review.setRating(req.rating());
    review.setCommunication(req.communication());
    review.setQuality(req.quality());
    review.setTimeliness(req.timeliness());
    review.setComment(req.comment());
    review = reviewRepository.save(review);

    if (reviewee.getRole() == Role.FREELANCER) {
      updateFreelancerRating(reviewee.getId());
    }

    return toResponse(review);
  }

  private void updateFreelancerRating(Long freelancerId) {
    FreelancerProfile fp = freelancerProfileRepository.findById(freelancerId).orElse(null);
    if (fp == null) return;
    List<Review> reviews = reviewRepository.findByRevieweeId(freelancerId);
    double avg = reviews.stream().mapToInt(Review::getRating).average().orElse(0);
    fp.setRatingAvg(Math.round(avg * 10.0) / 10.0);
    fp.setRatingCount(reviews.size());
    freelancerProfileRepository.save(fp);
  }

  @Transactional(readOnly = true)
  public List<ReviewResponse> byUser(Long userId) {
    return reviewRepository.findByRevieweeId(userId).stream().map(this::toResponse).toList();
  }

  @Transactional(readOnly = true)
  public List<ReviewResponse> byProject(Long projectId) {
    return reviewRepository.findByProjectId(projectId).stream().map(this::toResponse).toList();
  }

  private ReviewResponse toResponse(Review r) {
    return new ReviewResponse(r.getId(), r.getProject().getId(), r.getReviewer().getId(), r.getReviewer().getName(),
        r.getReviewee().getId(), r.getRating(), r.getCommunication(), r.getQuality(), r.getTimeliness(), r.getComment(), r.getCreatedAt());
  }
}
