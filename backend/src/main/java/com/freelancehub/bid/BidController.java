package com.freelancehub.bid;

import com.freelancehub.bid.dto.*;
import com.freelancehub.security.CurrentUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class BidController {

  private final BidService bidService;
  private final CurrentUser currentUser;

  @GetMapping("/api/projects/{projectId}/bids")
  public List<BidResponse> byProject(@PathVariable Long projectId) {
    return bidService.byProject(projectId);
  }

  @GetMapping("/api/projects/{projectId}/bids/scores")
  public List<BidScoreResponse> scores(@PathVariable Long projectId) {
    return bidService.scores(projectId);
  }

  @GetMapping("/api/projects/{projectId}/bids/has-bid")
  public Map<String, Boolean> hasBid(@PathVariable Long projectId, @RequestParam Long freelancerId) {
    return Map.of("hasBid", bidService.hasBid(projectId, freelancerId));
  }

  @GetMapping("/api/freelancers/{freelancerId}/bids")
  public List<BidResponse> byFreelancer(@PathVariable Long freelancerId) {
    return bidService.byFreelancer(freelancerId);
  }

  @PostMapping("/api/projects/{projectId}/bids")
  public BidResponse submit(@PathVariable Long projectId, @Valid @RequestBody SubmitBidRequest request) {
    return bidService.submit(currentUser.get(), projectId, request);
  }

  @PatchMapping("/api/bids/{id}/withdraw")
  public BidResponse withdraw(@PathVariable Long id) {
    return bidService.withdraw(currentUser.get(), id);
  }

  @PatchMapping("/api/bids/{id}/shortlist")
  public BidResponse shortlist(@PathVariable Long id) {
    return bidService.shortlist(currentUser.get(), id);
  }

  @PatchMapping("/api/bids/{id}/accept")
  public BidResponse accept(@PathVariable Long id) {
    return bidService.accept(currentUser.get(), id);
  }
}
