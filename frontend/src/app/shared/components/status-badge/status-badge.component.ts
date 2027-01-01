import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span class="status-badge" [class]="badgeClass()">
      <span class="dot"></span>
      {{ label || status }}
    </span>
  `,
  styles: [
    `
      .status-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 10px;
        border-radius: 999px;
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.02em;
        border: 1px solid transparent;
        white-space: nowrap;
      }
      .dot {
        width: 6px;
        height: 6px;
        border-radius: 999px;
        background: currentColor;
      }
      .badge-mint {
        background: var(--accent-mint-soft);
        color: var(--accent-mint);
        border-color: var(--accent-mint-border);
      }
      .badge-cyan {
        background: var(--accent-cyan-soft);
        color: var(--accent-cyan);
        border-color: var(--accent-cyan-border);
      }
      .badge-indigo {
        background: var(--brand-primary-soft);
        color: var(--brand-primary-hover);
        border-color: var(--brand-primary-border);
      }
      .badge-amber {
        background: var(--accent-amber-soft);
        color: var(--accent-amber);
        border-color: var(--accent-amber-border);
      }
      .badge-rose {
        background: var(--accent-rose-soft);
        color: var(--accent-rose);
        border-color: var(--accent-rose-border);
      }
      .badge-neutral {
        background: var(--bg-surface-hover);
        color: var(--text-secondary);
        border-color: var(--border-subtle);
      }
    `,
  ],
})
export class StatusBadgeComponent {
  @Input() status = '';
  @Input() label?: string;

  badgeClass(): string {
    const s = (this.status || '').toUpperCase();
    if (
      ['OPEN', 'AVAILABLE', 'VERIFIED', 'APPROVED', 'RELEASED', 'ACCEPTED', 'RESOLVED', 'COMPLETED'].includes(s)
    ) {
      return 'badge-mint';
    }
    if (['IN_PROGRESS', 'HELD_IN_ESCROW', 'SHORTLISTED', 'UNDER_REVIEW', 'AWARDED'].includes(s)) {
      return 'badge-cyan';
    }
    if (['SUBMITTED', 'IN_REVIEW', 'PENDING', 'BUSY'].includes(s)) {
      return 'badge-amber';
    }
    if (['DISPUTED', 'REJECTED', 'CANCELLED', 'FAILED', 'SUSPENDED', 'UNAVAILABLE'].includes(s)) {
      return 'badge-rose';
    }
    if (['COMPANY', 'FREELANCER', 'ADMIN'].includes(s)) {
      return 'badge-indigo';
    }
    return 'badge-neutral';
  }
}
