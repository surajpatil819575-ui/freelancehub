package com.freelancehub.chat;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {

  @Query("select c from Conversation c where c.participantA.id = :userId or c.participantB.id = :userId order by c.lastMessageAt desc")
  List<Conversation> findForUser(Long userId);

  @Query("select c from Conversation c where "
      + "(c.participantA.id = :userA and c.participantB.id = :userB) or "
      + "(c.participantA.id = :userB and c.participantB.id = :userA)")
  Optional<Conversation> findBetween(Long userA, Long userB);
}
