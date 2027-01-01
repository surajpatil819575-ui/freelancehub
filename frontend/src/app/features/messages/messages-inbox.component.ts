import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ChatService } from '../../core/services/chat.service';
import { ConversationResponse, MessageResponse } from '../../core/models/comms.model';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';

@Component({
  selector: 'app-messages-inbox',
  standalone: true,
  imports: [FormsModule, AvatarComponent, EmptyStateComponent, TimeAgoPipe],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Messages Inbox</h1>
          <p class="page-subtitle">Direct encrypted threads between organizations and developers.</p>
        </div>
        <button class="btn btn-secondary btn-sm" (click)="newConvOpen.set(true)">+ New Conversation</button>
      </div>

      <div class="chat-shell bento-card">
        <!-- Left Conversations List -->
        <aside class="chat-sidebar">
          <div class="sidebar-head font-mono text-xs text-muted">CONVERSATIONS ({{ conversations().length }})</div>
          @if (loadingConversations()) {
            <div class="p-4 stack-col">
              <div class="skeleton" style="height: 52px;"></div>
              <div class="skeleton" style="height: 52px;"></div>
              <div class="skeleton" style="height: 52px;"></div>
            </div>
          } @else if (conversations().length === 0) {
            <div class="p-4 text-sm text-secondary">No threads yet.</div>
          } @else {
            @for (c of conversations(); track c.id) {
              <button
                class="conv-item"
                [class.active]="selectedConv()?.id === c.id"
                (click)="selectConversation(c)"
              >
                <app-avatar [name]="c.otherUserName" [size]="38" />
                <div class="conv-meta">
                  <div class="flex-between">
                    <span class="fw-700 text-sm">{{ c.otherUserName }}</span>
                    @if (c.unreadCount > 0) {
                      <span class="tech-pill pill-cyan">{{ c.unreadCount }}</span>
                    }
                  </div>
                  <div class="conv-preview text-xs text-secondary">{{ c.lastMessagePreview || 'No messages yet' }}</div>
                </div>
              </button>
            }
          }
        </aside>

        <!-- Right Thread -->
        <section class="chat-thread">
          @if (!selectedConv()) {
            <div class="thread-empty">
              <app-empty-state glyph="msg" title="Select a conversation" description="Choose a thread from the left or start a new one by user ID." />
            </div>
          } @else {
            <div class="thread-head">
              <div class="flex-center">
                <app-avatar [name]="selectedConv()!.otherUserName" [size]="36" />
                <div>
                  <div class="fw-700">{{ selectedConv()!.otherUserName }}</div>
                  @if (selectedConv()!.projectId) {
                    <div class="text-xs font-mono text-cyan">Project #{{ selectedConv()!.projectId }}</div>
                  }
                </div>
              </div>
              <button class="btn btn-ghost btn-sm" (click)="loadMessages(selectedConv()!.id)">Refresh</button>
            </div>

            <div class="thread-body">
              @if (loadingMessages()) {
                <div class="stack-col">
                  <div class="skeleton" style="height: 44px; width: 65%;"></div>
                  <div class="skeleton" style="height: 44px; width: 55%; align-self: flex-end;"></div>
                </div>
              } @else if (messages().length === 0) {
                <p class="text-secondary text-sm text-center mt-6">Say hello to start collaborating!</p>
              }
              @for (m of messages(); track m.id) {
                <div class="msg-bubble-wrap" [class.mine]="m.senderId === auth.currentUser()?.id">
                  <div class="msg-bubble">
                    <div class="msg-text">{{ m.content }}</div>
                    <div class="msg-meta font-mono">{{ m.senderName }} · {{ m.createdAt | timeAgo }}</div>
                  </div>
                </div>
              }
            </div>

            <form (ngSubmit)="send()" class="thread-compose">
              <input
                class="input"
                [(ngModel)]="draft"
                name="draft"
                placeholder="Write a message..."
                autocomplete="off"
              />
              <button class="btn btn-primary" type="submit" [disabled]="!draft.trim()">Send</button>
            </form>
          }
        </section>
      </div>
    </div>

    @if (newConvOpen()) {
      <div class="modal-backdrop" (click)="newConvOpen.set(false)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <h3 class="mb-2">Start New Conversation</h3>
          <div class="form-field mt-3">
            <label class="form-label">Recipient User ID</label>
            <input class="input font-mono" type="number" [(ngModel)]="otherUserId" placeholder="e.g. 2" />
          </div>
          <div class="form-field mt-3">
            <label class="form-label">Project ID (Optional)</label>
            <input class="input font-mono" type="number" [(ngModel)]="convProjectId" placeholder="e.g. 1" />
          </div>
          <div class="flex-between mt-4">
            <button class="btn btn-ghost" (click)="newConvOpen.set(false)">Cancel</button>
            <button class="btn btn-primary" (click)="startConv()" [disabled]="!otherUserId">Start Thread</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .chat-shell {
        display: grid;
        grid-template-columns: 320px 1fr;
        padding: 0;
        overflow: hidden;
        min-height: 540px;
      }
      @media (max-width: 820px) {
        .chat-shell { grid-template-columns: 1fr; }
        .chat-sidebar { border-right: none; border-bottom: 1px solid var(--border-subtle); max-height: 240px; }
        .chat-thread { height: 460px; }
      }
      .chat-sidebar {
        border-right: 1px solid var(--border-subtle);
        background: var(--bg-elevated);
        overflow-y: auto;
        max-height: 620px;
      }
      .sidebar-head {
        padding: 14px 16px;
        border-bottom: 1px solid var(--border-subtle);
      }
      .conv-item {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 14px;
        border: none;
        border-bottom: 1px solid var(--border-subtle);
        background: transparent;
        color: var(--text-primary);
        text-align: left;
      }
      .conv-item:hover { background: var(--bg-surface-hover); }
      .conv-item.active { background: var(--brand-primary-soft); }
      .conv-meta { flex: 1; min-width: 0; }
      .conv-preview { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .chat-thread { display: flex; flex-direction: column; height: 580px; }
      .thread-empty { padding: 48px 24px; margin: auto; width: 100%; max-width: 420px; }
      .thread-head {
        padding: 14px 18px;
        border-bottom: 1px solid var(--border-subtle);
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .thread-body {
        flex: 1;
        padding: 18px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .msg-bubble-wrap { display: flex; justify-content: flex-start; }
      .msg-bubble-wrap.mine { justify-content: flex-end; }
      .msg-bubble {
        max-width: 72%;
        padding: 10px 14px;
        border-radius: 14px;
        background: var(--bg-elevated);
        border: 1px solid var(--border-subtle);
      }
      .msg-bubble-wrap.mine .msg-bubble {
        background: var(--brand-primary);
        color: #fff;
        border-color: transparent;
      }
      .msg-meta { font-size: 0.68rem; opacity: 0.72; margin-top: 4px; }
      .thread-compose {
        padding: 12px 16px;
        border-top: 1px solid var(--border-subtle);
        display: flex;
        gap: 10px;
      }
    `,
  ],
})
export class MessagesInboxComponent implements OnInit, OnDestroy {
  private readonly chatService = inject(ChatService);
  private readonly route = inject(ActivatedRoute);
  readonly auth = inject(AuthService);

  readonly conversations = signal<ConversationResponse[]>([]);
  readonly selectedConv = signal<ConversationResponse | null>(null);
  readonly messages = signal<MessageResponse[]>([]);
  readonly loadingConversations = signal(true);
  readonly loadingMessages = signal(false);
  readonly newConvOpen = signal(false);

  draft = '';
  otherUserId: number | null = null;
  convProjectId: number | null = null;
  private pollHandle: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.loadConversations();
    this.pollHandle = setInterval(() => {
      const sel = this.selectedConv();
      if (sel) this.loadMessages(sel.id, false);
    }, 5000);
  }

  ngOnDestroy(): void {
    if (this.pollHandle) clearInterval(this.pollHandle);
  }

  loadConversations(): void {
    const convParam = Number(this.route.snapshot.queryParamMap.get('conv'));
    this.loadingConversations.set(true);
    this.chatService.list().subscribe({
      next: (list) => {
        this.conversations.set(list);
        this.loadingConversations.set(false);
        const match = convParam ? list.find((c) => c.id === convParam) : list[0];
        if (match) this.selectConversation(match);
      },
      error: () => this.loadingConversations.set(false),
    });
  }

  selectConversation(c: ConversationResponse): void {
    this.selectedConv.set(c);
    this.loadingMessages.set(true);
    this.loadMessages(c.id, true);
  }

  loadMessages(convId: number, markRead = true): void {
    this.chatService.messages(convId).subscribe({
      next: (msgs) => {
        this.messages.set(msgs);
        this.loadingMessages.set(false);
        if (markRead) {
          this.chatService.markRead(convId).subscribe({ error: () => {} });
          this.conversations.update((list) => list.map((c) => (c.id === convId ? { ...c, unreadCount: 0 } : c)));
        }
      },
      error: () => this.loadingMessages.set(false),
    });
  }

  send(): void {
    const sel = this.selectedConv();
    if (!sel || !this.draft.trim()) return;
    const content = this.draft.trim();
    this.draft = '';
    this.chatService.send(sel.id, content).subscribe((msg) => {
      this.messages.update((arr) => [...arr, msg]);
      this.conversations.update((list) =>
        list.map((c) => (c.id === sel.id ? { ...c, lastMessagePreview: content } : c))
      );
    });
  }

  startConv(): void {
    if (!this.otherUserId) return;
    this.chatService.start({ otherUserId: this.otherUserId, projectId: this.convProjectId }).subscribe((conv) => {
      this.newConvOpen.set(false);
      this.otherUserId = null;
      this.convProjectId = null;
      this.loadConversations();
      this.selectConversation(conv);
    });
  }
}
