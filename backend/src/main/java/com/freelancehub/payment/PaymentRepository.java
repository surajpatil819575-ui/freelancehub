package com.freelancehub.payment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
  List<Payment> findByProjectId(Long projectId);
  List<Payment> findByCompanyId(Long companyId);
  List<Payment> findByFreelancerId(Long freelancerId);
  boolean existsByMilestoneIdAndStatusNot(Long milestoneId, PaymentStatus status);
}
