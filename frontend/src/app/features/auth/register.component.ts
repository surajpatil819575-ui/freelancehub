import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { ToastService } from '../../core/services/toast.service';
import { Role } from '../../core/models/auth.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page page-container">
      <div class="auth-card bento-card">
        <span class="tech-pill pill-mint">ONBOARDING</span>
        <h1 class="mt-3">Create your account</h1>
        <p class="text-secondary text-sm mt-1">Join as an Organization hiring talent or a Developer shipping projects.</p>

        <div class="role-switch mt-4">
          <button
            type="button"
            class="role-opt"
            [class.active]="selectedRole() === 'FREELANCER'"
            (click)="setRole('FREELANCER')"
          >
            <div class="fw-700">Developer</div>
            <div class="text-xs text-secondary">Bid on briefs &amp; get paid</div>
          </button>
          <button
            type="button"
            class="role-opt"
            [class.active]="selectedRole() === 'COMPANY'"
            (click)="setRole('COMPANY')"
          >
            <div class="fw-700">Organization</div>
            <div class="text-xs text-secondary">Post projects &amp; hire</div>
          </button>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form">
          <div class="form-field">
            <label class="form-label">Full Name</label>
            <input class="input" type="text" formControlName="name" placeholder="Ada Lovelace" />
          </div>

          <div class="form-field">
            <label class="form-label">Work Email</label>
            <input class="input" type="email" formControlName="email" placeholder="ada@analytical.io" />
          </div>

          @if (selectedRole() === 'COMPANY') {
            <div class="form-field">
              <label class="form-label">Company / Organization Name</label>
              <input class="input" type="text" formControlName="companyName" placeholder="Analytical Engines Inc." />
            </div>
          } @else {
            <div class="form-field">
              <label class="form-label">Developer Headline / Title</label>
              <input class="input" type="text" formControlName="title" placeholder="Principal Distributed Systems Engineer" />
            </div>
          }

          <div class="form-field">
            <label class="form-label">Password (min 6 chars)</label>
            <input class="input" type="password" formControlName="password" placeholder="••••••••" />
          </div>

          <button class="btn btn-primary btn-lg" type="submit" [disabled]="form.invalid || loading()">
            {{ loading() ? 'Creating Account...' : 'Create Workspace' }}
          </button>
        </form>

        <p class="text-center text-secondary text-sm mt-4">
          Already have an account? <a routerLink="/login" class="text-cyan fw-600">Sign in</a>
        </p>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-page {
        display: grid;
        place-items: center;
        min-height: calc(100vh - 80px);
      }
      .auth-card {
        width: 100%;
        max-width: 470px;
        padding: var(--space-8);
      }
      @media (max-width: 520px) {
        .auth-card { padding: var(--space-5); }
      }
      .role-switch {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      @media (max-width: 440px) {
        .role-switch { grid-template-columns: 1fr; }
      }
      .role-opt {
        padding: var(--space-3);
        border-radius: var(--radius-lg);
        border: 1px solid var(--border-subtle);
        background: var(--bg-elevated);
        color: var(--text-primary);
        text-align: left;
        transition: border-color 0.15s ease, background-color 0.15s ease;
      }
      .role-opt:hover {
        border-color: var(--border-strong);
      }
      .role-opt.active {
        border-color: var(--brand-primary);
        background: var(--brand-primary-soft);
      }
      .auth-form {
        display: flex;
        flex-direction: column;
        gap: 14px;
        margin-top: 18px;
      }
      .text-center { text-align: center; }
    `,
  ],
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly notifications = inject(NotificationService);

  readonly loading = signal(false);
  readonly selectedRole = signal<Role>('FREELANCER');

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    companyName: [''],
    title: [''],
  });

  setRole(role: Role): void {
    this.selectedRole.set(role);
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    const v = this.form.getRawValue();
    this.auth
      .register({
        name: v.name,
        email: v.email,
        password: v.password,
        role: this.selectedRole(),
        companyName: this.selectedRole() === 'COMPANY' ? v.companyName || v.name : undefined,
        title: this.selectedRole() === 'FREELANCER' ? v.title || 'Software Engineer' : undefined,
      })
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          this.notifications.refreshUnreadCount();
          this.toast.success('Account Created', `Welcome to FreelanceHub, ${res.user.name}`);
          this.router.navigate(['/dashboard']);
        },
        error: () => this.loading.set(false),
      });
  }
}
