import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FreelancerService } from '../../core/services/freelancer.service';
import { ChatService } from '../../core/services/chat.service';
import { AuthService } from '../../core/services/auth.service';
import { FreelancerSummaryResponse } from '../../core/models/auth.model';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-talent-directory',
  standalone: true,
  imports: [FormsModule, RouterLink, DecimalPipe, AvatarComponent, StatusBadgeComponent, EmptyStateComponent],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Developer Talent Directory</h1>
          <p class="page-subtitle">Scout vetted engineers by stack, availability, hourly rate, and verified track record.</p>
        </div>
      </div>

      <div class="bento-card mb-4">
        <div class="talent-filters">
          <div class="form-field">
            <label class="form-label">Search Name or Headline</label>
            <input class="input" [(ngModel)]="search" placeholder="Aiko, Full-Stack, Rust..." (keyup.enter)="load()" />
          </div>
          <div class="form-field">
            <label class="form-label">Skill</label>
            <input class="input" [(ngModel)]="skill" placeholder="Angular, Spring Boot, React..." (keyup.enter)="load()" />
          </div>
          <div class="form-field">
            <label class="form-label">Availability</label>
            <select class="select" [(ngModel)]="availability" (change)="load()">
              <option value="">Any Availability</option>
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="BUSY">BUSY</option>
              <option value="UNAVAILABLE">UNAVAILABLE</option>
            </select>
          </div>
          <div class="flex-center">
            <button class="btn btn-primary" (click)="load()">Filter</button>
            <button class="btn btn-secondary" (click)="reset()">Reset</button>
          </div>
        </div>
      </div>

      @if (loading()) {
        <div class="grid-3">
          <div class="skeleton" style="height: 220px;"></div>
          <div class="skeleton" style="height: 220px;"></div>
          <div class="skeleton" style="height: 220px;"></div>
        </div>
      } @else if (freelancers().length === 0) {
        <app-empty-state glyph="@" title="No developers found" description="Try adjusting your skill or availability filters." />
      } @else {
        <div class="grid-3">
          @for (f of freelancers(); track f.id) {
            <div class="bento-card bento-card-interactive dev-card">
              <div class="flex-between">
                <div class="flex-center">
                  <app-avatar [name]="f.name" [size]="44" [verified]="true" />
                  <div>
                    <a [routerLink]="['/talent', f.id]" class="fw-700" style="font-size: 1rem;">{{ f.name }}</a>
                    <div class="text-xs text-secondary">{{ f.title || 'Software Engineer' }}</div>
                  </div>
                </div>
                <app-status-badge [status]="f.availability" />
              </div>

              <p class="text-secondary text-sm mt-3 dev-bio">{{ f.bio || 'Available for engineering contracts.' }}</p>

              <div class="flex-wrap mt-3">
                @for (s of f.skills; track s) {
                  <span class="tech-pill">{{ s }}</span>
                }
              </div>

              <div class="dev-metrics font-mono mt-4">
                <span><strong class="text-mint">\${{ f.hourlyRate || 0 }}</strong>/hr</span>
                <span>★ {{ f.ratingAvg | number:'1.1-1' }} ({{ f.ratingCount }})</span>
                <span>{{ f.completedProjects }} shipped</span>
              </div>

              <div class="flex-between mt-3">
                <a [routerLink]="['/talent', f.id]" class="btn btn-secondary btn-sm">View Profile</a>
                @if (auth.currentUser()?.id !== f.id) {
                  <button class="btn btn-primary btn-sm" (click)="messageDev(f.id)">Message</button>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .talent-filters {
        display: grid;
        grid-template-columns: 1.4fr 1fr 1fr auto;
        gap: 12px;
        align-items: end;
      }
      @media (max-width: 900px) { .talent-filters { grid-template-columns: 1fr; } }
      .dev-card { display: flex; flex-direction: column; }
      .dev-bio {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .dev-metrics {
        margin-top: auto;
        padding-top: 14px;
        border-top: 1px solid var(--border-subtle);
        display: flex;
        justify-content: space-between;
        font-size: 0.78rem;
      }
    `,
  ],
})
export class TalentDirectoryComponent implements OnInit {
  private readonly freelancerService = inject(FreelancerService);
  private readonly chatService = inject(ChatService);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  readonly loading = signal(true);
  readonly freelancers = signal<FreelancerSummaryResponse[]>([]);

  search = '';
  skill = '';
  availability = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.freelancerService.search({ search: this.search, skill: this.skill, availability: this.availability }).subscribe({
      next: (list) => {
        this.freelancers.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  reset(): void {
    this.search = '';
    this.skill = '';
    this.availability = '';
    this.load();
  }

  messageDev(userId: number): void {
    this.chatService.start({ otherUserId: userId }).subscribe((conv) => {
      this.router.navigate(['/messages'], { queryParams: { conv: conv.id } });
    });
  }
}
