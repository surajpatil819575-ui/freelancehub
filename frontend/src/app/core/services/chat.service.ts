import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ConversationResponse,
  MessageResponse,
  StartConversationRequest,
} from '../models/comms.model';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/conversations`;

  list(): Observable<ConversationResponse[]> {
    return this.http.get<ConversationResponse[]>(this.baseUrl);
  }

  messages(conversationId: number): Observable<MessageResponse[]> {
    return this.http.get<MessageResponse[]>(`${this.baseUrl}/${conversationId}/messages`);
  }

  start(req: StartConversationRequest): Observable<ConversationResponse> {
    return this.http.post<ConversationResponse>(this.baseUrl, req);
  }

  send(conversationId: number, content: string): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${this.baseUrl}/${conversationId}/messages`, { content });
  }

  markRead(conversationId: number): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/${conversationId}/read`, {});
  }
}
