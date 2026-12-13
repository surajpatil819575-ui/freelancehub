package com.freelancehub.admin;

import com.freelancehub.project.Project;
import com.freelancehub.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "dispute")
@Getter
@Setter
@NoArgsConstructor
public class Dispute {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "project_id", nullable = false)
  private Project project;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "raised_by_id", nullable = false)
  private User raisedBy;

  @Column(length = 3000)
  private String reason;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private DisputeStatus status = DisputeStatus.OPEN;

  @Column(length = 2000)
  private String resolutionNote;

  @Column(nullable = false, updatable = false)
  private Instant createdAt = Instant.now();

  private Instant resolvedAt;
}
