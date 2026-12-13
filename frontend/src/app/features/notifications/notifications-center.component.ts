import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';
import { ToastService } from '../../core/services/toast.service';
import { NotificationResponse } from '../../core/models/comms.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';

@Component({
  selector: 'app-notifications-center',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent, EmptyStateComponent, TimeAgoPipe],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Notifications Center</h1>
          <p class="page-subtitle">Real-time activity across bids, milestones, escrow releases, and verifications.</p>
        </div>
        @if (items().length > 0) {
          <button class="btn btn-secondary" (click)="markAll()">Mark All Read</button>
        }
      </div>

      @if (loading()) {
        <div class="skeleton" style="height: 200px;"></div>
      } @else if (items().length === 0) {
        <app-empty-state glyph="0" title="All caught up" description="You have no notifications right now." />
      } @else {
        <div class="stack-col">
          @for (n of items(); track n.id) {
            <div class="bento-card notif-row" [class.unread]="!n.isRead">
              <div>
                <div class="flex-center flex-wrap">
                  <app-status-badge [status]="n.type" />
                  <span class="fw-700">{{ n.title }}</span>
                  <span class="font-mono text-xs text-muted">{{ n.createdAt | timeAgo }}</span>
                </div>
                <p class="text-secondary text-sm mt-2">{{ n.message }}</p>
              </div>
              <div class="flex-center">
                @if (n.relatedEntityId && n.type !== 'NEW_MESSAGE') {
                  <a [routerLink]="['/projects', n.relatedEntityId]" class="btn btn-secondary btn-sm">Open</a>
                } @else if (n.type === 'NEW_MESSAGE') {
                  <a routerLink="/messages" class="btn btn-secondary btn-sm">Reply</a>
                }
                @if (!n.isRead) {
                  <button class="btn btn-ghost btn-sm" (click)="markRead(n.id)">Mark Read</button>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .stack-col { display: flex; flex-direction: column; gap: 10px; }
      .notif-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
      .notif-row.unread { border-left: 4px solid var(--accent-cyan); }
    `,
  ],
})
export class NotificationsCenterComponent implements OnInit {
  private readonly notificationService = inject(NotificationService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly items = signal<NotificationResponse[]>([]);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.notificationService.list().subscribe({
      next: (l) => {
        this.items.set(l);
        this.loading.set(false);
        this.notificationService.refreshUnreadCount();
      },
      error: () => this.loading.set(false),
    });
  }

  markRead(id: number): void {
    this.notificationService.markRead(id).subscribe(() => {
      this.items.update((list) => list.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    });
  }

  markAll(): void {
    this.notificationService.markAllRead().subscribe(() => {
      this.items.update((list) => list.map((n) => ({ ...n, isRead: true })));
      this.toast.success('All notifications marked as read');
    });
  }
}
