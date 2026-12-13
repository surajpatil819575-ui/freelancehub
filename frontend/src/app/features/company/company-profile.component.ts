import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CompanyService } from '../../core/services/company.service';
import { ReviewService } from '../../core/services/review.service';
import { ChatService } from '../../core/services/chat.service';
import { AuthService } from '../../core/services/auth.service';
import { UserResponse } from '../../core/models/auth.model';
import { ProjectResponse } from '../../core/models/project.model';
import { ReviewResponse } from '../../core/models/engagement.model';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-company-profile',
  standalone: true,
  imports: [RouterLink, AvatarComponent, StatusBadgeComponent],
  template: `
    <div class="page-container">
      <a routerLink="/projects" class="text-cyan text-sm fw-600">← Back to Projects</a>

      @if (loading()) {
        <div class="skeleton mt-4" style="height: 220px;"></div>
      } @else if (company()) {
        <div class="bento-card mt-3">
          <div class="flex-between flex-wrap">
            <div class="flex-center" style="gap: 16px;">
              <app-avatar
                [name]="company()!.companyName || company()!.name"
                [size]="64"
                [verified]="company()!.verificationStatus === 'VERIFIED'"
              />
              <div>
                <div class="flex-center flex-wrap">
                  <h1 class="page-title" style="font-size: 1.55rem;">{{ company()!.companyName || company()!.name }}</h1>
                  <app-status-badge [status]="company()!.verificationStatus" />
                </div>
                <p class="text-secondary mt-1">Contact: {{ company()!.name }} · {{ company()!.email }}</p>
              </div>
            </div>
            @if (auth.currentUser()?.id !== company()!.id) {
              <button class="btn btn-primary" (click)="messageCompany()">Message Organization</button>
            } @else {
              <a routerLink="/profile" class="btn btn-secondary">Edit Organization Profile</a>
            }
          </div>
        </div>

        <div class="grid-2 mt-4">
          <div class="bento-card">
            <h3 class="mb-3">Posted Projects ({{ projects().length }})</h3>
            @if (projects().length === 0) {
              <p class="text-secondary text-sm">No projects posted yet.</p>
            } @else {
              <div class="stack-col">
                @for (p of projects(); track p.id) {
                  <a [routerLink]="['/projects', p.id]" class="proj-row">
                    <div>
                      <div class="fw-700">{{ p.title }}</div>
                      <div class="text-xs text-muted font-mono">\${{ p.budgetMin }} - \${{ p.budgetMax }} · {{ p.bidCount }} bids</div>
                    </div>
                    <app-status-badge [status]="p.status" />
                  </a>
                }
              </div>
            }
          </div>

          <div class="bento-card">
            <h3 class="mb-3">Freelancer Reviews ({{ reviews().length }})</h3>
            @if (reviews().length === 0) {
              <p class="text-secondary text-sm">No reviews yet.</p>
            } @else {
              <div class="stack-col">
                @for (r of reviews(); track r.id) {
                  <div class="proj-row" style="flex-direction: column; align-items: stretch;">
                    <div class="flex-between">
                      <span class="fw-700">{{ r.reviewerName }}</span>
                      <span class="tech-pill pill-mint">★ {{ r.rating }}/5</span>
                    </div>
                    <p class="text-sm text-secondary mt-1">{{ r.comment }}</p>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .stack-col { display: flex; flex-direction: column; gap: 10px; }
      .proj-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 14px;
        border-radius: 12px;
        background: var(--bg-elevated);
        border: 1px solid var(--border-subtle);
      }
    `,
  ],
})
export class CompanyProfileComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly companyService = inject(CompanyService);
  private readonly reviewService = inject(ReviewService);
  private readonly chatService = inject(ChatService);
  readonly auth = inject(AuthService);

  readonly loading = signal(true);
  readonly company = signal<UserResponse | null>(null);
  readonly projects = signal<ProjectResponse[]>([]);
  readonly reviews = signal<ReviewResponse[]>([]);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.companyService.getById(id).subscribe({
      next: (c) => {
        this.company.set(c);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.companyService.getProjects(id).subscribe({ next: (p) => this.projects.set(p), error: () => {} });
    this.reviewService.byUser(id).subscribe({ next: (r) => this.reviews.set(r), error: () => {} });
  }

  messageCompany(): void {
    const c = this.company();
    if (!c) return;
    this.chatService.start({ otherUserId: c.id }).subscribe((conv) => {
      this.router.navigate(['/messages'], { queryParams: { conv: conv.id } });
    });
  }
}
