import { Component, HostListener, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';
import { ProjectService } from '../../../core/services/project.service';
import { FreelancerService } from '../../../core/services/freelancer.service';
import { ProjectResponse } from '../../../core/models/project.model';
import { FreelancerSummaryResponse } from '../../../core/models/auth.model';

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  action: () => void;
}

@Component({
  selector: 'app-command-palette',
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (open()) {
      <div class="cmd-backdrop" (click)="close()">
        <div class="cmd-dialog glass-panel" (click)="$event.stopPropagation()">
          <div class="cmd-input-row">
            <span class="cmd-prompt font-mono">&gt;_</span>
            <input
              type="text"
              class="cmd-input"
              placeholder="Jump to page, search projects, talent, or toggle theme..."
              [(ngModel)]="query"
              (ngModelChange)="onQuery($event)"
              autofocus
            />
            <kbd class="cmd-kbd">ESC</kbd>
          </div>
          <div class="cmd-results">
            @if (filteredItems().length === 0) {
              <div class="cmd-empty">No matching commands or records.</div>
            }
            @for (item of filteredItems(); track item.id) {
              <button class="cmd-row" (click)="run(item)">
                <span class="cmd-group font-mono">{{ item.group }}</span>
                <span class="cmd-label">{{ item.label }}</span>
                <span class="cmd-hint font-mono">{{ item.hint }}</span>
              </button>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .cmd-backdrop {
        position: fixed;
        inset: 0;
        z-index: 100;
        background: rgba(5, 7, 12, 0.7);
        backdrop-filter: blur(8px);
        display: flex;
        justify-content: center;
        align-items: flex-start;
        padding: 10vh 16px 20px;
      }
      .cmd-dialog {
        width: 100%;
        max-width: 620px;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: var(--shadow-md), var(--shadow-glow);
      }
      .cmd-input-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px 16px;
        border-bottom: 1px solid var(--border-subtle);
      }
      .cmd-prompt {
        color: var(--accent-cyan);
        font-weight: 700;
      }
      .cmd-input {
        flex: 1;
        background: transparent;
        border: none;
        outline: none;
        color: var(--text-primary);
        font-size: 0.95rem;
      }
      .cmd-kbd {
        padding: 2px 7px;
        border-radius: 6px;
        border: 1px solid var(--border-strong);
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.7rem;
        color: var(--text-muted);
      }
      .cmd-results {
        max-height: 360px;
        overflow-y: auto;
        padding: 8px;
      }
      .cmd-row {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 10px;
        border: none;
        background: transparent;
        color: var(--text-primary);
        text-align: left;
      }
      .cmd-row:hover {
        background: var(--brand-primary-soft);
      }
      .cmd-group {
        font-size: 0.7rem;
        padding: 2px 7px;
        border-radius: 6px;
        background: var(--bg-surface-hover);
        color: var(--text-secondary);
        min-width: 78px;
        text-align: center;
      }
      .cmd-label {
        flex: 1;
        font-weight: 500;
      }
      .cmd-hint {
        font-size: 0.75rem;
        color: var(--text-muted);
      }
      .cmd-empty {
        padding: 24px;
        text-align: center;
        color: var(--text-muted);
      }
    `,
  ],
})
export class CommandPaletteComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly theme = inject(ThemeService);
  private readonly projectService = inject(ProjectService);
  private readonly freelancerService = inject(FreelancerService);

  readonly open = signal(false);
  readonly query = signal('');
  private readonly projects = signal<ProjectResponse[]>([]);
  private readonly freelancers = signal<FreelancerSummaryResponse[]>([]);

  ngOnInit(): void {}

  @HostListener('window:keydown', ['$event'])
  handleKeydown(e: KeyboardEvent): void {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.toggle();
    } else if (e.key === 'Escape' && this.open()) {
      this.close();
    }
  }

  toggle(): void {
    const next = !this.open();
    this.open.set(next);
    if (next) {
      this.query.set('');
      if (this.auth.isAuthenticated()) {
        this.projectService.search({}).subscribe({ next: (p) => this.projects.set(p.slice(0, 6)), error: () => {} });
        this.freelancerService.search({}).subscribe({ next: (f) => this.freelancers.set(f.slice(0, 6)), error: () => {} });
      }
    }
  }

  close(): void {
    this.open.set(false);
  }

  onQuery(val: string): void {
    this.query.set(val);
  }

  run(item: PaletteItem): void {
    item.action();
    this.close();
  }

  readonly filteredItems = computed<PaletteItem[]>(() => {
    const q = this.query().trim().toLowerCase();
    const user = this.auth.currentUser();
    const items: PaletteItem[] = [];

    if (user) {
      items.push(
        { id: 'nav-dash', group: 'NAV', label: 'Workspace Dashboard', hint: '/dashboard', action: () => this.router.navigate(['/dashboard']) },
        { id: 'nav-projects', group: 'NAV', label: 'Browse Projects Marketplace', hint: '/projects', action: () => this.router.navigate(['/projects']) },
        { id: 'nav-talent', group: 'NAV', label: 'Discover Developer Talent', hint: '/talent', action: () => this.router.navigate(['/talent']) },
        { id: 'nav-messages', group: 'NAV', label: 'Messages Inbox', hint: '/messages', action: () => this.router.navigate(['/messages']) },
        { id: 'nav-payments', group: 'NAV', label: 'Escrow & Payments Ledger', hint: '/payments', action: () => this.router.navigate(['/payments']) },
        { id: 'nav-notifs', group: 'NAV', label: 'Notifications Center', hint: '/notifications', action: () => this.router.navigate(['/notifications']) },
        { id: 'nav-profile', group: 'NAV', label: 'My Profile & Settings', hint: '/profile', action: () => this.router.navigate(['/profile']) }
      );

      if (user.role === 'COMPANY') {
        items.push({ id: 'nav-new-proj', group: 'ACTION', label: 'Post New Project', hint: '/projects/new', action: () => this.router.navigate(['/projects/new']) });
      }
      if (user.role === 'FREELANCER') {
        items.push({ id: 'nav-my-bids', group: 'NAV', label: 'My Submitted Bids', hint: '/my-bids', action: () => this.router.navigate(['/my-bids']) });
      }
      if (user.role === 'ADMIN') {
        items.push({ id: 'nav-admin', group: 'ADMIN', label: 'Admin Command Center', hint: '/admin', action: () => this.router.navigate(['/admin']) });
      }

      for (const p of this.projects()) {
        items.push({
          id: `proj-${p.id}`,
          group: 'PROJECT',
          label: p.title,
          hint: `${p.status} · $${p.budgetMin}-$${p.budgetMax}`,
          action: () => this.router.navigate(['/projects', p.id]),
        });
      }

      for (const f of this.freelancers()) {
        items.push({
          id: `dev-${f.id}`,
          group: 'TALENT',
          label: f.name,
          hint: `${f.title || 'Developer'} · $${f.hourlyRate}/hr`,
          action: () => this.router.navigate(['/talent', f.id]),
        });
      }
    } else {
      items.push(
        { id: 'nav-home', group: 'NAV', label: 'Marketplace Home', hint: '/', action: () => this.router.navigate(['/']) },
        { id: 'nav-login', group: 'AUTH', label: 'Sign In', hint: '/login', action: () => this.router.navigate(['/login']) },
        { id: 'nav-reg', group: 'AUTH', label: 'Create Account', hint: '/register', action: () => this.router.navigate(['/register']) }
      );
    }

    items.push({
      id: 'act-theme',
      group: 'THEME',
      label: `Switch to ${this.theme.theme() === 'dark' ? 'Alpine Light' : 'Obsidian Dark'} Mode`,
      hint: 'theme',
      action: () => this.theme.toggle(),
    });

    if (!q) return items;
    return items.filter(
      (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q) || i.hint.toLowerCase().includes(q)
    );
  });
}
