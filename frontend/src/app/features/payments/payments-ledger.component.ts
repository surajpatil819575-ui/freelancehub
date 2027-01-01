import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { PaymentService } from '../../core/services/payment.service';
import { ToastService } from '../../core/services/toast.service';
import { PaymentResponse } from '../../core/models/engagement.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-payments-ledger',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe, StatusBadgeComponent, EmptyStateComponent],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Escrow (demo) &amp; Payments Ledger</h1>
          <p class="page-subtitle">Simulated milestone escrow (demo) deposits, releases, and refunds. No real money is moved.</p>
        </div>
      </div>

      <div class="grid-3 mb-4">
        <div class="bento-card">
          <span class="font-mono text-xs text-muted">HELD IN ESCROW (DEMO)</span>
          <div class="font-mono fw-700 text-cyan mt-1" style="font-size: 1.75rem;">{{ heldTotal() | currency }}</div>
        </div>
        <div class="bento-card">
          <span class="font-mono text-xs text-muted">RELEASED VOLUME</span>
          <div class="font-mono fw-700 text-mint mt-1" style="font-size: 1.75rem;">{{ releasedTotal() | currency }}</div>
        </div>
        <div class="bento-card">
          <span class="font-mono text-xs text-muted">TRANSACTIONS</span>
          <div class="font-mono fw-700 mt-1" style="font-size: 1.75rem;">{{ payments().length }}</div>
        </div>
      </div>

      @if (loading()) {
        <div class="skeleton" style="height: 220px;"></div>
      } @else if (payments().length === 0) {
        <app-empty-state
          glyph="$"
          title="No escrow (demo) transactions yet"
          description="Simulate funding milestone escrow (demo) inside an awarded project to see ledger entries here."
        />
      } @else {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Project</th>
                <th>Milestone</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (p of payments(); track p.id) {
                <tr>
                  <td class="font-mono">#{{ p.id }}</td>
                  <td><a [routerLink]="['/projects', p.projectId]" class="text-cyan fw-600">Project #{{ p.projectId }}</a></td>
                  <td class="font-mono">{{ p.milestoneId ? 'MS #' + p.milestoneId : 'General' }}</td>
                  <td class="font-mono fw-700 text-mint">{{ p.amount | currency }}</td>
                  <td><app-status-badge [status]="p.status" /></td>
                  <td class="font-mono text-xs text-muted">{{ p.createdAt | date:'mediumDate' }}</td>
                  <td>
                    @if ((auth.isCompany() || auth.isAdmin()) && p.status === 'HELD_IN_ESCROW') {
                      <div class="flex-wrap">
                        <button
                          class="btn btn-mint btn-sm"
                          [disabled]="!canRelease(p)"
                          [title]="!canRelease(p) ? 'Approve the milestone before releasing payment' : ''"
                          (click)="release(p.id)"
                        >Release</button>
                        <button class="btn btn-danger btn-sm" (click)="refund(p.id)">Refund</button>
                      </div>
                      @if (!canRelease(p)) {
                        <div class="text-xs text-amber mt-1">Approve the milestone before releasing payment</div>
                      }
                    } @else {
                      <span class="text-xs text-muted font-mono">—</span>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
})
export class PaymentsLedgerComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly paymentService = inject(PaymentService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly payments = signal<PaymentResponse[]>([]);

  readonly heldTotal = computed(() =>
    this.payments().filter((p) => p.status === 'HELD_IN_ESCROW').reduce((a, b) => a + Number(b.amount || 0), 0)
  );
  readonly releasedTotal = computed(() =>
    this.payments().filter((p) => p.status === 'RELEASED').reduce((a, b) => a + Number(b.amount || 0), 0)
  );

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const u = this.auth.currentUser();
    if (!u) return;
    if (u.role === 'COMPANY') {
      this.paymentService.byCompany(u.id).subscribe({
        next: (l) => { this.payments.set(l); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
    } else if (u.role === 'FREELANCER') {
      this.paymentService.byFreelancer(u.id).subscribe({
        next: (l) => { this.payments.set(l); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
    } else {
      this.loading.set(false);
    }
  }

  canRelease(p: PaymentResponse): boolean {
    return !p.milestoneId || p.milestoneStatus === 'APPROVED';
  }

  release(id: number): void {
    this.paymentService.release(id).subscribe(() => {
      this.toast.success('Funds Released');
      this.load();
    });
  }

  refund(id: number): void {
    this.paymentService.refund(id).subscribe(() => {
      this.toast.info('Funds Refunded');
      this.load();
    });
  }
}
