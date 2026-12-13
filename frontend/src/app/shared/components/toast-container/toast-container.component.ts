import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (t of toastService.toasts(); track t.id) {
        <div class="toast-item" [class]="'toast-' + t.kind">
          <div class="toast-body">
            <div class="toast-title">{{ t.title }}</div>
            @if (t.message) {
              <div class="toast-msg">{{ t.message }}</div>
            }
          </div>
          <button class="toast-close" (click)="toastService.dismiss(t.id)" aria-label="Dismiss">×</button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .toast-stack {
        position: fixed;
        bottom: 22px;
        right: 22px;
        z-index: 120;
        display: flex;
        flex-direction: column;
        gap: 10px;
        max-width: 380px;
        width: calc(100vw - 32px);
      }
      .toast-item {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        padding: 13px 15px;
        border-radius: 13px;
        background: var(--bg-surface);
        border: 1px solid var(--border-strong);
        box-shadow: var(--shadow-md);
        animation: slideUp 0.18s ease-out;
      }
      .toast-success { border-left: 4px solid var(--accent-mint); }
      .toast-error { border-left: 4px solid var(--accent-rose); }
      .toast-warning { border-left: 4px solid var(--accent-amber); }
      .toast-info { border-left: 4px solid var(--accent-cyan); }
      .toast-title {
        font-weight: 700;
        font-size: 0.875rem;
        color: var(--text-primary);
      }
      .toast-msg {
        margin-top: 2px;
        font-size: 0.8125rem;
        color: var(--text-secondary);
      }
      .toast-close {
        background: transparent;
        border: none;
        color: var(--text-muted);
        font-size: 1.15rem;
        line-height: 1;
        padding: 0 4px;
      }
      @keyframes slideUp {
        from { transform: translateY(12px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
    `,
  ],
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
