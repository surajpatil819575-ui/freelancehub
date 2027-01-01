import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../core/services/project.service';
import { ProjectResponse } from '../../core/models/project.model';

@Component({
  selector: 'app-in-progress',
  standalone: true,
  imports: [RouterLink],
  template: `
    <h1 class="page-title">In progress</h1>
    <p class="page-subtitle mb-4">Projects where a bid was accepted and you are part of the work.</p>
    <div class="stack-col">
      @for (p of projects(); track p.id) {
        <a class="bento-card" [routerLink]="['/in-progress', p.id]">
          <h3>{{ p.title }}</h3>
          <p class="text-sm text-secondary">{{ p.companyName }}, {{ p.status }}</p>
        </a>
      } @empty {
        <p class="text-secondary">{{ loading() ? 'Loading…' : 'No active projects yet.' }}</p>
      }
    </div>
  `,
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
