package com.freelancehub.admin;

import com.freelancehub.common.Enums;
import com.freelancehub.admin.dto.*;
import com.freelancehub.bid.BidRepository;
import com.freelancehub.common.ApiException;
import com.freelancehub.notification.NotificationService;
import com.freelancehub.notification.NotificationType;
import com.freelancehub.payment.PaymentRepository;
import com.freelancehub.payment.PaymentStatus;
import com.freelancehub.project.Project;
import com.freelancehub.project.ProjectRepository;
import com.freelancehub.project.ProjectStatus;
import com.freelancehub.user.*;
import com.freelancehub.user.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

  private final UserRepository userRepository;
  private final ProjectRepository projectRepository;
  private final BidRepository bidRepository;
  private final PaymentRepository paymentRepository;
  private final DisputeRepository disputeRepository;
  private final AuthService authService;
  private final NotificationService notificationService;

  public List<UserResponse> companies() {
    return userRepository.findByRole(Role.COMPANY).stream().map(authService::toResponse).toList();
  }

  public List<UserResponse> freelancers() {
    return userRepository.findByRole(Role.FREELANCER).stream().map(authService::toResponse).toList();
  }

  public List<UserResponse> pendingVerifications() {
    return userRepository.findAll().stream()
        .filter(u -> u.getVerificationStatus() == VerificationStatus.PENDING)
        .map(authService::toResponse).toList();
  }

  @Transactional
  public UserResponse setVerification(Long userId, VerificationStatus status) {
    User user = userRepository.findById(userId).orElseThrow(() -> ApiException.notFound("User not found"));
    user.setVerificationStatus(status);
    userRepository.save(user);
    notificationService.notify(user, NotificationType.VERIFICATION_UPDATE,
        "Verification " + status.name().toLowerCase(), "Your verification status was updated to " + status.name(), null);
    return authService.toResponse(user);
  }

  @Transactional
  public UserResponse toggleSuspend(Long userId) {
    User user = userRepository.findById(userId).orElseThrow(() -> ApiException.notFound("User not found"));
    user.setSuspended(!user.isSuspended());
    userRepository.save(user);
    return authService.toResponse(user);
  }

  @Transactional(readOnly = true)
  public List<DisputeResponse> disputes() {
    return disputeRepository.findAll().stream().map(this::toResponse).toList();
  }

  @Transactional
  public DisputeResponse resolveDispute(Long id, ResolveDisputeRequest req) {
    Dispute dispute = disputeRepository.findById(id).orElseThrow(() -> ApiException.notFound("Dispute not found"));
    dispute.setStatus(Enums.parse(DisputeStatus.class, req.status()));
    dispute.setResolutionNote(req.resolutionNote());
    dispute.setResolvedAt(java.time.Instant.now());
    dispute = disputeRepository.save(dispute);
    return toResponse(dispute);
  }

  public AnalyticsResponse analytics() {
    List<User> allUsers = userRepository.findAll();
    List<Project> allProjects = projectRepository.findAll();
    long totalBids = bidRepository.count();

    BigDecimal totalGmv = paymentRepository.findAll().stream()
        .filter(p -> p.getStatus() == PaymentStatus.RELEASED)
        .map(com.freelancehub.payment.Payment::getAmount)
        .reduce(BigDecimal.ZERO, BigDecimal::add);

    BigDecimal escrowHeld = paymentRepository.findAll().stream()
        .filter(p -> p.getStatus() == PaymentStatus.HELD_IN_ESCROW)
        .map(com.freelancehub.payment.Payment::getAmount)
        .reduce(BigDecimal.ZERO, BigDecimal::add);

    long openProjects = allProjects.stream().filter(p -> p.getStatus() == ProjectStatus.OPEN).count();
    long completedProjects = allProjects.stream().filter(p -> p.getStatus() == ProjectStatus.COMPLETED).count();
    long openDisputes = disputeRepository.findAll().stream().filter(d -> d.getStatus() == DisputeStatus.OPEN || d.getStatus() == DisputeStatus.UNDER_REVIEW).count();
    long pendingVerifications = allUsers.stream().filter(u -> u.getVerificationStatus() == VerificationStatus.PENDING).count();

    return new AnalyticsResponse(
        allUsers.size(),
        allUsers.stream().filter(u -> u.getRole() == Role.COMPANY).count(),
        allUsers.stream().filter(u -> u.getRole() == Role.FREELANCER).count(),
        allProjects.size(), openProjects, completedProjects,
        totalBids, allProjects.isEmpty() ? 0 : (double) totalBids / allProjects.size(),
        totalGmv, escrowHeld, openDisputes, pendingVerifications
    );
  }

  private DisputeResponse toResponse(Dispute d) {
    return new DisputeResponse(d.getId(), d.getProject().getId(), d.getProject().getTitle(),
        d.getRaisedBy().getId(), d.getRaisedBy().getName(), d.getReason(), d.getStatus().name(),
        d.getResolutionNote(), d.getCreatedAt(), d.getResolvedAt());
  }
}
