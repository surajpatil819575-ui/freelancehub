export interface ConversationResponse {
  id: number;
  otherUserId: number;
  otherUserName: string;
  projectId?: number | null;
  lastMessagePreview?: string | null;
  lastMessageAt?: string | null;
  unreadCount: number;
}

export interface MessageResponse {
  id: number;
  conversationId: number;
  senderId: number;
  senderName: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export interface StartConversationRequest {
  otherUserId: number;
  projectId?: number | null;
}

export interface SendMessageRequest {
  content: string;
}

export type NotificationType =
  | 'BID_RECEIVED'
  | 'BID_ACCEPTED'
  | 'BID_REJECTED'
  | 'NEW_MESSAGE'
  | 'MILESTONE_UPDATE'
  | 'PAYMENT_RELEASED'
  | 'VERIFICATION_UPDATE'
  | 'PROJECT_DEADLINE'
  | 'DISPUTE'
  | 'SYSTEM';

export interface NotificationResponse {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  relatedEntityId?: number | null;
  createdAt: string;
}
