package com.freelancehub.user;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "freelancer_profile")
@Getter
@Setter
@NoArgsConstructor
public class FreelancerProfile {

  @Id
  private Long id; // shares PK with User

  @OneToOne(fetch = FetchType.LAZY)
  @MapsId
  @JoinColumn(name = "id")
  private User user;

  private String title;

  @Column(length = 2000)
  private String bio;

  @ElementCollection
  @CollectionTable(name = "freelancer_skills", joinColumns = @JoinColumn(name = "freelancer_id"))
  @Column(name = "skill")
  private List<String> skills = new ArrayList<>();

  private BigDecimal hourlyRate;

  @Enumerated(EnumType.STRING)
  private Availability availability = Availability.AVAILABLE;

  private double ratingAvg = 0.0;
  private int ratingCount = 0;

  /** Simple stand-in for "experience" used in bid scoring — completed project count. */
  private int completedProjects = 0;

  private String resumeFileName;

  @OneToMany(mappedBy = "freelancerProfile", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<PortfolioItem> portfolio = new ArrayList<>();
}
