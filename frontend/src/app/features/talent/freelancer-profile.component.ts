import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FreelancerService } from '../../core/services/freelancer.service';
import { ReviewService } from '../../core/services/review.service';
import { ChatService } from '../../core/services/chat.service';
import { AuthService } from '../../core/services/auth.service';
import { FreelancerSummaryResponse } from '../../core/models/auth.model';
import { ReviewResponse } from '../../core/models/engagement.model';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';

@Component({
  selector: 'app-freelancer-profile',
  standalone: true,
  imports: [RouterLink, DecimalPipe, AvatarComponent, StatusBadgeComponent, TimeAgoPipe],
  template: `
    <div class="page-container">
      <a routerLink="/talent" class="text-cyan text-sm fw-600">← Back to Talent Directory</a>

      @if (loading()) {
        <div class="skeleton mt-4" style="height: 240px;"></div>
      } @else if (profile()) {
        <div class="bento-card mt-3">
          <div class="flex-between flex-wrap">
            <div class="flex-center" style="gap: 16px;">
              <app-avatar [name]="profile()!.name" [size]="68" [verified]="true" />
              <div>
                <div class="flex-center flex-wrap">
                  <h1 class="page-title" style="font-size: 1.55rem;">{{ profile()!.name }}</h1>
                  <app-status-badge [status]="profile()!.availability" />
                </div>
                <p class="text-secondary mt-1">{{ profile()!.title || 'Software Engineer' }}</p>
              </div>
            </div>

            <div class="flex-wrap">
              @if (auth.currentUser()?.id === profile()!.id) {
                <a routerLink="/profile" class="btn btn-secondary">Edit My Profile</a>
              } @else {
                <button class="btn btn-primary" (click)="messageDev()">Start Conversation</button>
              }
            </div>
          </div>

          <div class="grid-4 mt-6">
            <div class="stat-pill">
              <span class="text-xs font-mono text-muted">HOURLY RATE</span>
              <span class="font-mono fw-700 text-mint" style="font-size: 1.3rem;">\${{ profile()!.hourlyRate || 0 }}/hr</span>
            </div>
            <div class="stat-pill">
              <span class="text-xs font-mono text-muted">RATING</span>
              <span class="font-mono fw-700 text-cyan" style="font-size: 1.3rem;">★ {{ profile()!.ratingAvg | number:'1.1-1' }}</span>
            </div>
            <div class="stat-pill">
              <span class="text-xs font-mono text-muted">REVIEWS</span>
              <span class="font-mono fw-700" style="font-size: 1.3rem;">{{ profile()!.ratingCount }}</span>
            </div>
            <div class="stat-pill">
              <span class="text-xs font-mono text-muted">COMPLETED</span>
              <span class="font-mono fw-700" style="font-size: 1.3rem;">{{ profile()!.completedProjects }}</span>
            </div>
          </div>

          <div class="mt-6">
            <h3 class="mb-2">Engineering Bio</h3>
            <p class="text-secondary">{{ profile()!.bio || 'No bio added yet.' }}</p>
          </div>

          <div class="mt-4">
            <h3 class="mb-2">Core Stack</h3>
            <div class="flex-wrap">
              @for (s of profile()!.skills; track s) {
                <span class="tech-pill">{{ s }}</span>
              }
            </div>
          </div>
        </div>

        <div class="bento-card mt-4">
          <h3 class="mb-3">Client Reviews ({{ reviews().length }})</h3>
          @if (reviews().length === 0) {
            <p class="text-secondary text-sm">No reviews received yet.</p>
          } @else {
            <div class="grid-2">
              @for (r of reviews(); track r.id) {
                <div class="rev-card">
                  <div class="flex-between">
                    <span class="fw-700">{{ r.reviewerName }}</span>
                    <span class="tech-pill pill-mint">★ {{ r.rating }}/5</span>
                  </div>
                  <div class="text-xs font-mono text-muted mt-1">
                    Comm {{ r.communication }}/5 · Quality {{ r.quality }}/5 · Timeliness {{ r.timeliness }}/5 · {{ r.createdAt | timeAgo }}
                  </div>
                  <p class="text-sm text-secondary mt-2">{{ r.comment }}</p>
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .stat-pill {
        padding: 14px;
        border-radius: 12px;
        background: var(--bg-elevated);
        border: 1px solid var(--border-subtle);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .rev-card {
        padding: 14px;
        border-radius: 12px;
        background: var(--bg-elevated);
        border: 1px solid var(--border-subtle);
      }
    `,
  ],
})
export class FreelancerProfileComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly freelancerService = inject(FreelancerService);
  private readonly reviewService = inject(ReviewService);
  private readonly chatService = inject(ChatService);
  readonly auth = inject(AuthService);

  readonly loading = signal(true);
  readonly profile = signal<FreelancerSummaryResponse | null>(null);
  readonly reviews = signal<ReviewResponse[]>([]);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.freelancerService.getById(id).subscribe({
      next: (f) => {
        this.profile.set(f);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.reviewService.byUser(id).subscribe({ next: (r) => this.reviews.set(r), error: () => {} });
  }

  messageDev(): void {
    const p = this.profile();
    if (!p) return;
    this.chatService.start({ otherUserId: p.id }).subscribe((c) => {
      this.router.navigate(['/messages'], { queryParams: { conv: c.id } });
    });
  }
}
