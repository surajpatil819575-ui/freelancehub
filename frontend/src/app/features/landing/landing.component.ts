import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="landing-wrap page-container">
      <!-- Hero Section -->
      <section class="hero bento-card">
        <div class="hero-content">
          <div class="hero-pill font-mono">
            <span class="pulse-dot"></span>
            REVERSE-AUCTION TALENT MARKETPLACE · SPRING BOOT + ANGULAR
          </div>
          <h1 class="hero-title">
            Where Elite <span class="grad-text">Developers</span> &amp;
            <span class="grad-mint">Organizations</span> Ship Together.
          </h1>
          <p class="hero-copy">
            Post technical briefs with structured requirements, evaluate bids with our weighted scoring matrix
            (price, rating, experience &amp; delivery velocity), fund milestone escrow, and collaborate in real time.
          </p>
          <div class="hero-actions">
            <a routerLink="/register" class="btn btn-primary btn-lg">Launch Workspace</a>
            <a routerLink="/login" class="btn btn-secondary btn-lg">Sign In</a>
          </div>
        </div>

        <!-- Interactive Live Scoring Preview Card -->
        <div class="hero-preview bento-card">
          <div class="flex-between mb-3">
            <span class="font-mono text-xs text-cyan">BID SCORING ENGINE · LIVE WEIGHTS</span>
            <span class="tech-pill pill-mint">96.4% Match</span>
          </div>
          <div class="score-preview-list">
            <div class="score-row">
              <div class="flex-between text-sm">
                <span class="fw-600">Aiko Tanaka · Senior Full-Stack</span>
                <span class="font-mono text-mint">0.942</span>
              </div>
              <div class="bar-track"><div class="bar-fill bar-mint" style="width: 94%"></div></div>
            </div>
            <div class="score-row">
              <div class="flex-between text-sm">
                <span class="fw-600">Diego Ramirez · React &amp; Node</span>
                <span class="font-mono text-cyan">0.878</span>
              </div>
              <div class="bar-track"><div class="bar-fill bar-cyan" style="width: 88%"></div></div>
            </div>
            <div class="score-weights font-mono text-xs text-muted mt-3">
              <span>Price 35%</span> · <span>Rating 30%</span> · <span>Delivery 20%</span> · <span>Exp 15%</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Instant Demo Access (DataSeeder accounts) -->
      <section class="mt-6">
        <div class="flex-between mb-3">
          <div>
            <h2 class="section-h">One-Click Demo Personas</h2>
            <p class="text-secondary text-sm">Pre-seeded in your Spring Boot H2 database (password: <code class="tech-pill">password123</code>)</p>
          </div>
        </div>

        <div class="grid-4">
          <button class="demo-card bento-card bento-card-interactive" (click)="demoLogin('nimbus@freelancehub.dev')" [disabled]="busy()">
            <span class="tech-pill pill-cyan">COMPANY</span>
            <h3>Nimbus Logistics</h3>
            <p class="text-secondary text-sm">Priya Menon · Post briefs, score bids, fund escrow &amp; approve milestones.</p>
            <span class="font-mono text-xs text-cyan mt-2">nimbus&#64;freelancehub.dev →</span>
          </button>

          <button class="demo-card bento-card bento-card-interactive" (click)="demoLogin('aiko@freelancehub.dev')" [disabled]="busy()">
            <span class="tech-pill pill-mint">FREELANCER</span>
            <h3>Aiko Tanaka</h3>
            <p class="text-secondary text-sm">Senior Full-Stack · Angular, Spring Boot, PostgreSQL · $55/hr (4.9★)</p>
            <span class="font-mono text-xs text-mint mt-2">aiko&#64;freelancehub.dev →</span>
          </button>

          <button class="demo-card bento-card bento-card-interactive" (click)="demoLogin('diego@freelancehub.dev')" [disabled]="busy()">
            <span class="tech-pill pill-mint">FREELANCER</span>
            <h3>Diego Ramirez</h3>
            <p class="text-secondary text-sm">React &amp; Node Developer · MongoDB, APIs · $38/hr (4.6★)</p>
            <span class="font-mono text-xs text-mint mt-2">diego&#64;freelancehub.dev →</span>
          </button>

          <button class="demo-card bento-card bento-card-interactive" (click)="demoLogin('admin@freelancehub.dev')" [disabled]="busy()">
            <span class="tech-pill pill-amber">ADMIN</span>
            <h3>Platform Admin</h3>
            <p class="text-secondary text-sm">GMV analytics, KYC verifications, suspensions &amp; dispute resolution.</p>
            <span class="font-mono text-xs text-amber mt-2">admin&#64;freelancehub.dev →</span>
          </button>
        </div>
      </section>

      <!-- Bento Feature Grid -->
      <section class="grid-3 mt-6">
        <div class="bento-card">
          <span class="tech-pill">FOR ORGANIZATIONS</span>
          <h3 class="mt-3 mb-2">Smart Reverse Auctions</h3>
          <p class="text-secondary text-sm">
            Define mandatory requirements, technical stacks, and deadlines. Compare incoming bids side-by-side with automatic scoring.
          </p>
        </div>
        <div class="bento-card">
          <span class="tech-pill pill-mint">FOR DEVELOPERS</span>
          <h3 class="mt-3 mb-2">Milestone Escrow &amp; Portfolio</h3>
          <p class="text-secondary text-sm">
            Submit proposals, ship deliverables milestone-by-milestone with guaranteed escrow protection, and build verified ratings.
          </p>
        </div>
        <div class="bento-card">
          <span class="tech-pill pill-cyan">FOR PLATFORM OPS</span>
          <h3 class="mt-3 mb-2">Trust, Chat &amp; Disputes</h3>
          <p class="text-secondary text-sm">
            Built-in messaging threads, instant notifications, verification workflows, and transparent dispute mediation.
          </p>
        </div>
      </section>
    </div>
  `,
  styles: [
    `
      .hero {
        display: grid;
        grid-template-columns: 1.35fr 1fr;
        gap: 28px;
        align-items: center;
        padding: 36px;
        background: radial-gradient(circle at top right, rgba(99, 102, 241, 0.14), transparent 55%),
          var(--bg-surface);
      }
      @media (max-width: 900px) {
        .hero { grid-template-columns: 1fr; padding: 24px; }
      }
      .hero-pill {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 5px 12px;
        border-radius: 999px;
        background: var(--brand-primary-soft);
        color: var(--brand-primary-hover);
        font-size: 0.72rem;
        font-weight: 600;
        margin-bottom: 16px;
      }
      .pulse-dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: var(--accent-mint);
        box-shadow: 0 0 10px var(--accent-mint);
      }
      .hero-title {
        font-size: clamp(1.9rem, 3.4vw, 2.85rem);
        font-weight: 800;
        line-height: 1.12;
      }
      .grad-text {
        background: linear-gradient(90deg, #818cf8, #22d3ee);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .grad-mint {
        background: linear-gradient(90deg, #10b981, #22d3ee);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .hero-copy {
        margin: 16px 0 24px;
        color: var(--text-secondary);
        font-size: 1rem;
        max-width: 560px;
      }
      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }
      .hero-preview {
        background: var(--bg-elevated);
      }
      .score-preview-list {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .bar-track {
        height: 8px;
        border-radius: 999px;
        background: var(--bg-surface-hover);
        margin-top: 6px;
        overflow: hidden;
      }
      .bar-fill {
        height: 100%;
        border-radius: 999px;
      }
      .bar-mint { background: linear-gradient(90deg, #10b981, #34d399); }
      .bar-cyan { background: linear-gradient(90deg, #6366f1, #22d3ee); }
      .section-h {
        font-size: 1.25rem;
        font-weight: 700;
      }
      .demo-card {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
        text-align: left;
        color: var(--text-primary);
      }
      .demo-card h3 {
        font-size: 1.05rem;
        font-weight: 700;
      }
    `,
  ],
})
export class LandingComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly notifications = inject(NotificationService);

  readonly busy = signal(false);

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
