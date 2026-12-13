package com.freelancehub.notification;

import com.freelancehub.common.ApiException;
import com.freelancehub.notification.dto.NotificationResponse;
import com.freelancehub.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class NotificationService {

  private final NotificationRepository notificationRepository;

  @Transactional
  public void notify(User user, NotificationType type, String title, String message, Long relatedEntityId) {
    Notification n = new Notification();
    n.setUser(user);
    n.setType(type);
    n.setTitle(title);
    n.setMessage(message);
    n.setRelatedEntityId(relatedEntityId);
    notificationRepository.save(n);
  }

  public List<NotificationResponse> forUser(Long userId) {
    return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream().map(this::toResponse).toList();
  }

  public Map<String, Integer> unreadCount(Long userId) {
    return Map.of("count", notificationRepository.countByUserIdAndIsReadFalse(userId));
  }

  @Transactional
  public void markRead(Long userId, Long id) {
    Notification n = notificationRepository.findById(id).orElseThrow(() -> ApiException.notFound("Notification not found"));
    if (!n.getUser().getId().equals(userId)) {
      throw ApiException.forbidden("This is not your notification");
    }
    n.setRead(true);
    notificationRepository.save(n);
  }

  @Transactional
  public void markAllRead(Long userId) {
    notificationRepository.findByUserIdAndIsReadFalse(userId).forEach(n -> {
      n.setRead(true);
      notificationRepository.save(n);
    });
  }

  private NotificationResponse toResponse(Notification n) {
    return new NotificationResponse(n.getId(), n.getType().name(), n.getTitle(), n.getMessage(), n.isRead(), n.getRelatedEntityId(), n.getCreatedAt());
  }
}
