package com.freelancehub.project;

import com.freelancehub.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "project")
@Getter
@Setter
@NoArgsConstructor
public class Project {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "company_id", nullable = false)
  private User company;

  @Column(nullable = false)
  private String title;

  @Column(length = 4000)
  private String description;

  private String category;

  @ElementCollection
  @CollectionTable(name = "project_technologies", joinColumns = @JoinColumn(name = "project_id"))
  @Column(name = "technology")
  private List<String> technologies = new ArrayList<>();

  private BigDecimal budgetMin;
  private BigDecimal budgetMax;

  private Instant deadline;
  private Instant biddingDeadline;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private ProjectStatus status = ProjectStatus.OPEN;

  @ElementCollection
  @CollectionTable(name = "project_requirements", joinColumns = @JoinColumn(name = "project_id"))
  private List<RequirementItem> requirements = new ArrayList<>();

  @ElementCollection
  @CollectionTable(name = "project_documents", joinColumns = @JoinColumn(name = "project_id"))
  private List<ProjectDocument> documents = new ArrayList<>();

  @Column(nullable = false, updatable = false)
  private Instant createdAt = Instant.now();
}
