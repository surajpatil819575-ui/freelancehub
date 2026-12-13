import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { FreelancerService } from '../../core/services/freelancer.service';
import { CompanyService } from '../../core/services/company.service';
import { ToastService } from '../../core/services/toast.service';
import { Availability } from '../../core/models/auth.model';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-my-profile',
  standalone: true,
  imports: [FormsModule, AvatarComponent, StatusBadgeComponent],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Profile &amp; Workspace Settings</h1>
          <p class="page-subtitle">Manage your identity, skills, availability, organization metadata, and portfolio.</p>
        </div>
      </div>

      @if (auth.currentUser(); as u) {
        <div class="bento-card mb-4 flex-between flex-wrap">
          <div class="flex-center" style="gap: 16px;">
            <app-avatar [name]="u.name" [size]="58" [verified]="u.verificationStatus === 'VERIFIED'" />
            <div>
              <div class="flex-center flex-wrap">
                <h2 style="font-size: 1.3rem;">{{ u.name }}</h2>
                <app-status-badge [status]="u.role" />
                <app-status-badge [status]="u.verificationStatus" />
              </div>
              <div class="text-secondary text-sm font-mono">{{ u.email }} · User ID #{{ u.id }}</div>
            </div>
          </div>
        </div>

        <div class="grid-2">
          <!-- Profile Form -->
          <form (ngSubmit)="saveProfile()" class="bento-card stack-col">
            <h3>General &amp; Role Profile</h3>

            <div class="form-field">
              <label class="form-label">Display Name</label>
              <input class="input" [(ngModel)]="name" name="name" />
            </div>

            @if (u.role === 'COMPANY') {
              <div class="form-field">
                <label class="form-label">Company Name</label>
                <input class="input" [(ngModel)]="companyName" name="companyName" />
              </div>
              <div class="grid-2">
                <div class="form-field">
                  <label class="form-label">Industry</label>
                  <input class="input" [(ngModel)]="industry" name="industry" placeholder="Fintech, Cloud, Logistics..." />
                </div>
                <div class="form-field">
                  <label class="form-label">Website</label>
                  <input class="input" [(ngModel)]="website" name="website" placeholder="https://nimbus.dev" />
                </div>
              </div>
              <div class="form-field">
                <label class="form-label">Organization Description</label>
                <textarea class="textarea" [(ngModel)]="description" name="description"></textarea>
              </div>
            }

            @if (u.role === 'FREELANCER') {
              <div class="form-field">
                <label class="form-label">Headline / Title</label>
                <input class="input" [(ngModel)]="title" name="title" />
              </div>
              <div class="grid-2">
                <div class="form-field">
                  <label class="form-label">Hourly Rate ($/hr)</label>
                  <input class="input font-mono" type="number" [(ngModel)]="hourlyRate" name="hourlyRate" />
                </div>
                <div class="form-field">
                  <label class="form-label">Availability</label>
                  <select class="select" [(ngModel)]="availability" name="availability">
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="BUSY">BUSY</option>
                    <option value="UNAVAILABLE">UNAVAILABLE</option>
                  </select>
                </div>
              </div>
              <div class="form-field">
                <label class="form-label">Engineering Bio</label>
                <textarea class="textarea" [(ngModel)]="bio" name="bio"></textarea>
              </div>
              <div class="form-field">
                <label class="form-label">Skills (comma-separated)</label>
                <input class="input" [(ngModel)]="skillsCsv" name="skillsCsv" placeholder="Angular, Spring Boot, PostgreSQL" />
              </div>
            }

            <button class="btn btn-primary" type="submit" [disabled]="saving()">
              {{ saving() ? 'Saving...' : 'Save Profile Changes' }}
            </button>
          </form>

          <!-- Freelancer Portfolio Manager -->
          @if (u.role === 'FREELANCER') {
            <div class="bento-card stack-col">
              <h3>Add Portfolio Showcase Item</h3>
              <p class="text-xs text-secondary">Publish case studies, live deployments, or open-source links to your profile.</p>
              <form (ngSubmit)="addPortfolio()" class="stack-col">
                <div class="form-field">
                  <label class="form-label">Project Title *</label>
                  <input class="input" required [(ngModel)]="portTitle" name="portTitle" placeholder="Real-Time Telemetry Engine" />
                </div>
                <div class="form-field">
                  <label class="form-label">Live URL / Repo Link</label>
                  <input class="input" [(ngModel)]="portLink" name="portLink" placeholder="https://github.com/..." />
                </div>
                <div class="form-field">
                  <label class="form-label">Description</label>
                  <textarea class="textarea" [(ngModel)]="portDesc" name="portDesc"></textarea>
                </div>
                <button class="btn btn-secondary" type="submit" [disabled]="!portTitle.trim()">Add Portfolio Item</button>
              </form>

              @if (sessionPortfolio().length > 0) {
                <div class="mt-3">
                  <div class="text-xs font-mono text-muted mb-2">RECENTLY ADDED IN SESSION</div>
                  @for (item of sessionPortfolio(); track $index) {
                    <div class="port-row">
                      <div>
                        <div class="fw-600 text-sm">{{ item.title }}</div>
                        <div class="text-xs text-cyan">{{ item.link }}</div>
                      </div>
                    </div>
                  }
                </div>
              }

              <div class="mt-3 pt-3" style="border-top: 1px solid var(--border-subtle);">
                <div class="text-xs font-mono text-muted mb-2">REMOVE PORTFOLIO ITEM BY ID</div>
                <div class="flex-center">
                  <input class="input font-mono" type="number" [(ngModel)]="removePortId" name="removePortId" placeholder="Portfolio Item ID" />
                  <button class="btn btn-danger btn-sm" type="button" (click)="removePortfolio()" [disabled]="!removePortId">Delete</button>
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
      .stack-col { display: flex; flex-direction: column; gap: 14px; }
      .port-row {
        padding: 10px 12px;
        border-radius: 10px;
        background: var(--bg-elevated);
        border: 1px solid var(--border-subtle);
        margin-bottom: 8px;
      }
    `,
  ],
})
export class MyProfileComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly freelancerService = inject(FreelancerService);
  private readonly companyService = inject(CompanyService);
  private readonly toast = inject(ToastService);

  readonly saving = signal(false);
  readonly sessionPortfolio = signal<{ title: string; link: string }[]>([]);

  name = '';
  companyName = '';
  industry = '';
  website = '';
  description = '';

  title = '';
  bio = '';
  hourlyRate = 50;
  availability: Availability = 'AVAILABLE';
  skillsCsv = '';

  portTitle = '';
  portLink = '';
  portDesc = '';
  removePortId: number | null = null;

  ngOnInit(): void {
    const u = this.auth.currentUser();
    if (!u) return;
    this.name = u.name;
    this.companyName = u.companyName || '';
    this.title = u.title || '';

    if (u.role === 'FREELANCER') {
      this.freelancerService.getById(u.id).subscribe((f) => {
        this.title = f.title || '';
        this.bio = f.bio || '';
        this.hourlyRate = f.hourlyRate || 0;
        this.availability = (f.availability as Availability) || 'AVAILABLE';
        this.skillsCsv = (f.skills || []).join(', ');
      });
    } else if (u.role === 'COMPANY') {
      this.companyService.getById(u.id).subscribe((c) => {
        this.companyName = c.companyName || '';
      });
    }
  }

  saveProfile(): void {
    const u = this.auth.currentUser();
    if (!u) return;
    this.saving.set(true);

    const skills = this.skillsCsv
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload =
      u.role === 'COMPANY'
        ? { name: this.name, companyName: this.companyName, industry: this.industry || undefined, website: this.website || undefined, description: this.description || undefined }
        : u.role === 'FREELANCER'
          ? { name: this.name, title: this.title, bio: this.bio, hourlyRate: this.hourlyRate, availability: this.availability, skills }
          : { name: this.name };

    this.auth.updateMe(payload).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success('Profile Saved');
      },
      error: () => this.saving.set(false),
    });
  }

  addPortfolio(): void {
    const u = this.auth.currentUser();
    if (!u || !this.portTitle.trim()) return;
    this.freelancerService
      .addPortfolio(u.id, { title: this.portTitle.trim(), description: this.portDesc, link: this.portLink })
      .subscribe(() => {
        this.sessionPortfolio.update((arr) => [...arr, { title: this.portTitle, link: this.portLink }]);
        this.portTitle = '';
        this.portDesc = '';
        this.portLink = '';
        this.toast.success('Portfolio Item Added');
      });
  }

  removePortfolio(): void {
    const u = this.auth.currentUser();
    if (!u || !this.removePortId) return;
    this.freelancerService.removePortfolio(u.id, this.removePortId).subscribe(() => {
      this.toast.info('Portfolio Item Removed');
      this.removePortId = null;
    });
  }
}
