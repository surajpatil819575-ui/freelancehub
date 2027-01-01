import { Component, OnInit, ViewChild, inject, signal } from '@angular/core';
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
            <a [routerLink]="auth.isAuthenticated() ? '/dashboard' : '/'" class="brand-logo">
              <span class="logo-mark font-mono">&lt;/&gt;</span>
              <span class="logo-text">Freelance<span class="logo-accent">Hub</span></span>
            </a>

            @if (auth.isAuthenticated()) {
              <nav class="main-nav">
                <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">Dashboard</a>
                <a routerLink="/projects" routerLinkActive="active" class="nav-link">Projects</a>
                <a routerLink="/in-progress" routerLinkActive="active" class="nav-link">In progress</a>
                <a routerLink="/talent" routerLinkActive="active" class="nav-link">Talent</a>
                @if (auth.isFreelancer()) {
                  <a routerLink="/my-bids" routerLinkActive="active" class="nav-link">My Bids</a>
                }
                <a routerLink="/messages" routerLinkActive="active" class="nav-link">Messages</a>
                <a routerLink="/payments" routerLinkActive="active" class="nav-link">Escrow</a>
                @if (auth.isAdmin()) {
                  <a routerLink="/admin" routerLinkActive="active" class="nav-link nav-admin">Admin</a>
                }
              </nav>
            }
          </div>

          <div class="topbar-actions">
            <button class="cmd-trigger" (click)="palette.toggle()" title="Command Palette (Ctrl+K)">
              <span class="cmd-icon font-mono">&gt;_</span>
              <span class="cmd-text">Quick Jump</span>
              <kbd class="font-mono">Ctrl K</kbd>
            </button>

            <button class="icon-btn" (click)="theme.toggle()" [title]="'Toggle ' + (theme.theme() === 'dark' ? 'Light' : 'Dark') + ' Mode'">
              @if (theme.theme() === 'dark') {
                <span>☀</span>
              } @else {
                <span>☾</span>
              }
            </button>

            @if (auth.isAuthenticated()) {
              <a routerLink="/notifications" class="icon-btn notif-btn" title="Notifications">
                <span>🔔</span>
                @if (notifications.unreadCountSignal() > 0) {
                  <span class="notif-dot font-mono">{{ notifications.unreadCountSignal() }}</span>
                }
              </a>

              @if (auth.isCompany()) {
                <a routerLink="/projects/new" class="btn btn-primary btn-sm hide-sm">+ Post Project</a>
              }

              <div class="user-menu-wrap">
                <button class="user-chip" (click)="menuOpen.set(!menuOpen())">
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
                    <a routerLink="/payments" class="drop-item">Escrow Ledger</a>
                    @if (auth.isCompany()) {
                      <a [routerLink]="['/company', auth.currentUser()?.id]" class="drop-item">Public Company Page</a>
                    }
                    @if (auth.isFreelancer()) {
                      <a [routerLink]="['/talent', auth.currentUser()?.id]" class="drop-item">Public Developer Profile</a>
                    }
                    <div class="drop-divider"></div>
                    <button class="drop-item drop-danger" (click)="auth.logout()">Sign Out</button>
                  </div>
                }
              </div>
            } @else {
              <a routerLink="/login" class="btn btn-ghost btn-sm">Sign In</a>
              <a routerLink="/register" class="btn btn-primary btn-sm">Join Marketplace</a>
            }
          </div>
        </div>
      </header>

      <main class="shell-main">
        <router-outlet />
      </main>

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
        max-width: 1320px;
        margin: 0 auto;
        padding: 10px 24px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
      }
      .brand-cluster {
        display: flex;
        align-items: center;
        gap: 24px;
      }
      .brand-logo {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-weight: 800;
        font-size: 1.15rem;
      }
      .logo-mark {
        display: inline-grid;
        place-items: center;
        width: 34px;
        height: 34px;
        border-radius: 10px;
        background: linear-gradient(135deg, var(--brand-primary), var(--accent-cyan));
        color: #fff;
        font-size: 0.85rem;
        font-weight: 700;
      }
      .logo-accent {
        color: var(--accent-cyan);
      }
      .main-nav {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .nav-link {
        padding: 7px 12px;
        border-radius: 9px;
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--text-secondary);
        transition: all 0.15s ease;
      }
      .nav-link:hover {
        color: var(--text-primary);
        background: var(--bg-surface-hover);
      }
      .nav-link.active {
        color: var(--text-primary);
        background: var(--brand-primary-soft);
      }
      .nav-admin {
        color: var(--accent-amber);
      }
      .topbar-actions {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .cmd-trigger {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 10px;
        border-radius: 10px;
        border: 1px solid var(--border-subtle);
        background: var(--bg-surface);
        color: var(--text-secondary);
        font-size: 0.8rem;
      }
      .cmd-trigger:hover {
        border-color: var(--border-strong);
        color: var(--text-primary);
      }
      .cmd-icon {
        color: var(--accent-cyan);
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
        border-radius: 10px;
        border: 1px solid var(--border-subtle);
        background: var(--bg-surface);
        color: var(--text-primary);
        display: inline-grid;
        place-items: center;
        font-size: 0.95rem;
      }
      .icon-btn:hover {
        border-color: var(--border-strong);
      }
      .notif-dot {
        position: absolute;
        top: -5px;
        right: -5px;
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        border-radius: 999px;
        background: var(--accent-rose);
        color: #fff;
        font-size: 0.68rem;
        font-weight: 700;
        display: grid;
        place-items: center;
      }
      .user-menu-wrap {
        position: relative;
      }
      .user-chip {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 4px 10px 4px 5px;
        border-radius: 12px;
        border: 1px solid var(--border-subtle);
        background: var(--bg-surface);
        color: var(--text-primary);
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
        font-size: 0.66rem;
        color: var(--accent-mint);
      }
      .user-dropdown {
        position: absolute;
        right: 0;
        top: calc(100% + 8px);
        width: 220px;
        border-radius: 14px;
        padding: 6px;
        box-shadow: var(--shadow-md);
        display: flex;
        flex-direction: column;
      }
      .drop-item {
        padding: 9px 12px;
        border-radius: 9px;
        font-size: 0.83rem;
        font-weight: 500;
        color: var(--text-primary);
        text-align: left;
        background: transparent;
        border: none;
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
      .shell-main {
        flex: 1;
      }
      @media (max-width: 960px) {
        .main-nav { display: none; }
        .cmd-text, .hide-sm { display: none; }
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

  @ViewChild('palette') palette!: CommandPaletteComponent;

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) {
      this.auth.refreshSession();
      this.notifications.refreshUnreadCount();
    }
  }
}
