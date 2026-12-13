package com.freelancehub.bid;

import com.freelancehub.bid.dto.*;
import com.freelancehub.common.ApiException;
import com.freelancehub.notification.NotificationService;
import com.freelancehub.notification.NotificationType;
import com.freelancehub.project.Project;
import com.freelancehub.project.ProjectRepository;
import com.freelancehub.project.ProjectStatus;
import com.freelancehub.user.FreelancerProfile;
import com.freelancehub.user.FreelancerProfileRepository;
import com.freelancehub.user.Role;
import com.freelancehub.user.User;
import com.freelancehub.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class BidService {

  private final BidRepository bidRepository;
  private final ProjectRepository projectRepository;
  private final UserRepository userRepository;
  private final FreelancerProfileRepository freelancerProfileRepository;
  private final NotificationService notificationService;

  // Comparison weights used by /scores — matches the frontend's bid-comparison view.
  private static final double W_PRICE = 0.35;
  private static final double W_RATING = 0.30;
  private static final double W_EXPERIENCE = 0.15;
  private static final double W_DELIVERY = 0.20;

  @Transactional
  public BidResponse submit(User freelancer, Long projectId, SubmitBidRequest req) {
    if (freelancer.getRole() != Role.FREELANCER) {
      throw ApiException.forbidden("Only freelancers can submit bids");
    }
    Project project = projectRepository.findById(projectId)
        .orElseThrow(() -> ApiException.notFound("Project not found"));

    if (project.getStatus() != ProjectStatus.OPEN) {
      throw ApiException.badRequest("This project is no longer accepting bids");
    }
    if (project.getBiddingDeadline() != null && Instant.now().isAfter(project.getBiddingDeadline())) {
      throw ApiException.badRequest("The bidding deadline has passed");
    }

    Optional<Bid> existing = bidRepository.findByProjectIdAndFreelancerId(projectId, freelancer.getId());
    Bid bid = existing.orElseGet(Bid::new);
    if (existing.isPresent() && existing.get().getStatus() != BidStatus.WITHDRAWN) {
      throw ApiException.conflict("You already have an active bid on this project");
    }

    bid.setProject(project);
    bid.setFreelancer(freelancer);
    bid.setPrice(req.price());
    bid.setDeliveryDays(req.deliveryDays());
    bid.setProposal(req.proposal());
    bid.setStatus(BidStatus.SUBMITTED);
    bid = bidRepository.save(bid);

    notificationService.notify(project.getCompany(), NotificationType.BID_RECEIVED,
        "New bid received", freelancer.getName() + " bid $" + req.price() + " on \"" + project.getTitle() + "\"", project.getId());

    return toResponse(bid, lowestPriceId(projectId));
  }

  @Transactional
  public BidResponse withdraw(User requester, Long bidId) {
    Bid bid = getOwnedByFreelancer(requester, bidId);
    requireActive(bid);
    bid.setStatus(BidStatus.WITHDRAWN);
    return toResponse(bidRepository.save(bid), lowestPriceId(bid.getProject().getId()));
  }

  @Transactional
  public BidResponse shortlist(User requester, Long bidId) {
    Bid bid = getOwnedByCompany(requester, bidId);
    requireActive(bid);
    requireAwardable(bid.getProject());
    bid.setStatus(BidStatus.SHORTLISTED);
    return toResponse(bidRepository.save(bid), lowestPriceId(bid.getProject().getId()));
  }

  @Transactional
  public BidResponse accept(User requester, Long bidId) {
    Bid bid = getOwnedByCompany(requester, bidId);
    Project project = bid.getProject();
    requireActive(bid);
    requireAwardable(project);

    bid.setStatus(BidStatus.ACCEPTED);
    bidRepository.save(bid);

    // reject every other active bid on the same project
    for (Bid other : bidRepository.findByProjectId(project.getId())) {
      if (!other.getId().equals(bid.getId()) && (other.getStatus() == BidStatus.SUBMITTED || other.getStatus() == BidStatus.SHORTLISTED)) {
        other.setStatus(BidStatus.REJECTED);
        bidRepository.save(other);
        notificationService.notify(other.getFreelancer(), NotificationType.BID_REJECTED,
            "Bid not selected", "Your bid on \"" + project.getTitle() + "\" was not selected", project.getId());
      }
    }

    project.setStatus(ProjectStatus.AWARDED);
    projectRepository.save(project);

    notificationService.notify(bid.getFreelancer(), NotificationType.BID_ACCEPTED,
        "Bid accepted!", "Your bid on \"" + project.getTitle() + "\" was accepted", project.getId());

    return toResponse(bid, lowestPriceId(project.getId()));
  }

  @Transactional(readOnly = true)
  public List<BidResponse> byProject(Long projectId) {
    Long lowestId = lowestPriceId(projectId);
    return bidRepository.findByProjectId(projectId).stream()
        .sorted(Comparator.comparing(Bid::getPrice))
        .map(b -> toResponse(b, lowestId))
        .toList();
  }

  @Transactional(readOnly = true)
  public List<BidResponse> byFreelancer(Long freelancerId) {
    return bidRepository.findByFreelancerId(freelancerId).stream()
        .map(b -> toResponse(b, lowestPriceId(b.getProject().getId())))
        .toList();
  }

  public boolean hasBid(Long projectId, Long freelancerId) {
    return bidRepository.findByProjectIdAndFreelancerId(projectId, freelancerId)
        .filter(b -> b.getStatus() != BidStatus.WITHDRAWN)
        .isPresent();
  }

  @Transactional(readOnly = true)
  public List<BidScoreResponse> scores(Long projectId) {
    List<Bid> bids = bidRepository.findByProjectId(projectId).stream()
        .filter(b -> b.getStatus() != BidStatus.WITHDRAWN && b.getStatus() != BidStatus.REJECTED)
        .toList();
    if (bids.isEmpty()) return List.of();

    BigDecimal minPrice = bids.stream().map(Bid::getPrice).min(BigDecimal::compareTo).orElse(BigDecimal.ONE);
    BigDecimal maxPrice = bids.stream().map(Bid::getPrice).max(BigDecimal::compareTo).orElse(BigDecimal.ONE);
    int minDelivery = bids.stream().mapToInt(Bid::getDeliveryDays).min().orElse(1);
    int maxDelivery = bids.stream().mapToInt(Bid::getDeliveryDays).max().orElse(1);

    return bids.stream().map(b -> {
      FreelancerProfile fp = freelancerProfileRepository.findById(b.getFreelancer().getId()).orElse(null);
      double rating = fp != null ? fp.getRatingAvg() : 0;
      int experience = fp != null ? fp.getCompletedProjects() : 0;
      int maxExperience = bids.stream()
          .map(x -> freelancerProfileRepository.findById(x.getFreelancer().getId()).map(FreelancerProfile::getCompletedProjects).orElse(0))
          .max(Integer::compareTo).orElse(1);

      double priceScore = normalizeInverse(b.getPrice().doubleValue(), minPrice.doubleValue(), maxPrice.doubleValue());
      double ratingScore = rating / 5.0;
      double experienceScore = maxExperience == 0 ? 0 : (double) experience / maxExperience;
      double deliveryScore = normalizeInverse(b.getDeliveryDays(), minDelivery, maxDelivery);

      double total = priceScore * W_PRICE + ratingScore * W_RATING + experienceScore * W_EXPERIENCE + deliveryScore * W_DELIVERY;

      return new BidScoreResponse(b.getId(), b.getFreelancer().getId(), b.getFreelancer().getName(),
          round(priceScore), round(ratingScore), round(experienceScore), round(deliveryScore), round(total));
    }).sorted(Comparator.comparing(BidScoreResponse::totalScore).reversed()).toList();
  }

  /** 1.0 for the best (lowest) value in range, 0.0 for the worst (highest); constant range -> neutral 1.0. */
  private double normalizeInverse(double value, double min, double max) {
    if (max == min) return 1.0;
    return 1.0 - ((value - min) / (max - min));
  }

  private double round(double v) {
    return Math.round(v * 1000.0) / 1000.0;
  }

  private Long lowestPriceId(Long projectId) {
    return bidRepository.findByProjectId(projectId).stream()
        .filter(b -> b.getStatus() != BidStatus.WITHDRAWN)
        .min(Comparator.comparing(Bid::getPrice))
        .map(Bid::getId).orElse(null);
  }

  private void requireActive(Bid bid) {
    if (bid.getStatus() != BidStatus.SUBMITTED && bid.getStatus() != BidStatus.SHORTLISTED) {
      throw ApiException.badRequest("This bid is " + bid.getStatus().name().toLowerCase() + " and can no longer be changed");
    }
  }

  private void requireAwardable(Project project) {
    if (project.getStatus() != ProjectStatus.OPEN && project.getStatus() != ProjectStatus.IN_REVIEW) {
      throw ApiException.badRequest("This project can no longer be awarded");
    }
  }

  private Bid getOwnedByFreelancer(User requester, Long bidId) {
    Bid bid = bidRepository.findById(bidId).orElseThrow(() -> ApiException.notFound("Bid not found"));
    if (!bid.getFreelancer().getId().equals(requester.getId())) {
      throw ApiException.forbidden("This is not your bid");
    }
    return bid;
  }

  private Bid getOwnedByCompany(User requester, Long bidId) {
    Bid bid = bidRepository.findById(bidId).orElseThrow(() -> ApiException.notFound("Bid not found"));
    if (!bid.getProject().getCompany().getId().equals(requester.getId()) && requester.getRole() != Role.ADMIN) {
      throw ApiException.forbidden("This is not your project");
    }
    return bid;
  }

  private BidResponse toResponse(Bid b, Long lowestId) {
    FreelancerProfile fp = freelancerProfileRepository.findById(b.getFreelancer().getId()).orElse(null);
    return new BidResponse(
        b.getId(), b.getProject().getId(), b.getFreelancer().getId(), b.getFreelancer().getName(),
        fp != null ? fp.getRatingAvg() : null, fp != null ? fp.getRatingCount() : null,
        b.getPrice(), b.getDeliveryDays(), b.getProposal(), b.getStatus().name(),
        lowestId != null && lowestId.equals(b.getId()), b.getCreatedAt()
    );
  }
}
