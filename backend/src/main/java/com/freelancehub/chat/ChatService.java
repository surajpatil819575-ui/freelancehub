package com.freelancehub.chat;

import com.freelancehub.chat.dto.*;
import com.freelancehub.common.ApiException;
import com.freelancehub.notification.NotificationService;
import com.freelancehub.notification.NotificationType;
import com.freelancehub.project.Project;
import com.freelancehub.project.ProjectRepository;
import com.freelancehub.user.User;
import com.freelancehub.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatService {

  private final ConversationRepository conversationRepository;
  private final MessageRepository messageRepository;
  private final UserRepository userRepository;
  private final ProjectRepository projectRepository;
  private final NotificationService notificationService;

  @Transactional
  public ConversationResponse startConversation(User requester, StartConversationRequest req) {
    if (requester.getId().equals(req.otherUserId())) {
      throw ApiException.badRequest("You cannot start a conversation with yourself");
    }
    User other = userRepository.findById(req.otherUserId()).orElseThrow(() -> ApiException.notFound("User not found"));

    Conversation conversation = conversationRepository.findBetween(requester.getId(), other.getId())
        .orElseGet(() -> {
          Conversation c = new Conversation();
          c.setParticipantA(requester);
          c.setParticipantB(other);
          if (req.projectId() != null) {
            Project project = projectRepository.findById(req.projectId()).orElse(null);
            c.setProject(project);
          }
          return conversationRepository.save(c);
        });

    return toResponse(conversation, requester.getId());
  }

  @Transactional(readOnly = true)
  public List<ConversationResponse> forUser(Long userId) {
    return conversationRepository.findForUser(userId).stream().map(c -> toResponse(c, userId)).toList();
  }

  @Transactional(readOnly = true)
  public List<MessageResponse> messages(Long userId, Long conversationId) {
    requireParticipant(conversationId, userId);
    return messageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId).stream().map(this::toResponse).toList();
  }

  @Transactional
  public MessageResponse send(User sender, Long conversationId, SendMessageRequest req) {
    Conversation conversation = requireParticipant(conversationId, sender.getId());
    Message message = new Message();
    message.setConversation(conversation);
    message.setSender(sender);
    message.setContent(req.content());
    message = messageRepository.save(message);

    conversation.setLastMessageAt(Instant.now());
    conversationRepository.save(conversation);

    User recipient = conversation.getParticipantA().getId().equals(sender.getId())
        ? conversation.getParticipantB() : conversation.getParticipantA();
    notificationService.notify(recipient, NotificationType.NEW_MESSAGE, "New message",
        sender.getName() + ": " + truncate(req.content()), conversationId);

    return toResponse(message);
  }

  @Transactional
  public void markRead(Long conversationId, Long readerId) {
    requireParticipant(conversationId, readerId);
    messageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId).stream()
        .filter(m -> !m.getSender().getId().equals(readerId) && !m.isRead())
        .forEach(m -> {
          m.setRead(true);
          messageRepository.save(m);
        });
  }

  private Conversation requireParticipant(Long conversationId, Long userId) {
    Conversation c = conversationRepository.findById(conversationId)
        .orElseThrow(() -> ApiException.notFound("Conversation not found"));
    if (!c.getParticipantA().getId().equals(userId) && !c.getParticipantB().getId().equals(userId)) {
      throw ApiException.forbidden("This is not your conversation");
    }
    return c;
  }

  private String truncate(String s) {
    return s.length() > 60 ? s.substring(0, 60) + "…" : s;
  }

  private ConversationResponse toResponse(Conversation c, Long viewerId) {
    User other = c.getParticipantA().getId().equals(viewerId) ? c.getParticipantB() : c.getParticipantA();
    List<Message> msgs = messageRepository.findByConversationIdOrderByCreatedAtAsc(c.getId());
    String preview = msgs.isEmpty() ? null : msgs.get(msgs.size() - 1).getContent();
    int unread = messageRepository.countByConversationIdAndSenderIdNotAndIsReadFalse(c.getId(), viewerId);

    return new ConversationResponse(
        c.getId(), other.getId(), other.getName(), c.getProject() != null ? c.getProject().getId() : null,
        preview, c.getLastMessageAt(), unread
    );
  }

  private MessageResponse toResponse(Message m) {
    return new MessageResponse(m.getId(), m.getConversation().getId(), m.getSender().getId(), m.getSender().getName(),
        m.getContent(), m.isRead(), m.getCreatedAt());
  }
}
