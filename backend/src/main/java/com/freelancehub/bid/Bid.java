package com.freelancehub.bid;

import com.freelancehub.project.Project;
import com.freelancehub.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "bid")
@Getter
@Setter
@NoArgsConstructor
public class Bid {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "project_id", nullable = false)
  private Project project;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "freelancer_id", nullable = false)
  private User freelancer;

  @Column(nullable = false)
  private BigDecimal price;

  @Column(nullable = false)
  private int deliveryDays;

  @Column(length = 3000)
  private String proposal;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private BidStatus status = BidStatus.SUBMITTED;

  @Column(nullable = false, updatable = false)
  private Instant createdAt = Instant.now();
}
