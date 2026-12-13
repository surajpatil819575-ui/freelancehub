package com.freelancehub.review;

import com.freelancehub.review.dto.CreateReviewRequest;
import com.freelancehub.review.dto.ReviewResponse;
import com.freelancehub.security.CurrentUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ReviewController {

  private final ReviewService reviewService;
  private final CurrentUser currentUser;

  @GetMapping("/api/users/{userId}/reviews")
  public List<ReviewResponse> byUser(@PathVariable Long userId) {
    return reviewService.byUser(userId);
  }

  @GetMapping("/api/projects/{projectId}/reviews")
  public List<ReviewResponse> byProject(@PathVariable Long projectId) {
    return reviewService.byProject(projectId);
  }

  @PostMapping("/api/projects/{projectId}/reviews")
  public ReviewResponse create(@PathVariable Long projectId, @Valid @RequestBody CreateReviewRequest request) {
    return reviewService.create(currentUser.get(), projectId, request);
  }
}
