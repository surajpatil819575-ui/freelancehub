import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { ToastService } from '../../core/services/toast.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page page-container">
      <div class="auth-card bento-card">
        <div class="auth-head">
          <span class="tech-pill">AUTHENTICATION</span>
          <h1 class="mt-3">Sign in to FreelanceHub</h1>
          <p class="text-secondary text-sm mt-1">Access projects, bids, milestones, escrow (demo) &amp; messaging.</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form">
          <div class="form-field">
            <label class="form-label">Email Address</label>
            <input class="input" type="email" formControlName="email" placeholder="you@company.dev" />
          </div>

          <div class="form-field">
            <label class="form-label">Password</label>
            <input class="input" type="password" formControlName="password" placeholder="••••••••" />
          </div>

          <button class="btn btn-primary btn-lg" type="submit" [disabled]="form.invalid || loading()">
            {{ loading() ? 'Authenticating...' : 'Sign In' }}
          </button>
        </form>

        @if (!isProduction) {
          <div class="demo-strip mt-4">
            <div class="text-xs font-mono text-muted mb-2">LOCAL DEV DEMO ACCOUNTS (password123)</div>
            <div class="flex-wrap">
              <button type="button" class="btn btn-secondary btn-sm" (click)="fill('nimbus@freelancehub.dev')">Company</button>
              <button type="button" class="btn btn-secondary btn-sm" (click)="fill('aiko@freelancehub.dev')">Aiko (Dev)</button>
              <button type="button" class="btn btn-secondary btn-sm" (click)="fill('diego@freelancehub.dev')">Diego (Dev)</button>
              <button type="button" class="btn btn-secondary btn-sm" (click)="fill('admin@freelancehub.dev')">Admin</button>
            </div>
          </div>
        }

        <p class="text-center text-secondary text-sm mt-4">
          New to FreelanceHub? <a routerLink="/register" class="text-cyan fw-600">Create an account</a>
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
        max-width: 440px;
        padding: var(--space-8);
      }
      @media (max-width: 520px) {
        .auth-card { padding: var(--space-5); }
      }
      .auth-form {
        display: flex;
        flex-direction: column;
        gap: 16px;
        margin-top: 20px;
      }
      .demo-strip {
        padding-top: 16px;
        border-top: 1px solid var(--border-subtle);
      }
      .text-center { text-align: center; }
    `,
  ],
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  private readonly notifications = inject(NotificationService);

  readonly isProduction = environment.production;
  readonly loading = signal(false);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  fill(email: string): void {
    this.form.patchValue({ email, password: 'password123' });
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.notifications.refreshUnreadCount();
        this.toast.success('Signed In', `Welcome back, ${res.user.name}`);
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard';
        this.router.navigateByUrl(returnUrl);
      },
      error: () => this.loading.set(false),
    });
  }
}
