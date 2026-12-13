package com.freelancehub.chat;

import com.freelancehub.project.Project;
import com.freelancehub.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "conversation")
@Getter
@Setter
@NoArgsConstructor
public class Conversation {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "participant_a_id", nullable = false)
  private User participantA;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "participant_b_id", nullable = false)
  private User participantB;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "project_id")
  private Project project;

  private Instant lastMessageAt = Instant.now();

  @Column(nullable = false, updatable = false)
  private Instant createdAt = Instant.now();
}
