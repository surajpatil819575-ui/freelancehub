package com.freelancehub.review;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
  List<Review> findByRevieweeId(Long revieweeId);
  List<Review> findByProjectId(Long projectId);
  boolean existsByProjectIdAndReviewerId(Long projectId, Long reviewerId);
}
