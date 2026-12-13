package com.freelancehub.notification;

import com.freelancehub.notification.dto.NotificationResponse;
import com.freelancehub.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

  private final NotificationService notificationService;
  private final CurrentUser currentUser;

  @GetMapping
  public List<NotificationResponse> list() {
    return notificationService.forUser(currentUser.get().getId());
  }

  @GetMapping("/unread-count")
  public Map<String, Integer> unreadCount() {
    return notificationService.unreadCount(currentUser.get().getId());
  }

  @PatchMapping("/{id}/read")
  public void markRead(@PathVariable Long id) {
    notificationService.markRead(currentUser.get().getId(), id);
  }

  @PatchMapping("/read-all")
  public void markAllRead() {
    notificationService.markAllRead(currentUser.get().getId());
  }
}
