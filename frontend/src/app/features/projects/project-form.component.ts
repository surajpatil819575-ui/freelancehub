import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProjectService } from '../../core/services/project.service';
import { ToastService } from '../../core/services/toast.service';
import { CreateProjectRequest, DocumentDto, RequirementDto } from '../../core/models/project.model';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <a routerLink="/projects" class="text-cyan text-sm fw-600">← Back to Marketplace</a>
          <h1 class="page-title mt-2">{{ editId() ? 'Edit Project Brief' : 'Post a Technical Brief' }}</h1>
          <p class="page-subtitle">Define budget range, tech stack, mandatory requirements, and specification docs.</p>
        </div>
      </div>

      <form (ngSubmit)="submit()" class="bento-card form-shell">
        <div class="grid-2">
          <div class="form-field">
            <label class="form-label">Project Title *</label>
            <input class="input" required name="title" [(ngModel)]="title" placeholder="e.g. Distributed Payment Gateway & Dashboard" />
          </div>
          <div class="form-field">
            <label class="form-label">Category</label>
            <input class="input" name="category" [(ngModel)]="category" placeholder="Web Development, AI / ML, DevOps..." />
          </div>
        </div>

        <div class="form-field mt-4">
          <label class="form-label">Technical Scope &amp; Description</label>
          <textarea class="textarea" name="description" [(ngModel)]="description" rows="4" placeholder="Describe architecture goals, API integrations, and deliverables..."></textarea>
        </div>

        <div class="grid-4 mt-4">
          <div class="form-field">
            <label class="form-label">Min Budget ($)</label>
            <input class="input font-mono" type="number" name="budgetMin" [(ngModel)]="budgetMin" />
          </div>
          <div class="form-field">
            <label class="form-label">Max Budget ($)</label>
            <input class="input font-mono" type="number" name="budgetMax" [(ngModel)]="budgetMax" />
          </div>
          <div class="form-field">
            <label class="form-label">Project Deadline</label>
            <input class="input font-mono" type="date" name="deadlineDate" [(ngModel)]="deadlineDate" />
          </div>
          <div class="form-field">
            <label class="form-label">Bidding Closes</label>
            <input class="input font-mono" type="date" name="biddingDate" [(ngModel)]="biddingDate" />
          </div>
        </div>

        <!-- Technologies -->
        <div class="mt-4">
          <label class="form-label">Tech Stack Tags</label>
          <div class="flex-center mt-2">
            <input
              class="input"
              name="techInput"
              [(ngModel)]="techInput"
              placeholder="Add technology (e.g. Angular, Spring Boot, Kafka)"
              (keydown.enter)="$event.preventDefault(); addTech()"
            />
            <button type="button" class="btn btn-secondary" (click)="addTech()">Add</button>
          </div>
          <div class="flex-wrap mt-2">
            @for (t of technologies(); track $index) {
              <span class="tech-pill">
                {{ t }}
                <button type="button" class="chip-x" (click)="removeTech($index)">×</button>
              </span>
            }
          </div>
        </div>

        <!-- Requirements Builder -->
        <div class="mt-6 sub-section">
          <div class="flex-between mb-2">
            <div>
              <h3 class="fw-700">Structured Requirements</h3>
              <p class="text-xs text-secondary">Give developers explicit mandatory or optional acceptance criteria.</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" (click)="addRequirement()">+ Add Requirement</button>
          </div>
          @for (req of requirements(); track $index) {
            <div class="sub-row">
              <input class="input" [(ngModel)]="req.label" [name]="'reqLabel' + $index" placeholder="Requirement title" />
              <input class="input" [(ngModel)]="req.details" [name]="'reqDet' + $index" placeholder="Acceptance details" />
              <label class="flex-center text-xs fw-600">
                <input type="checkbox" [(ngModel)]="req.mandatory" [name]="'reqMand' + $index" /> Mandatory
              </label>
              <button type="button" class="btn btn-danger btn-sm" (click)="removeRequirement($index)">Remove</button>
            </div>
          }
        </div>

        <!-- Documents Metadata Builder -->
        <div class="mt-6 sub-section">
          <div class="flex-between mb-2">
            <div>
              <h3 class="fw-700">Specification Documents</h3>
              <p class="text-xs text-secondary">Attach architecture spec metadata (name, size in KB, MIME/type).</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" (click)="addDocument()">+ Add Doc</button>
          </div>
          @for (doc of documents(); track $index) {
            <div class="sub-row">
              <input class="input" [(ngModel)]="doc.name" [name]="'docName' + $index" placeholder="architecture-spec.pdf" />
              <input class="input font-mono" type="number" [(ngModel)]="doc.sizeKb" [name]="'docSize' + $index" placeholder="Size KB" />
              <input class="input font-mono" [(ngModel)]="doc.type" [name]="'docType' + $index" placeholder="PDF / MD" />
              <button type="button" class="btn btn-danger btn-sm" (click)="removeDocument($index)">Remove</button>
            </div>
          }
        </div>

        <div class="flex-between mt-6 pt-4" style="border-top: 1px solid var(--border-subtle);">
          <a routerLink="/projects" class="btn btn-ghost">Cancel</a>
          <button type="submit" class="btn btn-primary btn-lg" [disabled]="saving() || !title.trim()">
            {{ saving() ? 'Saving...' : editId() ? 'Save Changes' : 'Publish Project Brief' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [
    `
      .form-shell { padding: 28px; }
      .chip-x { background: transparent; border: none; color: inherit; font-weight: 700; padding: 0 2px; }
      .sub-section {
        padding: 16px;
        border-radius: 14px;
        background: var(--bg-elevated);
        border: 1px solid var(--border-subtle);
      }
      .sub-row {
        display: grid;
        grid-template-columns: 1fr 1.4fr auto auto;
        gap: 10px;
        align-items: center;
        margin-top: 10px;
      }
      @media (max-width: 800px) { .sub-row { grid-template-columns: 1fr; } }
    `,
  ],
})
export class ProjectFormComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectService = inject(ProjectService);
  private readonly toast = inject(ToastService);

  readonly editId = signal<number | null>(null);
  readonly saving = signal(false);

  title = '';
  category = 'Web Development';
  description = '';
  budgetMin: number | undefined = 2500;
  budgetMax: number | undefined = 6500;
  deadlineDate = this.offsetDate(30);
  biddingDate = this.offsetDate(7);
  techInput = '';

  readonly technologies = signal<string[]>(['Angular', 'Spring Boot']);
  readonly requirements = signal<RequirementDto[]>([]);
  readonly documents = signal<DocumentDto[]>([]);

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.editId.set(id);
      this.projectService.getById(id).subscribe((p) => {
        this.title = p.title;
        this.category = p.category || '';
        this.description = p.description || '';
        this.budgetMin = p.budgetMin;
        this.budgetMax = p.budgetMax;
        this.deadlineDate = p.deadline ? p.deadline.slice(0, 10) : '';
        this.biddingDate = p.biddingDeadline ? p.biddingDeadline.slice(0, 10) : '';
        this.technologies.set([...(p.technologies || [])]);
        this.requirements.set((p.requirements || []).map((r) => ({ ...r })));
        this.documents.set((p.documents || []).map((d) => ({ ...d })));
      });
    }
  }

  addTech(): void {
    const val = this.techInput.trim();
    if (val && !this.technologies().includes(val)) {
      this.technologies.update((arr) => [...arr, val]);
    }
    this.techInput = '';
  }

  removeTech(idx: number): void {
    this.technologies.update((arr) => arr.filter((_, i) => i !== idx));
  }

  addRequirement(): void {
    this.requirements.update((arr) => [...arr, { label: '', details: '', mandatory: true }]);
  }

  removeRequirement(idx: number): void {
    this.requirements.update((arr) => arr.filter((_, i) => i !== idx));
  }

  addDocument(): void {
    this.documents.update((arr) => [...arr, { name: '', sizeKb: 128, type: 'PDF' }]);
  }

  removeDocument(idx: number): void {
    this.documents.update((arr) => arr.filter((_, i) => i !== idx));
  }

  submit(): void {
    if (!this.title.trim()) return;
    this.saving.set(true);
    const payload: CreateProjectRequest = {
      title: this.title.trim(),
      description: this.description,
      category: this.category,
      technologies: this.technologies(),
      budgetMin: this.budgetMin,
      budgetMax: this.budgetMax,
      deadline: this.deadlineDate ? new Date(`${this.deadlineDate}T23:59:00Z`).toISOString() : undefined,
      biddingDeadline: this.biddingDate ? new Date(`${this.biddingDate}T23:59:00Z`).toISOString() : undefined,
      requirements: this.requirements().filter((r) => r.label.trim()),
      documents: this.documents().filter((d) => d.name.trim()),
    };

    const obs = this.editId()
      ? this.projectService.update(this.editId()!, payload)
      : this.projectService.create(payload);

    obs.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.toast.success(this.editId() ? 'Project Updated' : 'Project Published', saved.title);
        this.router.navigate(['/projects', saved.id]);
      },
      error: () => this.saving.set(false),
    });
  }

  private offsetDate(days: number): string {
    const d = new Date(Date.now() + days * 86400000);
    return d.toISOString().slice(0, 10);
  }
}
