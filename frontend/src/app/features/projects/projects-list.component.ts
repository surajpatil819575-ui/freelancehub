import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProjectService } from '../../core/services/project.service';
import { ProjectFilters, ProjectResponse } from '../../core/models/project.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';

@Component({
  selector: 'app-projects-list',
  standalone: true,
  imports: [FormsModule, RouterLink, StatusBadgeComponent, EmptyStateComponent, TimeAgoPipe],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Project Marketplace</h1>
          <p class="page-subtitle">Browse open technical briefs, compare budgets, and submit competitive bids.</p>
        </div>
        @if (auth.isCompany()) {
          <a routerLink="/projects/new" class="btn btn-primary">+ Post New Project</a>
        }
      </div>

      <!-- Filter Bar -->
      <div class="bento-card mb-4">
        <div class="filter-grid">
          <div class="form-field">
            <label class="form-label">Search Keywords</label>
            <input
              class="input"
              type="text"
              placeholder="Title, description, Angular, Rust..."
              [(ngModel)]="filters.search"
              (keyup.enter)="load()"
            />
          </div>
          <div class="form-field">
            <label class="form-label">Status</label>
            <select class="select" [(ngModel)]="filters.status" (change)="load()">
              <option value="">All Statuses</option>
              <option value="OPEN">OPEN</option>
              <option value="IN_REVIEW">IN_REVIEW</option>
              <option value="AWARDED">AWARDED</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="DISPUTED">DISPUTED</option>
            </select>
          </div>
          <div class="form-field">
            <label class="form-label">Category</label>
            <input
              class="input"
              type="text"
              placeholder="e.g. Web Development"
              [(ngModel)]="filters.category"
              (keyup.enter)="load()"
            />
          </div>
          <div class="form-field">
            <label class="form-label">Min Budget ($)</label>
            <input class="input font-mono" type="number" [(ngModel)]="filters.minBudget" placeholder="500" />
          </div>
          <div class="form-field">
            <label class="form-label">Max Budget ($)</label>
            <input class="input font-mono" type="number" [(ngModel)]="filters.maxBudget" placeholder="25000" />
          </div>
          <div class="filter-actions">
            <button class="btn btn-primary" (click)="load()">Apply</button>
            <button class="btn btn-secondary" (click)="reset()">Reset</button>
          </div>
        </div>
      </div>

      <!-- Results -->
      @if (loading()) {
        <div class="grid-2">
          <div class="skeleton" style="height: 210px;"></div>
          <div class="skeleton" style="height: 210px;"></div>
        </div>
      } @else if (projects().length === 0) {
        <app-empty-state
          glyph="[]"
          title="No projects match your filters"
          description="Try broadening your search criteria or clearing budget filters."
        >
          <button class="btn btn-secondary" (click)="reset()">Clear Filters</button>
        </app-empty-state>
      } @else {
        <div class="grid-2">
          @for (p of projects(); track p.id) {
            <div class="bento-card bento-card-interactive project-card">
              <div class="flex-between">
                <span class="font-mono text-xs text-cyan">{{ p.category || 'General Engineering' }}</span>
                <app-status-badge [status]="p.status" />
              </div>

              <a [routerLink]="['/projects', p.id]" class="project-title mt-2">{{ p.title }}</a>
              <p class="project-desc text-secondary text-sm">{{ p.description }}</p>

              @if (p.technologies.length) {
                <div class="flex-wrap mt-3">
                  @for (tech of p.technologies; track tech) {
                    <span class="tech-pill">{{ tech }}</span>
                  }
                </div>
              }

              <div class="project-foot mt-4">
                <div>
                  <div class="font-mono text-mint fw-700">\${{ p.budgetMin }} – \${{ p.budgetMax }}</div>
                  <div class="text-xs text-muted">
                    by <a [routerLink]="['/company', p.companyId]" class="text-secondary fw-600">{{ p.companyName }}</a>
                  </div>
                </div>
                <div class="foot-right">
                  <span class="tech-pill pill-neutral">{{ p.bidCount }} bids</span>
                  <span class="text-xs text-muted font-mono">bidding {{ p.biddingDeadline | timeAgo }}</span>
                  <a [routerLink]="['/projects', p.id]" class="btn btn-secondary btn-sm">Inspect →</a>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .filter-grid {
        display: grid;
        grid-template-columns: 1.5fr 1fr 1fr 0.8fr 0.8fr auto;
        gap: 12px;
        align-items: end;
      }
      @media (max-width: 1024px) { .filter-grid { grid-template-columns: repeat(2, 1fr); } }
      @media (max-width: 600px) { .filter-grid { grid-template-columns: 1fr; } }
      .filter-actions { display: flex; gap: 8px; }
      .project-card { display: flex; flex-direction: column; }
      .project-title {
        display: block;
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 1.15rem;
        font-weight: 700;
        color: var(--text-primary);
      }
      .project-title:hover { color: var(--accent-cyan); }
      .project-desc {
        margin: 8px 0 0;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .project-foot {
        margin-top: auto;
        padding-top: 16px;
        border-top: 1px solid var(--border-subtle);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .foot-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    `,
  ],
})
export class ProjectsListComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly projectService = inject(ProjectService);

  readonly loading = signal(true);
  readonly projects = signal<ProjectResponse[]>([]);

  filters: ProjectFilters = {
    status: '',
    category: '',
    search: '',
    minBudget: null,
    maxBudget: null,
  };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.projectService.search(this.filters).subscribe({
      next: (list) => {
        this.projects.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  reset(): void {
    this.filters = { status: '', category: '', search: '', minBudget: null, maxBudget: null };
    this.load();
  }
}
