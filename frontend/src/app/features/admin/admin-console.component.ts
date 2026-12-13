import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { UserResponse, VerificationStatus } from '../../core/models/auth.model';
import { AnalyticsResponse, DisputeResponse, DisputeStatus } from '../../core/models/admin.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';

type AdminTab = 'verifications' | 'companies' | 'freelancers' | 'disputes';

@Component({
  selector: 'app-admin-console',
  standalone: true,
  imports: [FormsModule, RouterLink, CurrencyPipe, DecimalPipe, StatusBadgeComponent, TimeAgoPipe],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <span class="tech-pill pill-amber">ADMIN COMMAND CENTER</span>
          <h1 class="page-title mt-2">Platform Governance &amp; Analytics</h1>
          <p class="page-subtitle">Monitor GMV, escrow liquidity, KYC verifications, account suspensions, and disputes.</p>
        </div>
        <button class="btn btn-secondary btn-sm" (click)="loadAll()">Refresh Telemetry</button>
      </div>

      @if (analytics()) {
        <div class="grid-4 mb-4">
          <div class="bento-card">
            <span class="font-mono text-xs text-muted">TOTAL GMV (RELEASED)</span>
            <div class="font-mono fw-800 text-mint mt-1" style="font-size: 1.7rem;">{{ analytics()!.totalGmv | currency:'USD':'symbol':'1.0-0' }}</div>
            <div class="text-xs text-secondary mt-1">Escrow held: {{ analytics()!.escrowHeld | currency:'USD':'symbol':'1.0-0' }}</div>
          </div>
          <div class="bento-card">
            <span class="font-mono text-xs text-muted">USERS</span>
            <div class="font-mono fw-800 mt-1" style="font-size: 1.7rem;">{{ analytics()!.totalUsers }}</div>
            <div class="text-xs text-secondary mt-1">{{ analytics()!.totalCompanies }} companies · {{ analytics()!.totalFreelancers }} devs</div>
          </div>
          <div class="bento-card">
            <span class="font-mono text-xs text-muted">PROJECTS &amp; BIDS</span>
            <div class="font-mono fw-800 text-cyan mt-1" style="font-size: 1.7rem;">{{ analytics()!.totalProjects }}</div>
            <div class="text-xs text-secondary mt-1">{{ analytics()!.totalBids }} bids ({{ analytics()!.avgBidsPerProject | number:'1.1-1' }}/proj)</div>
          </div>
          <div class="bento-card">
            <span class="font-mono text-xs text-muted">ACTION QUEUE</span>
            <div class="font-mono fw-800 text-amber mt-1" style="font-size: 1.7rem;">
              {{ analytics()!.pendingVerifications + analytics()!.openDisputes }}
            </div>
            <div class="text-xs text-secondary mt-1">
              {{ analytics()!.pendingVerifications }} KYC · {{ analytics()!.openDisputes }} disputes
            </div>
          </div>
        </div>
      }

      <div class="tab-bar mb-4">
        <button class="tab-btn" [class.active]="tab() === 'verifications'" (click)="tab.set('verifications')">
          Pending KYC ({{ pending().length }})
        </button>
        <button class="tab-btn" [class.active]="tab() === 'companies'" (click)="tab.set('companies')">
          Companies ({{ companies().length }})
        </button>
        <button class="tab-btn" [class.active]="tab() === 'freelancers'" (click)="tab.set('freelancers')">
          Freelancers ({{ freelancers().length }})
        </button>
        <button class="tab-btn" [class.active]="tab() === 'disputes'" (click)="tab.set('disputes')">
          Disputes ({{ disputes().length }})
        </button>
      </div>

      @if (tab() === 'verifications') {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              @if (pending().length === 0) {
                <tr><td colspan="6" class="text-secondary">No pending verifications.</td></tr>
              }
              @for (u of pending(); track u.id) {
                <tr>
                  <td class="font-mono">#{{ u.id }}</td>
                  <td class="fw-700">{{ u.name }}</td>
                  <td class="font-mono text-xs">{{ u.email }}</td>
                  <td><app-status-badge [status]="u.role" /></td>
                  <td><app-status-badge [status]="u.verificationStatus" /></td>
                  <td>
                    <div class="flex-wrap">
                      <button class="btn btn-mint btn-sm" (click)="verify(u.id, 'VERIFIED')">Verify</button>
                      <button class="btn btn-danger btn-sm" (click)="verify(u.id, 'REJECTED')">Reject</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (tab() === 'companies' || tab() === 'freelancers') {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>ID</th><th>Name</th><th>Email</th><th>Verification</th><th>Account</th><th>Actions</th></tr>
            </thead>
            <tbody>
              @for (u of (tab() === 'companies' ? companies() : freelancers()); track u.id) {
                <tr>
                  <td class="font-mono">#{{ u.id }}</td>
                  <td>
                    <div class="fw-700">{{ u.name }}</div>
                    <div class="text-xs text-muted">{{ u.companyName || u.title }}</div>
                  </td>
                  <td class="font-mono text-xs">{{ u.email }}</td>
                  <td><app-status-badge [status]="u.verificationStatus" /></td>
                  <td><app-status-badge [status]="u.suspended ? 'SUSPENDED' : 'AVAILABLE'" [label]="u.suspended ? 'SUSPENDED' : 'ACTIVE'" /></td>
                  <td>
                    <div class="flex-wrap">
                      @if (u.verificationStatus !== 'VERIFIED') {
                        <button class="btn btn-mint btn-sm" (click)="verify(u.id, 'VERIFIED')">Verify</button>
                      }
                      <button class="btn btn-secondary btn-sm" (click)="toggleSuspend(u.id)">
                        {{ u.suspended ? 'Unsuspend' : 'Suspend' }}
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (tab() === 'disputes') {
        <div class="stack-col">
          @if (disputes().length === 0) {
            <div class="bento-card text-secondary text-sm">No disputes filed on the platform.</div>
          }
          @for (d of disputes(); track d.id) {
            <div class="bento-card">
              <div class="flex-between flex-wrap">
                <div>
                  <a [routerLink]="['/projects', d.projectId]" class="fw-700 text-cyan">{{ d.projectTitle }}</a>
                  <span class="font-mono text-xs text-muted" style="margin-left: 8px;">Raised by {{ d.raisedByName }} · {{ d.createdAt | timeAgo }}</span>
                </div>
                <app-status-badge [status]="d.status" />
              </div>
              <p class="text-sm mt-2">{{ d.reason }}</p>
              @if (d.resolutionNote) {
                <div class="text-xs text-mint font-mono mt-2">RESOLUTION: {{ d.resolutionNote }}</div>
              }
              @if (d.status === 'OPEN' || d.status === 'UNDER_REVIEW') {
                <div class="flex-wrap mt-3">
                  <button class="btn btn-primary btn-sm" (click)="openResolve(d)">Resolve / Update</button>
                </div>
              }
            </div>
          }
        </div>
      }
    </div>

    @if (resolving()) {
      <div class="modal-backdrop" (click)="resolving.set(null)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <h3 class="mb-2">Resolve Dispute #{{ resolving()!.id }}</h3>
          <div class="form-field mt-3">
            <label class="form-label">Decision Status</label>
            <select class="select" [(ngModel)]="resolveStatus">
              <option value="UNDER_REVIEW">UNDER_REVIEW</option>
              <option value="RESOLVED">RESOLVED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </div>
          <div class="form-field mt-3">
            <label class="form-label">Resolution Note</label>
            <textarea class="textarea" [(ngModel)]="resolveNote" placeholder="Describe mediation outcome..."></textarea>
          </div>
          <div class="flex-between mt-4">
            <button class="btn btn-ghost" (click)="resolving.set(null)">Cancel</button>
            <button class="btn btn-primary" (click)="confirmResolve()">Submit Resolution</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`.stack-col { display: flex; flex-direction: column; gap: 12px; }`],
})
export class AdminConsoleComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly toast = inject(ToastService);

  readonly tab = signal<AdminTab>('verifications');
  readonly analytics = signal<AnalyticsResponse | null>(null);
  readonly pending = signal<UserResponse[]>([]);
  readonly companies = signal<UserResponse[]>([]);
  readonly freelancers = signal<UserResponse[]>([]);
  readonly disputes = signal<DisputeResponse[]>([]);

  readonly resolving = signal<DisputeResponse | null>(null);
  resolveStatus: DisputeStatus = 'RESOLVED';
  resolveNote = '';

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.adminService.analytics().subscribe((a) => this.analytics.set(a));
    this.adminService.pendingVerifications().subscribe((u) => this.pending.set(u));
    this.adminService.companies().subscribe((u) => this.companies.set(u));
    this.adminService.freelancers().subscribe((u) => this.freelancers.set(u));
    this.adminService.disputes().subscribe((d) => this.disputes.set(d));
  }

  verify(userId: number, status: VerificationStatus): void {
    this.adminService.setVerification(userId, status).subscribe(() => {
      this.toast.success('Verification Updated', status);
      this.loadAll();
    });
  }

  toggleSuspend(userId: number): void {
    this.adminService.toggleSuspend(userId).subscribe((u) => {
      this.toast.info(u.suspended ? 'Account Suspended' : 'Account Reinstated');
      this.loadAll();
    });
  }

  openResolve(d: DisputeResponse): void {
    this.resolving.set(d);
    this.resolveStatus = 'RESOLVED';
    this.resolveNote = '';
  }

  confirmResolve(): void {
    const d = this.resolving();
    if (!d) return;
    this.adminService.resolveDispute(d.id, { status: this.resolveStatus, resolutionNote: this.resolveNote }).subscribe(() => {
      this.resolving.set(null);
      this.toast.success('Dispute Updated');
      this.loadAll();
    });
  }
}
