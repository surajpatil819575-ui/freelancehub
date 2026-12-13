package com.freelancehub.chat;

import com.freelancehub.chat.dto.*;
import com.freelancehub.security.CurrentUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/conversations")
@RequiredArgsConstructor
public class ChatController {

  private final ChatService chatService;
  private final CurrentUser currentUser;

  @GetMapping
  public List<ConversationResponse> list() {
    return chatService.forUser(currentUser.get().getId());
  }

  @GetMapping("/{id}/messages")
  public List<MessageResponse> messages(@PathVariable Long id) {
    return chatService.messages(currentUser.get().getId(), id);
  }

  @PostMapping
  public ConversationResponse start(@Valid @RequestBody StartConversationRequest request) {
    return chatService.startConversation(currentUser.get(), request);
  }

  @PostMapping("/{id}/messages")
  public MessageResponse send(@PathVariable Long id, @Valid @RequestBody SendMessageRequest request) {
    return chatService.send(currentUser.get(), id, request);
  }

  @PatchMapping("/{id}/read")
  public void markRead(@PathVariable Long id) {
    chatService.markRead(id, currentUser.get().getId());
  }
}
