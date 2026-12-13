import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-avatar',
  standalone: true,
  template: `
    <span class="avatar-root" [style.width.px]="size" [style.height.px]="size" [style.font-size.px]="size * 0.38">
      {{ initials() }}
      @if (verified) {
        <span class="verified-dot" title="Verified Account">✓</span>
      }
    </span>
  `,
  styles: [
    `
      .avatar-root {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 12px;
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-weight: 700;
        color: #ffffff;
        background: linear-gradient(135deg, #6366f1 0%, #06b6d4 100%);
        flex-shrink: 0;
        user-select: none;
      }
      .verified-dot {
        position: absolute;
        bottom: -3px;
        right: -3px;
        width: 16px;
        height: 16px;
        border-radius: 999px;
        background: var(--accent-mint);
        color: #fff;
        font-size: 10px;
        display: grid;
        place-items: center;
        border: 2px solid var(--bg-surface);
        font-weight: 800;
      }
    `,
  ],
})
export class AvatarComponent {
  @Input() name = 'FH';
  @Input() size = 40;
  @Input() verified = false;

  initials(): string {
    const parts = (this.name || 'FH').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
}
