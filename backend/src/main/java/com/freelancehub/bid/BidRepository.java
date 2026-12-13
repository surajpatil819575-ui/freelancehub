package com.freelancehub.bid;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BidRepository extends JpaRepository<Bid, Long> {
  List<Bid> findByProjectId(Long projectId);
  List<Bid> findByFreelancerId(Long freelancerId);
  Optional<Bid> findByProjectIdAndFreelancerId(Long projectId, Long freelancerId);
  long countByProjectId(Long projectId);
}
