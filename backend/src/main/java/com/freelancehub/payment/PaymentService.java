package com.freelancehub.payment;

import com.freelancehub.user.Role;
import com.freelancehub.project.ProjectAccess;
import com.freelancehub.common.ApiException;
import com.freelancehub.milestone.Milestone;
import com.freelancehub.milestone.MilestoneRepository;
import com.freelancehub.milestone.MilestoneStatus;
import com.freelancehub.notification.NotificationService;
import com.freelancehub.notification.NotificationType;
import com.freelancehub.payment.dto.CreatePaymentRequest;
import com.freelancehub.payment.dto.PaymentResponse;
import com.freelancehub.project.Project;
import com.freelancehub.project.ProjectRepository;
import com.freelancehub.user.User;
import com.freelancehub.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentService {

  private final PaymentRepository paymentRepository;
  private final ProjectAccess projectAccess;
  private final ProjectRepository projectRepository;
  private final MilestoneRepository milestoneRepository;
  private final UserRepository userRepository;
  private final NotificationService notificationService;

  @Transactional
  public PaymentResponse create(User company, CreatePaymentRequest req) {
    Project project = projectRepository.findById(req.projectId()).orElseThrow(() -> ApiException.notFound("Project not found"));
    projectAccess.requireOwnerOrAdmin(project, company);
    User freelancer = userRepository.findById(req.freelancerId()).orElseThrow(() -> ApiException.notFound("Freelancer not found"));
    Milestone milestone = req.milestoneId() != null
        ? milestoneRepository.findById(req.milestoneId()).orElseThrow(() -> ApiException.notFound("Milestone not found"))
        : null;

    if (!projectAccess.isAcceptedFreelancer(project, freelancer)) {
      throw ApiException.badRequest("This freelancer is not hired on the project");
    }
    if (milestone != null && !milestone.getProject().getId().equals(project.getId())) {
      throw ApiException.badRequest("Milestone does not belong to this project");
    }
    if (milestone != null && paymentRepository.existsByMilestoneIdAndStatusNot(milestone.getId(), PaymentStatus.REFUNDED)) {
      throw ApiException.badRequest("This milestone is already funded");
    }
    Payment payment = new Payment();
    payment.setProject(project);
    payment.setMilestone(milestone);
    payment.setCompany(project.getCompany());
    payment.setFreelancer(freelancer);
    payment.setAmount(req.amount());
    payment.setStatus(PaymentStatus.HELD_IN_ESCROW);
    payment = paymentRepository.save(payment);

    return toResponse(payment);
  }

  @Transactional
  public PaymentResponse release(User requester, Long id) {
    Payment payment = getEntity(id);
    projectAccess.requireOwnerOrAdmin(payment.getProject(), requester);
    if (payment.getStatus() != PaymentStatus.HELD_IN_ESCROW) {
      throw ApiException.badRequest("Only escrowed payments can be released");
    }
    if (payment.getMilestone() != null && payment.getMilestone().getStatus() != MilestoneStatus.APPROVED) {
      throw ApiException.badRequest("Approve the milestone before releasing payment");
    }
    payment.setStatus(PaymentStatus.RELEASED);
    payment.setReleasedAt(Instant.now());
    payment = paymentRepository.save(payment);

    notificationService.notify(payment.getFreelancer(), NotificationType.PAYMENT_RELEASED,
        "Payment released", "$" + payment.getAmount() + " was released to you", payment.getProject().getId());

    return toResponse(payment);
  }

  @Transactional
  public PaymentResponse refund(User requester, Long id) {
    Payment payment = getEntity(id);
    projectAccess.requireOwnerOrAdmin(payment.getProject(), requester);
    if (payment.getStatus() != PaymentStatus.HELD_IN_ESCROW) {
      throw ApiException.badRequest("Only escrowed payments can be refunded");
    }
    payment.setStatus(PaymentStatus.REFUNDED);
    return toResponse(paymentRepository.save(payment));
  }

  @Transactional(readOnly = true)
  public List<PaymentResponse> byProject(User requester, Long projectId) {
    Project project = projectRepository.findById(projectId).orElseThrow(() -> ApiException.notFound("Project not found"));
    projectAccess.requireParticipantOrAdmin(project, requester);
    return paymentRepository.findByProjectId(projectId).stream().map(this::toResponse).toList();
  }

  @Transactional(readOnly = true)
  public List<PaymentResponse> byCompany(User requester, Long companyId) {
    requireSelfOrAdmin(requester, companyId);
    return paymentRepository.findByCompanyId(companyId).stream().map(this::toResponse).toList();
  }

  @Transactional(readOnly = true)
  public List<PaymentResponse> byFreelancer(User requester, Long freelancerId) {
    requireSelfOrAdmin(requester, freelancerId);
    return paymentRepository.findByFreelancerId(freelancerId).stream().map(this::toResponse).toList();
  }

  private void requireSelfOrAdmin(User requester, Long userId) {
    if (!requester.getId().equals(userId) && requester.getRole() != Role.ADMIN) {
      throw ApiException.forbidden("You can only view your own payments");
    }
  }

  private Payment getEntity(Long id) {
    return paymentRepository.findById(id).orElseThrow(() -> ApiException.notFound("Payment not found"));
  }

  private PaymentResponse toResponse(Payment p) {
    return new PaymentResponse(
        p.getId(), p.getProject().getId(), p.getMilestone() != null ? p.getMilestone().getId() : null,
        p.getMilestone() != null ? p.getMilestone().getStatus().name() : null,
        p.getCompany().getId(), p.getFreelancer().getId(), p.getAmount(), p.getStatus().name(),
        p.getCreatedAt(), p.getReleasedAt()
    );
  }
}
