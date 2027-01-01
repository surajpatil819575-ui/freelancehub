import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="empty-box">
      <div class="empty-glyph font-mono">{{ glyph }}</div>
      <h3 class="empty-title">{{ title }}</h3>
      <p class="empty-desc">{{ description }}</p>
      <ng-content />
    </div>
  `,
  styles: [
    `
      .empty-box {
        padding: var(--space-10) var(--space-6);
        text-align: center;
        border: 1px dashed var(--border-strong);
        border-radius: var(--radius-xl);
        background: var(--bg-elevated);
      }
      .empty-glyph {
        display: inline-grid;
        place-items: center;
        width: 48px;
        height: 48px;
        border-radius: var(--radius-lg);
        background: var(--brand-primary-soft);
        color: var(--brand-primary-hover);
        font-weight: 700;
        font-size: 1.05rem;
        margin-bottom: var(--space-3);
      }
      .empty-title {
        font-size: 1.05rem;
        font-weight: 700;
        color: var(--text-primary);
      }
      .empty-desc {
        margin: var(--space-2) auto var(--space-4);
        max-width: 420px;
        color: var(--text-secondary);
        font-size: 0.875rem;
      }
    `,
  ],
})
export class EmptyStateComponent {
  @Input() glyph = '{}';
  @Input() title = 'Nothing here yet';
  @Input() description = '';
}
