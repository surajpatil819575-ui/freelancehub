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
        padding: 44px 24px;
        text-align: center;
        border: 1px dashed var(--border-strong);
        border-radius: 16px;
        background: var(--bg-elevated);
      }
      .empty-glyph {
        display: inline-grid;
        place-items: center;
        width: 48px;
        height: 48px;
        border-radius: 14px;
        background: var(--brand-primary-soft);
        color: var(--brand-primary-hover);
        font-weight: 700;
        font-size: 1.1rem;
        margin-bottom: 12px;
      }
      .empty-title {
        font-size: 1.05rem;
        font-weight: 700;
      }
      .empty-desc {
        margin: 6px auto 16px;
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
