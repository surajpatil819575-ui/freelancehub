import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { BidService } from '../../core/services/bid.service';
import { ToastService } from '../../core/services/toast.service';
import { BidResponse } from '../../core/models/bid.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';

@Component({
  selector: 'app-my-bids',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, StatusBadgeComponent, EmptyStateComponent, TimeAgoPipe],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">My Submitted Bids</h1>
          <p class="page-subtitle">Track active proposals, shortlisted status, and awarded contracts.</p>
        </div>
        <a routerLink="/projects" class="btn btn-primary">Find More Projects</a>
      </div>

      @if (loading()) {
        <div class="skeleton" style="height: 220px;"></div>
      } @else if (bids().length === 0) {
        <app-empty-state
          glyph="$"
          title="No bids submitted yet"
          description="Browse open briefs in the marketplace to place your first proposal."
        >
          <a routerLink="/projects" class="btn btn-primary">Explore Projects</a>
        </app-empty-state>
      } @else {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Quote</th>
                <th>Delivery</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (b of bids(); track b.id) {
                <tr>
                  <td>
                    <a [routerLink]="['/projects', b.projectId]" class="text-cyan fw-700">Project #{{ b.projectId }}</a>
                    <div class="text-xs text-secondary">{{ b.proposal }}</div>
                  </td>
                  <td class="font-mono fw-700 text-mint">
                    {{ b.price | currency }}
                    @if (b.isLowestPrice) {
                      <span class="tech-pill pill-mint" style="margin-left: 6px;">LOWEST</span>
                    }
                  </td>
                  <td class="font-mono">{{ b.deliveryDays }}d</td>
                  <td><app-status-badge [status]="b.status" /></td>
                  <td class="font-mono text-xs text-muted">{{ b.createdAt | timeAgo }}</td>
                  <td>
                    <div class="flex-wrap">
                      <a [routerLink]="['/projects', b.projectId]" class="btn btn-secondary btn-sm">View</a>
                      @if (b.status === 'SUBMITTED' || b.status === 'SHORTLISTED') {
                        <button class="btn btn-danger btn-sm" (click)="withdraw(b.id)">Withdraw</button>
                      }
                    </div>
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
export class MyBidsComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly bidService = inject(BidService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly bids = signal<BidResponse[]>([]);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const id = this.auth.currentUser()?.id;
    if (!id) return;
    this.bidService.byFreelancer(id).subscribe({
      next: (list) => {
        this.bids.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  withdraw(id: number): void {
    this.bidService.withdraw(id).subscribe(() => {
      this.toast.info('Bid Withdrawn');
      this.load();
    });
  }
}
