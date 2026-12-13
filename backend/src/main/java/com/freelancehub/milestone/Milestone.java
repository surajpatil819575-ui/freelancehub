package com.freelancehub.milestone;

import com.freelancehub.project.Project;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "milestone")
@Getter
@Setter
@NoArgsConstructor
public class Milestone {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "project_id", nullable = false)
  private Project project;

  private String title;

  @Column(length = 2000)
  private String description;

  private BigDecimal amount;
  private Instant dueDate;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private MilestoneStatus status = MilestoneStatus.PENDING;

  private int orderIndex;

  @Column(length = 2000)
  private String submissionNote;

  @Column(nullable = false, updatable = false)
  private Instant createdAt = Instant.now();
}
