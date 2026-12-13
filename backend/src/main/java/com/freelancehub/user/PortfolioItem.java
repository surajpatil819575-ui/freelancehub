package com.freelancehub.user;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "portfolio_item")
@Getter
@Setter
@NoArgsConstructor
public class PortfolioItem {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "freelancer_id", nullable = false)
  private FreelancerProfile freelancerProfile;

  private String title;

  @Column(length = 2000)
  private String description;

  private String link;
}
