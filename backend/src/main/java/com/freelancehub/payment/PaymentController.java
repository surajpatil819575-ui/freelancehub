package com.freelancehub.payment;

import jakarta.validation.Valid;
import com.freelancehub.payment.dto.CreatePaymentRequest;
import com.freelancehub.payment.dto.PaymentResponse;
import com.freelancehub.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

  private final PaymentService paymentService;
  private final CurrentUser currentUser;

  @PostMapping
  public PaymentResponse create(@Valid @RequestBody CreatePaymentRequest request) {
    return paymentService.create(currentUser.get(), request);
  }

  @PatchMapping("/{id}/release")
  public PaymentResponse release(@PathVariable Long id) {
    return paymentService.release(currentUser.get(), id);
  }

  @PatchMapping("/{id}/refund")
  public PaymentResponse refund(@PathVariable Long id) {
    return paymentService.refund(currentUser.get(), id);
  }

  @GetMapping("/project/{projectId}")
  public List<PaymentResponse> byProject(@PathVariable Long projectId) {
    return paymentService.byProject(currentUser.get(), projectId);
  }

  @GetMapping("/company/{companyId}")
  public List<PaymentResponse> byCompany(@PathVariable Long companyId) {
    return paymentService.byCompany(currentUser.get(), companyId);
  }

  @GetMapping("/freelancer/{freelancerId}")
  public List<PaymentResponse> byFreelancer(@PathVariable Long freelancerId) {
    return paymentService.byFreelancer(currentUser.get(), freelancerId);
  }
}
