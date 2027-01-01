import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../core/services/project.service';
import { ProjectResponse } from '../../core/models/project.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-in-progress',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent, EmptyStateComponent],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">In progress</h1>
          <p class="page-subtitle">Projects where a bid was accepted and you are part of the work.</p>
        </div>
        <a routerLink="/projects" class="btn btn-secondary">Browse Projects</a>
      </div>

      @if (loading()) {
        <div class="grid-2">
          <div class="skeleton" style="height: 120px;"></div>
          <div class="skeleton" style="height: 120px;"></div>
        </div>
      } @else if (projects().length === 0) {
        <app-empty-state
          glyph="[]"
          title="No active projects yet"
          description="Once a bid is accepted, the active project workspace will appear here."
        >
          <a routerLink="/projects" class="btn btn-primary btn-sm">Explore Marketplace</a>
        </app-empty-state>
      } @else {
        <div class="grid-2">
          @for (p of projects(); track p.id) {
            <a class="bento-card bento-card-interactive active-card" [routerLink]="['/in-progress', p.id]">
              <div class="flex-between">
                <span class="font-mono text-xs text-muted">{{ p.category || 'Engineering' }}</span>
                <app-status-badge [status]="p.status" />
              </div>
              <h3 class="active-title mt-2">{{ p.title }}</h3>
              <p class="text-sm text-secondary mt-1">{{ p.companyName }}</p>
              <div class="active-foot mt-4">
                <span class="font-mono text-xs text-muted">Project #{{ p.id }}</span>
                <span class="text-sm fw-600 text-cyan">Open workspace →</span>
              </div>
            </a>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .active-card {
        display: flex;
        flex-direction: column;
      }
      .active-title {
        font-size: 1.1rem;
        font-weight: 700;
        color: var(--text-primary);
      }
      .active-foot {
        margin-top: auto;
        padding-top: var(--space-3);
        border-top: 1px solid var(--border-subtle);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-2);
      }
    `,
  ],
})
export class InProgressComponent {
  readonly projects = signal<ProjectResponse[]>([]);
  readonly loading = signal(true);

  constructor() {
    inject(ProjectService).mine().subscribe({
      next: (list) => { this.projects.set(list); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
