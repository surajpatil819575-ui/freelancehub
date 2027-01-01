import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { NotificationService } from '../../core/services/notification.service';
import { environment } from '../../../environments/environment';

interface ScoringCriterion {
  label: string;
  weight: number;
  description: string;
  tone: 'indigo' | 'mint' | 'cyan' | 'amber';
}

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="landing-wrap page-container">
      <!-- Hero Section -->
      <section class="hero bento-card">
        <div class="hero-content">
          <div class="hero-eyebrow font-mono">
            <span class="pulse-dot"></span>
            REVERSE-AUCTION FREELANCING MARKETPLACE
          </div>
          <h1 class="hero-title">
            Hire skilled developers through <span class="accent-text">transparent</span> reverse auctions.
          </h1>
          <p class="hero-copy">
            Organizations post technical briefs with budgets and deadlines. Developers submit competitive bids,
            compare on objective weighted criteria, and deliver work milestone-by-milestone with
            escrow (demo) tracking and built-in messaging.
          </p>
          <div class="hero-actions">
            <a routerLink="/register" class="btn btn-primary btn-lg">Create Account</a>
            <a routerLink="/login" class="btn btn-secondary btn-lg">Sign In</a>
          </div>
        </div>

        <!-- Actual Bid Scoring Weights from BidService.java -->
        <aside class="scoring-card" aria-label="Bid scoring weights">
          <div class="flex-between mb-3">
            <span class="font-mono text-xs text-muted">BID SCORING MODEL</span>
            <span class="tech-pill pill-neutral">100% total</span>
          </div>
          <p class="text-xs text-secondary mb-4">
            Every active bid is scored automatically using the platform's weighted evaluation formula.
          </p>

          <div class="criteria-list">
            @for (c of criteria; track c.label) {
              <div class="criterion-row">
                <div class="flex-between text-sm">
                  <span class="fw-600">{{ c.label }}</span>
                  <span class="font-mono fw-700" [class]="'tone-' + c.tone">{{ c.weight }}%</span>
                </div>
                <div class="bar-track" aria-hidden="true">
                  <div class="bar-fill" [class]="'fill-' + c.tone" [style.width.%]="c.weight"></div>
                </div>
                <p class="text-xs text-muted mt-1">{{ c.description }}</p>
              </div>
            }
          </div>
        </aside>
      </section>

      <!-- How It Works -->
      <section class="landing-section">
        <div class="section-head">
          <h2 class="section-h">How FreelanceHub works</h2>
          <p class="text-secondary text-sm">A structured workflow from project brief to completed delivery.</p>
        </div>

        <div class="grid-3">
          <article class="bento-card step-card">
            <span class="step-num font-mono">01</span>
            <h3>Post a structured brief</h3>
            <p class="text-secondary text-sm">
              Define scope, category, technology tags, budget range, and bidding deadline so developers can submit accurate proposals.
            </p>
          </article>

          <article class="bento-card step-card">
            <span class="step-num font-mono">02</span>
            <h3>Compare &amp; award bids</h3>
            <p class="text-secondary text-sm">
              Review bids side-by-side using the weighted scoring model (price, rating, delivery, experience). Shortlist or accept a proposal to award the project.
            </p>
          </article>

          <article class="bento-card step-card">
            <span class="step-num font-mono">03</span>
            <h3>Deliver with escrow (demo)</h3>
            <p class="text-secondary text-sm">
              Track accepted work in the In progress workspace, submit milestones, communicate in direct threads, and simulate escrow (demo) deposits and releases.
            </p>
          </article>
        </div>
      </section>

      <!-- Capabilities -->
      <section class="landing-section">
        <div class="grid-3">
          <div class="bento-card capability-card">
            <span class="tech-pill">FOR ORGANIZATIONS</span>
            <h3>Structured hiring</h3>
            <p class="text-secondary text-sm">
              Publish briefs, evaluate incoming bids with consistent weights, browse the developer directory, and approve milestone submissions.
            </p>
          </div>
          <div class="bento-card capability-card">
            <span class="tech-pill pill-mint">FOR DEVELOPERS</span>
            <h3>Competitive bidding</h3>
            <p class="text-secondary text-sm">
              Filter open briefs by budget, category, or keywords. Manage your submitted proposals, track delivery status, and build verified ratings.
            </p>
          </div>
          <div class="bento-card capability-card">
            <span class="tech-pill pill-neutral">FOR PLATFORM OPS</span>
            <h3>Messaging, reviews &amp; moderation</h3>
            <p class="text-secondary text-sm">
              Includes direct messaging, notifications, account verification workflows, dispute resolution, and simulated escrow (demo) records.
            </p>
          </div>
        </div>
      </section>

      <!-- Local Development Demo Access (hidden in production builds) -->
      @if (!isProduction) {
        <section class="landing-section">
          <div class="section-head">
            <h2 class="section-h">Local Dev Demo Accounts</h2>
            <p class="text-secondary text-sm">
              Visible only in local development builds (password: <code class="tech-pill">password123</code>).
            </p>
          </div>

          <div class="grid-4">
            <button type="button" class="demo-card bento-card bento-card-interactive" (click)="demoLogin('nimbus@freelancehub.dev')" [disabled]="busy()">
              <span class="tech-pill pill-cyan">COMPANY</span>
              <h3>Nimbus Logistics</h3>
              <p class="text-secondary text-sm">Post briefs, score bids, manage escrow (demo), and review milestones.</p>
              <span class="font-mono text-xs text-cyan mt-2">nimbus&#64;freelancehub.dev →</span>
            </button>

            <button type="button" class="demo-card bento-card bento-card-interactive" (click)="demoLogin('aiko@freelancehub.dev')" [disabled]="busy()">
              <span class="tech-pill pill-mint">FREELANCER</span>
              <h3>Aiko Tanaka</h3>
              <p class="text-secondary text-sm">Browse open briefs, place bids, and submit milestones.</p>
              <span class="font-mono text-xs text-mint mt-2">aiko&#64;freelancehub.dev →</span>
            </button>

            <button type="button" class="demo-card bento-card bento-card-interactive" (click)="demoLogin('diego@freelancehub.dev')" [disabled]="busy()">
              <span class="tech-pill pill-mint">FREELANCER</span>
              <h3>Diego Ramirez</h3>
              <p class="text-secondary text-sm">Compare competing proposals and manage active projects.</p>
              <span class="font-mono text-xs text-mint mt-2">diego&#64;freelancehub.dev →</span>
            </button>

            <button type="button" class="demo-card bento-card bento-card-interactive" (click)="demoLogin('admin@freelancehub.dev')" [disabled]="busy()">
              <span class="tech-pill pill-amber">ADMIN</span>
              <h3>Platform Admin</h3>
              <p class="text-secondary text-sm">Review verifications, manage accounts, and resolve disputes.</p>
              <span class="font-mono text-xs text-amber mt-2">admin&#64;freelancehub.dev →</span>
            </button>
          </div>
        </section>
      }
    </div>
  `,
  styles: [
    `
      .landing-wrap {
        display: flex;
        flex-direction: column;
        gap: var(--space-10);
      }
      .hero {
        display: grid;
        grid-template-columns: 1.25fr 1fr;
        gap: var(--space-8);
        align-items: center;
        padding: var(--space-10);
        background:
          radial-gradient(circle at top right, var(--brand-primary-soft), transparent 55%),
          var(--bg-surface);
      }
      .hero-eyebrow {
        display: inline-flex;
        align-items: center;
        gap: var(--space-2);
        padding: 5px 12px;
        border-radius: var(--radius-pill);
        background: var(--brand-primary-soft);
        color: var(--brand-primary-hover);
        border: 1px solid var(--brand-primary-border);
        font-size: 0.7rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        margin-bottom: var(--space-5);
      }
      .pulse-dot {
        width: 7px;
        height: 7px;
        border-radius: var(--radius-pill);
        background: var(--accent-mint);
        flex-shrink: 0;
      }
      .hero-title {
        font-size: clamp(1.95rem, 3.6vw, 2.9rem);
        font-weight: 800;
        line-height: 1.12;
        letter-spacing: -0.03em;
      }
      .accent-text {
        color: var(--brand-primary-hover);
      }
      .hero-copy {
        margin: var(--space-4) 0 var(--space-6);
        color: var(--text-secondary);
        font-size: 1rem;
        line-height: 1.65;
        max-width: 540px;
      }
      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-3);
      }
      .scoring-card {
        background: var(--bg-elevated);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-xl);
        padding: var(--space-6);
      }
      .criteria-list {
        display: flex;
        flex-direction: column;
        gap: var(--space-4);
      }
      .bar-track {
        height: 6px;
        border-radius: var(--radius-pill);
        background: var(--bg-surface-hover);
        margin-top: 6px;
        overflow: hidden;
      }
      .bar-fill {
        height: 100%;
        border-radius: var(--radius-pill);
      }
      .fill-indigo { background: var(--brand-primary); }
      .fill-mint { background: var(--accent-mint); }
      .fill-cyan { background: var(--accent-cyan); }
      .fill-amber { background: var(--accent-amber); }
      .tone-indigo { color: var(--brand-primary-hover); }
      .tone-mint { color: var(--accent-mint); }
      .tone-cyan { color: var(--accent-cyan); }
      .tone-amber { color: var(--accent-amber); }
      .landing-section {
        display: flex;
        flex-direction: column;
        gap: var(--space-5);
      }
      .section-head {
        display: flex;
        flex-direction: column;
        gap: var(--space-1);
      }
      .section-h {
        font-size: 1.35rem;
        font-weight: 700;
      }
      .step-card,
      .capability-card {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-2);
      }
      .step-num {
        font-size: 0.78rem;
        font-weight: 700;
        color: var(--brand-primary-hover);
        padding: 3px 9px;
        border-radius: var(--radius-sm);
        background: var(--brand-primary-soft);
        border: 1px solid var(--brand-primary-border);
      }
      .step-card h3,
      .capability-card h3,
      .demo-card h3 {
        font-size: 1.05rem;
        font-weight: 700;
        margin-top: var(--space-1);
      }
      .step-card p,
      .capability-card p,
      .demo-card p {
        margin: 0;
        line-height: 1.6;
      }
      .demo-card {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-2);
        text-align: left;
        color: var(--text-primary);
      }
      @media (max-width: 960px) {
        .hero {
          grid-template-columns: 1fr;
          padding: var(--space-6);
          gap: var(--space-6);
        }
      }
      @media (max-width: 680px) {
        .landing-wrap { gap: var(--space-8); }
        .hero-actions .btn { width: 100%; }
      }
    `,
  ],
})
export class LandingComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly notifications = inject(NotificationService);

  readonly isProduction = environment.production;
  readonly busy = signal(false);

  // Matches weights in backend/src/main/java/com/freelancehub/bid/BidService.java
  readonly criteria: ScoringCriterion[] = [
    {
      label: 'Price',
      weight: 35,
      description: 'Inverse-normalized across active bids — lower quote scores higher.',
      tone: 'indigo',
    },
    {
      label: 'Rating',
      weight: 30,
      description: 'Developer average rating divided by 5.0.',
      tone: 'mint',
    },
    {
      label: 'Delivery',
      weight: 20,
      description: 'Inverse-normalized delivery days — faster turnaround scores higher.',
      tone: 'cyan',
    },
    {
      label: 'Experience',
      weight: 15,
      description: 'Completed projects relative to the highest count among bidders.',
      tone: 'amber',
    },
  ];

  demoLogin(email: string): void {
    this.busy.set(true);
    this.auth.login({ email, password: 'password123' }).subscribe({
      next: (res) => {
        this.busy.set(false);
        this.notifications.refreshUnreadCount();
        this.toast.success(`Welcome back, ${res.user.name}`, `Signed in as ${res.user.role}`);
        this.router.navigate(['/dashboard']);
      },
      error: () => this.busy.set(false),
    });
  }
}
