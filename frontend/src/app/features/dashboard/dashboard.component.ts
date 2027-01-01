import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProjectService } from '../../core/services/project.service';
import { CompanyService } from '../../core/services/company.service';
import { BidService } from '../../core/services/bid.service';
import { PaymentService } from '../../core/services/payment.service';
import { ChatService } from '../../core/services/chat.service';
import { AdminService } from '../../core/services/admin.service';
import { ProjectResponse } from '../../core/models/project.model';
import { BidResponse } from '../../core/models/bid.model';
import { PaymentResponse } from '../../core/models/engagement.model';
import { ConversationResponse } from '../../core/models/comms.model';
import { AnalyticsResponse } from '../../core/models/admin.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DecimalPipe, StatusBadgeComponent, AvatarComponent, EmptyStateComponent, TimeAgoPipe],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <div class="flex-center mb-2">
            <app-status-badge [status]="user()?.role || ''" />
            <app-status-badge [status]="user()?.verificationStatus || ''" />
          </div>
          <h1 class="page-title">Welcome back, {{ user()?.name }}</h1>
          <p class="page-subtitle">
            @if (auth.isCompany()) {
              Manage active briefs, score incoming bids, and track milestone escrow (demo).
            } @else if (auth.isFreelancer()) {
              Discover open engineering briefs, track proposals, and submit milestones.
            } @else {
              Monitor marketplace GMV, pending verifications, and open disputes.
            }
          </p>
        </div>
        <div class="flex-wrap">
          @if (auth.isCompany()) {
            <a routerLink="/projects/new" class="btn btn-primary">+ Post New Project</a>
            <a routerLink="/talent" class="btn btn-secondary">Scout Talent</a>
          } @else if (auth.isFreelancer()) {
            <a routerLink="/projects" class="btn btn-primary">Browse Open Briefs</a>
            <a routerLink="/my-bids" class="btn btn-secondary">My Bids</a>
          } @else {
            <a routerLink="/admin" class="btn btn-primary">Open Admin Console</a>
          }
        </div>
      </div>

      <!-- KPI Strip -->
      @if (auth.isAdmin() && analytics()) {
        <div class="grid-4 mb-4">
          <div class="bento-card kpi-card">
            <span class="kpi-label font-mono">PLATFORM GMV</span>
            <div class="kpi-value font-mono text-mint">{{ analytics()!.totalGmv | currency:'USD':'symbol':'1.0-0' }}</div>
            <span class="kpi-meta text-xs text-secondary">{{ analytics()!.completedProjects }} completed projects</span>
          </div>
          <div class="bento-card kpi-card">
            <span class="kpi-label font-mono">ESCROW (DEMO) HELD</span>
            <div class="kpi-value font-mono text-cyan">{{ analytics()!.escrowHeld | currency:'USD':'symbol':'1.0-0' }}</div>
            <span class="kpi-meta text-xs text-secondary">{{ analytics()!.openProjects }} open projects</span>
          </div>
          <div class="bento-card kpi-card">
            <span class="kpi-label font-mono">PENDING KYC</span>
            <div class="kpi-value font-mono text-amber">{{ analytics()!.pendingVerifications }}</div>
            <span class="kpi-meta text-xs text-secondary">{{ analytics()!.totalUsers }} total users</span>
          </div>
          <div class="bento-card kpi-card">
            <span class="kpi-label font-mono">OPEN DISPUTES</span>
            <div class="kpi-value font-mono text-rose">{{ analytics()!.openDisputes }}</div>
            <span class="kpi-meta text-xs text-secondary">{{ analytics()!.avgBidsPerProject | number:'1.1-1' }} avg bids/project</span>
          </div>
        </div>
      } @else {
        <div class="grid-4 mb-4">
          <div class="bento-card kpi-card">
            <span class="kpi-label font-mono">{{ auth.isCompany() ? 'MY PROJECTS' : 'OPEN BRIEFS' }}</span>
            <div class="kpi-value font-mono">{{ projects().length }}</div>
            <span class="kpi-meta text-xs text-secondary">{{ openProjectCount() }} currently open</span>
          </div>
          <div class="bento-card kpi-card">
            <span class="kpi-label font-mono">{{ auth.isCompany() ? 'TOTAL BIDS RECEIVED' : 'MY SUBMITTED BIDS' }}</span>
            <div class="kpi-value font-mono text-cyan">{{ auth.isCompany() ? totalBidsOnMyProjects() : myBids().length }}</div>
            <span class="kpi-meta text-xs text-secondary">{{ auth.isCompany() ? 'across posted briefs' : acceptedBidCount() + ' accepted' }}</span>
          </div>
          <div class="bento-card kpi-card">
            <span class="kpi-label font-mono">{{ auth.isCompany() ? 'ESCROW (DEMO) HELD' : 'EARNED (DEMO)' }}</span>
            <div class="kpi-value font-mono text-mint">{{ primaryPaymentTotal() | currency:'USD':'symbol':'1.0-0' }}</div>
            <span class="kpi-meta text-xs text-secondary">{{ payments().length }} ledger entries</span>
          </div>
          <div class="bento-card kpi-card">
            <span class="kpi-label font-mono">ACTIVE THREADS</span>
            <div class="kpi-value font-mono">{{ conversations().length }}</div>
            <span class="kpi-meta text-xs text-secondary">{{ unreadMessages() }} unread messages</span>
          </div>
        </div>
      }

      <!-- Main Split Bento Grid -->
      <div class="dash-grid">
        <div class="bento-card">
          <div class="flex-between mb-3">
            <h2 class="section-title">{{ auth.isCompany() ? 'My Organization Projects' : 'Active Marketplace Briefs' }}</h2>
            <a routerLink="/projects" class="text-cyan text-sm fw-600">View all →</a>
          </div>

          @if (loading()) {
            <div class="stack-col">
              <div class="skeleton" style="height: 64px;"></div>
              <div class="skeleton" style="height: 64px;"></div>
              <div class="skeleton" style="height: 64px;"></div>
            </div>
          } @else if (projects().length === 0) {
            <app-empty-state
              glyph="[]"
              title="No projects found yet"
              [description]="auth.isCompany() ? 'Post your first project brief to start receiving bids.' : 'Check back soon for new open briefs.'"
            >
              @if (auth.isCompany()) {
                <a routerLink="/projects/new" class="btn btn-primary btn-sm">+ Post your first project</a>
              }
            </app-empty-state>
          } @else {
            <div class="stack-list">
              @for (p of projects().slice(0, 5); track p.id) {
                <a [routerLink]="['/projects', p.id]" class="list-row">
                  <div class="row-main">
                    <div class="flex-center">
                      <span class="fw-700">{{ p.title }}</span>
                      <app-status-badge [status]="p.status" />
                    </div>
                    <div class="text-xs text-secondary mt-1">
                      {{ p.companyName }} · {{ p.category || 'Engineering' }} · {{ p.bidCount }} bids
                    </div>
                  </div>
                  <div class="row-right font-mono text-sm">
                    <div class="text-mint fw-600">\${{ p.budgetMin }} - \${{ p.budgetMax }}</div>
                    <div class="text-xs text-muted">due {{ p.deadline | timeAgo }}</div>
                  </div>
                </a>
              }
            </div>
          }
        </div>

        <div class="dash-side">
          @if (auth.isFreelancer()) {
            <div class="bento-card mb-4">
              <div class="flex-between mb-3">
                <h2 class="section-title">Recent Bids</h2>
                <a routerLink="/my-bids" class="text-cyan text-sm fw-600">Manage →</a>
              </div>
              @if (myBids().length === 0) {
                <app-empty-state glyph="$" title="No bids yet" description="Explore open projects to submit your first proposal." />
              } @else {
                <div class="stack-list">
                  @for (b of myBids().slice(0, 4); track b.id) {
                    <a [routerLink]="['/projects', b.projectId]" class="list-row">
                      <div>
                        <div class="fw-600 text-sm">Project #{{ b.projectId }}</div>
                        <div class="text-xs text-muted font-mono">\${{ b.price }} · {{ b.deliveryDays }}d</div>
                      </div>
                      <app-status-badge [status]="b.status" />
                    </a>
                  }
                </div>
              }
            </div>
          }

          <div class="bento-card">
            <div class="flex-between mb-3">
              <h2 class="section-title">Recent Messages</h2>
              <a routerLink="/messages" class="text-cyan text-sm fw-600">Inbox →</a>
            </div>
            @if (conversations().length === 0) {
              <app-empty-state glyph="msg" title="No conversations yet" description="Start chatting from any project or talent profile." />
            } @else {
              <div class="stack-list">
                @for (c of conversations().slice(0, 4); track c.id) {
                  <a routerLink="/messages" [queryParams]="{ conv: c.id }" class="list-row">
                    <div class="flex-center">
                      <app-avatar [name]="c.otherUserName" [size]="34" />
                      <div>
                        <div class="fw-600 text-sm">{{ c.otherUserName }}</div>
                        <div class="text-xs text-secondary">{{ c.lastMessagePreview || 'Conversation started' }}</div>
                      </div>
                    </div>
                    @if (c.unreadCount > 0) {
                      <span class="tech-pill pill-cyan">{{ c.unreadCount }}</span>
                    }
                  </a>
                }
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .kpi-card { display: flex; flex-direction: column; gap: 6px; }
      .kpi-label { font-size: 0.72rem; color: var(--text-muted); letter-spacing: 0.05em; }
      .kpi-value { font-size: 1.85rem; font-weight: 800; line-height: 1.1; }
      .dash-grid { display: grid; grid-template-columns: 1.45fr 1fr; gap: 16px; }
      @media (max-width: 960px) { .dash-grid { grid-template-columns: 1fr; } }
      .section-title { font-size: 1.05rem; font-weight: 700; }
      .stack-list { display: flex; flex-direction: column; gap: 8px; }
      .list-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        border-radius: 12px;
        background: var(--bg-elevated);
        border: 1px solid var(--border-subtle);
        transition: border-color 0.15s ease;
      }
      .list-row:hover { border-color: var(--border-strong); }
      .row-main { min-width: 0; }
      .row-right { text-align: right; flex-shrink: 0; }
      @media (max-width: 560px) {
        .list-row { flex-direction: column; align-items: flex-start; }
        .row-right { text-align: left; }
      }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly projectService = inject(ProjectService);
  private readonly companyService = inject(CompanyService);
  private readonly bidService = inject(BidService);
  private readonly paymentService = inject(PaymentService);
  private readonly chatService = inject(ChatService);
  private readonly adminService = inject(AdminService);

  readonly user = this.auth.currentUser;
  readonly loading = signal(true);
  readonly projects = signal<ProjectResponse[]>([]);
  readonly myBids = signal<BidResponse[]>([]);
  readonly payments = signal<PaymentResponse[]>([]);
  readonly conversations = signal<ConversationResponse[]>([]);
  readonly analytics = signal<AnalyticsResponse | null>(null);

  readonly openProjectCount = computed(() => this.projects().filter((p) => p.status === 'OPEN').length);
  readonly totalBidsOnMyProjects = computed(() => this.projects().reduce((s, p) => s + p.bidCount, 0));
  readonly acceptedBidCount = computed(() => this.myBids().filter((b) => b.status === 'ACCEPTED').length);
  readonly unreadMessages = computed(() => this.conversations().reduce((s, c) => s + c.unreadCount, 0));
  readonly primaryPaymentTotal = computed(() => {
    const targetStatus = this.auth.isCompany() ? 'HELD_IN_ESCROW' : 'RELEASED';
    return this.payments()
      .filter((p) => p.status === targetStatus)
      .reduce((acc, p) => acc + Number(p.amount || 0), 0);
  });

  ngOnInit(): void {
    const u = this.user();
    if (!u) return;

    if (u.role === 'COMPANY') {
      this.companyService.getProjects(u.id).subscribe({
        next: (p) => { this.projects.set(p); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
      this.paymentService.byCompany(u.id).subscribe({ next: (p) => this.payments.set(p), error: () => {} });
    } else if (u.role === 'FREELANCER') {
      this.projectService.search({ status: 'OPEN' }).subscribe({
        next: (p) => { this.projects.set(p); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
      this.bidService.byFreelancer(u.id).subscribe({ next: (b) => this.myBids.set(b), error: () => {} });
      this.paymentService.byFreelancer(u.id).subscribe({ next: (p) => this.payments.set(p), error: () => {} });
    } else {
      this.projectService.search({}).subscribe({
        next: (p) => { this.projects.set(p); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
      this.adminService.analytics().subscribe({ next: (a) => this.analytics.set(a), error: () => {} });
    }

    this.chatService.list().subscribe({ next: (c) => this.conversations.set(c), error: () => {} });
  }
}
