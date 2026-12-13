package com.freelancehub.notification;

import com.freelancehub.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "notification")
@Getter
@Setter
@NoArgsConstructor
public class Notification {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "user_id", nullable = false)
  private User user;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private NotificationType type;

  private String title;

  @Column(length = 1000)
  private String message;

  @Column(nullable = false)
  private boolean isRead = false;

  private Long relatedEntityId;

  @Column(nullable = false, updatable = false)
  private Instant createdAt = Instant.now();
}
