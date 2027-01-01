import { Component, ElementRef, HostListener, OnInit, ViewChild, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { NotificationService } from '../../core/services/notification.service';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { CommandPaletteComponent } from '../../shared/components/command-palette/command-palette.component';
import { ToastContainerComponent } from '../../shared/components/toast-container/toast-container.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    AvatarComponent,
    CommandPaletteComponent,
    ToastContainerComponent,
  ],
  template: `
    <div class="shell-root tech-grid-bg">
      <header class="topbar glass-panel">
        <div class="topbar-inner">
          <div class="brand-cluster">
            @if (auth.isAuthenticated()) {
              <button
                type="button"
                class="icon-btn mobile-toggle"
                (click)="toggleMobileNav($event)"
                [attr.aria-expanded]="mobileNavOpen()"
                aria-label="Toggle navigation menu"
              >
                @if (mobileNavOpen()) {
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                } @else {
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <path d="M4 7h16M4 12h16M4 17h16" />
                  </svg>
                }
              </button>
            }

            <a [routerLink]="auth.isAuthenticated() ? '/dashboard' : '/'" class="brand-logo">
              <span class="logo-mark font-mono">&lt;/&gt;</span>
              <span class="logo-text">Freelance<span class="logo-accent">Hub</span></span>
            </a>

            @if (auth.isAuthenticated()) {
              <nav class="main-nav" aria-label="Primary navigation">
                <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">Dashboard</a>
                <a routerLink="/projects" routerLinkActive="active" class="nav-link">Projects</a>
                <a routerLink="/in-progress" routerLinkActive="active" class="nav-link">In progress</a>
                <a routerLink="/talent" routerLinkActive="active" class="nav-link">Talent</a>
                @if (auth.isFreelancer()) {
                  <a routerLink="/my-bids" routerLinkActive="active" class="nav-link">My Bids</a>
                }
                <a routerLink="/messages" routerLinkActive="active" class="nav-link">Messages</a>
                <a routerLink="/payments" routerLinkActive="active" class="nav-link">Escrow (demo)</a>
                @if (auth.isAdmin()) {
                  <a routerLink="/admin" routerLinkActive="active" class="nav-link nav-admin">Admin</a>
                }
              </nav>
            }
          </div>

          <div class="topbar-actions">
            <button type="button" class="cmd-trigger" (click)="palette.toggle()" title="Command Palette (Ctrl+K)">
              <span class="cmd-icon font-mono">&gt;_</span>
              <span class="cmd-text">Quick Jump</span>
              <kbd class="font-mono hide-sm">Ctrl K</kbd>
            </button>

            <button
              type="button"
              class="icon-btn"
              (click)="theme.toggle()"
              [title]="'Switch to ' + (theme.theme() === 'dark' ? 'Light' : 'Dark') + ' Mode'"
              [attr.aria-label]="'Switch to ' + (theme.theme() === 'dark' ? 'Light' : 'Dark') + ' Mode'"
            >
              @if (theme.theme() === 'dark') {
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              } @else {
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              }
            </button>

            @if (auth.isAuthenticated()) {
              <a routerLink="/notifications" class="icon-btn notif-btn" title="Notifications" aria-label="Notifications">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                </svg>
                @if (notifications.unreadCountSignal() > 0) {
                  <span class="notif-dot font-mono">{{ notifications.unreadCountSignal() }}</span>
                }
              </a>

              @if (auth.isCompany()) {
                <a routerLink="/projects/new" class="btn btn-primary btn-sm hide-sm">+ Post Project</a>
              }

              <div class="user-menu-wrap" #userMenu>
                <button
                  type="button"
                  class="user-chip"
                  (click)="toggleUserMenu($event)"
                  [attr.aria-expanded]="menuOpen()"
                  aria-label="Account menu"
                >
                  <app-avatar
                    [name]="auth.currentUser()?.name || 'U'"
                    [size]="30"
                    [verified]="auth.currentUser()?.verificationStatus === 'VERIFIED'"
                  />
                  <div class="user-meta hide-sm">
                    <span class="user-name">{{ auth.currentUser()?.name }}</span>
                    <span class="user-role font-mono">{{ auth.currentUser()?.role }}</span>
                  </div>
                </button>

                @if (menuOpen()) {
                  <div class="user-dropdown glass-panel" (click)="menuOpen.set(false)">
                    <a routerLink="/profile" class="drop-item">My Profile &amp; Settings</a>
                    <a routerLink="/notifications" class="drop-item">Notifications ({{ notifications.unreadCountSignal() }})</a>
                    <a routerLink="/payments" class="drop-item">Escrow (demo) Ledger</a>
                    @if (auth.isCompany()) {
                      <a [routerLink]="['/company', auth.currentUser()?.id]" class="drop-item">Public Company Page</a>
                    }
                    @if (auth.isFreelancer()) {
                      <a [routerLink]="['/talent', auth.currentUser()?.id]" class="drop-item">Public Developer Profile</a>
                    }
                    <div class="drop-divider"></div>
                    <button type="button" class="drop-item drop-danger" (click)="auth.logout()">Sign Out</button>
                  </div>
                }
              </div>
            } @else {
              <a routerLink="/login" class="btn btn-ghost btn-sm">Sign In</a>
              <a routerLink="/register" class="btn btn-primary btn-sm">Join</a>
            }
          </div>
        </div>

        @if (auth.isAuthenticated() && mobileNavOpen()) {
          <nav class="mobile-nav" aria-label="Mobile navigation" (click)="mobileNavOpen.set(false)">
            <a routerLink="/dashboard" routerLinkActive="active" class="mobile-link">Dashboard</a>
            <a routerLink="/projects" routerLinkActive="active" class="mobile-link">Projects</a>
            <a routerLink="/in-progress" routerLinkActive="active" class="mobile-link">In progress</a>
            <a routerLink="/talent" routerLinkActive="active" class="mobile-link">Talent</a>
            @if (auth.isFreelancer()) {
              <a routerLink="/my-bids" routerLinkActive="active" class="mobile-link">My Bids</a>
            }
            <a routerLink="/messages" routerLinkActive="active" class="mobile-link">Messages</a>
            <a routerLink="/payments" routerLinkActive="active" class="mobile-link">Escrow (demo)</a>
            @if (auth.isAdmin()) {
              <a routerLink="/admin" routerLinkActive="active" class="mobile-link nav-admin">Admin</a>
            }
            @if (auth.isCompany()) {
              <a routerLink="/projects/new" class="btn btn-primary btn-sm mobile-cta">+ Post Project</a>
            }
          </nav>
        }
      </header>

      <main class="shell-main">
        <router-outlet />
      </main>

      <footer class="shell-footer">
        <div class="footer-inner">
          <div class="footer-brand">
            <span class="font-display fw-700">FreelanceHub</span>
            <span class="text-muted text-xs">Reverse-auction freelancing marketplace · Escrow is simulated for demo purposes.</span>
          </div>
          <nav class="footer-links" aria-label="Footer navigation">
            @if (auth.isAuthenticated()) {
              <a routerLink="/dashboard">Dashboard</a>
              <a routerLink="/projects">Projects</a>
              <a routerLink="/in-progress">In progress</a>
              <a routerLink="/talent">Talent</a>
              <a routerLink="/payments">Escrow (demo)</a>
            } @else {
              <a routerLink="/">Home</a>
              <a routerLink="/login">Sign In</a>
              <a routerLink="/register">Create Account</a>
            }
          </nav>
        </div>
      </footer>

      <app-command-palette #palette />
      <app-toast-container />
    </div>
  `,
  styles: [
    `
      .shell-root {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
      }
      .topbar {
        position: sticky;
        top: 0;
        z-index: 45;
        border-top: none;
        border-left: none;
        border-right: none;
      }
      .topbar-inner {
        max-width: var(--container-max);
        margin: 0 auto;
        padding: 10px var(--space-6);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-4);
      }
      .brand-cluster {
        display: flex;
        align-items: center;
        gap: var(--space-5);
        min-width: 0;
      }
      .brand-logo {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-weight: 800;
        font-size: 1.1rem;
        white-space: nowrap;
      }
      .logo-mark {
        display: inline-grid;
        place-items: center;
        width: 32px;
        height: 32px;
        border-radius: var(--radius-md);
        background: var(--brand-primary);
        color: #ffffff;
        font-size: 0.78rem;
        font-weight: 700;
      }
      .logo-accent {
        color: var(--brand-primary-hover);
      }
      .main-nav {
        display: flex;
        align-items: center;
        gap: 2px;
      }
      .nav-link {
        padding: 6px 11px;
        border-radius: var(--radius-sm);
        font-size: 0.84rem;
        font-weight: 500;
        color: var(--text-secondary);
        transition: color 0.15s ease, background-color 0.15s ease;
        white-space: nowrap;
      }
      .nav-link:hover {
        color: var(--text-primary);
        background: var(--bg-surface-hover);
      }
      .nav-link.active {
        color: var(--text-primary);
        font-weight: 600;
        background: var(--brand-primary-soft);
      }
      .nav-admin {
        color: var(--accent-amber);
      }
      .topbar-actions {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        flex-shrink: 0;
      }
      .cmd-trigger {
        display: inline-flex;
        align-items: center;
        gap: var(--space-2);
        padding: 6px 10px;
        border-radius: var(--radius-md);
        border: 1px solid var(--border-subtle);
        background: var(--bg-surface);
        color: var(--text-secondary);
        font-size: 0.8rem;
        transition: border-color 0.15s ease, color 0.15s ease;
      }
      .cmd-trigger:hover {
        border-color: var(--border-strong);
        color: var(--text-primary);
      }
      .cmd-icon {
        color: var(--brand-primary-hover);
        font-weight: 700;
      }
      .cmd-trigger kbd {
        font-size: 0.68rem;
        padding: 1px 5px;
        border-radius: 5px;
        border: 1px solid var(--border-subtle);
        color: var(--text-muted);
      }
      .icon-btn {
        position: relative;
        width: 36px;
        height: 36px;
        border-radius: var(--radius-md);
        border: 1px solid var(--border-subtle);
        background: var(--bg-surface);
        color: var(--text-secondary);
        display: inline-grid;
        place-items: center;
        transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
      }
      .icon-btn:hover {
        border-color: var(--border-strong);
        color: var(--text-primary);
      }
      .mobile-toggle {
        display: none;
      }
      .notif-dot {
        position: absolute;
        top: -5px;
        right: -5px;
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        border-radius: var(--radius-pill);
        background: var(--accent-rose);
        color: #ffffff;
        font-size: 0.66rem;
        font-weight: 700;
        display: grid;
        place-items: center;
        border: 2px solid var(--bg-base);
      }
      .user-menu-wrap {
        position: relative;
      }
      .user-chip {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 3px 10px 3px 4px;
        border-radius: var(--radius-lg);
        border: 1px solid var(--border-subtle);
        background: var(--bg-surface);
        color: var(--text-primary);
        transition: border-color 0.15s ease;
      }
      .user-chip:hover {
        border-color: var(--border-strong);
      }
      .user-meta {
        display: flex;
        flex-direction: column;
        text-align: left;
        line-height: 1.2;
      }
      .user-name {
        font-size: 0.8rem;
        font-weight: 600;
      }
      .user-role {
        font-size: 0.64rem;
        color: var(--text-muted);
      }
      .user-dropdown {
        position: absolute;
        right: 0;
        top: calc(100% + 8px);
        width: 224px;
        border-radius: var(--radius-lg);
        padding: 6px;
        box-shadow: var(--shadow-md);
        display: flex;
        flex-direction: column;
        z-index: 50;
      }
      .drop-item {
        padding: 9px 12px;
        border-radius: var(--radius-sm);
        font-size: 0.83rem;
        font-weight: 500;
        color: var(--text-primary);
        text-align: left;
        background: transparent;
        border: none;
        width: 100%;
      }
      .drop-item:hover {
        background: var(--bg-surface-hover);
      }
      .drop-divider {
        height: 1px;
        background: var(--border-subtle);
        margin: 4px 0;
      }
      .drop-danger {
        color: var(--accent-rose);
      }
      .mobile-nav {
        display: none;
        flex-direction: column;
        gap: 4px;
        padding: var(--space-3) var(--space-4) var(--space-4);
        border-top: 1px solid var(--border-subtle);
        background: var(--bg-surface);
      }
      .mobile-link {
        padding: 10px 12px;
        border-radius: var(--radius-sm);
        font-size: 0.9rem;
        font-weight: 500;
        color: var(--text-secondary);
      }
      .mobile-link:hover,
      .mobile-link.active {
        color: var(--text-primary);
        background: var(--brand-primary-soft);
        font-weight: 600;
      }
      .mobile-cta {
        margin-top: var(--space-2);
        width: 100%;
      }
      .shell-main {
        flex: 1;
      }
      .shell-footer {
        border-top: 1px solid var(--border-subtle);
        background: var(--bg-elevated);
      }
      .footer-inner {
        max-width: var(--container-max);
        margin: 0 auto;
        padding: var(--space-6);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-4);
      }
      .footer-brand {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .footer-links {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-4);
        font-size: 0.8125rem;
        color: var(--text-secondary);
      }
      .footer-links a:hover {
        color: var(--text-primary);
      }
      @media (max-width: 1080px) {
        .main-nav { display: none; }
        .mobile-toggle { display: inline-grid; }
        .mobile-nav { display: flex; }
        .cmd-text, .hide-sm { display: none; }
      }
      @media (max-width: 680px) {
        .topbar-inner { padding: 10px var(--space-4); }
        .brand-cluster { gap: var(--space-2); }
        .footer-inner { padding: var(--space-5) var(--space-4); }
      }
    `,
  ],
})
export class AppShellComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  readonly notifications = inject(NotificationService);
  readonly router = inject(Router);
  readonly menuOpen = signal(false);
  readonly mobileNavOpen = signal(false);

  @ViewChild('palette') palette!: CommandPaletteComponent;
  @ViewChild('userMenu') userMenu?: ElementRef<HTMLElement>;

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) {
      this.auth.refreshSession();
      this.notifications.refreshUnreadCount();
    }
  }

  toggleUserMenu(event: Event): void {
    event.stopPropagation();
    this.mobileNavOpen.set(false);
    this.menuOpen.update((v) => !v);
  }

  toggleMobileNav(event: Event): void {
    event.stopPropagation();
    this.menuOpen.set(false);
    this.mobileNavOpen.update((v) => !v);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.menuOpen() && this.userMenu && !this.userMenu.nativeElement.contains(event.target as Node)) {
      this.menuOpen.set(false);
    }
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    this.menuOpen.set(false);
    this.mobileNavOpen.set(false);
  }
}
