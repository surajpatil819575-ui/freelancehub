import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProjectService } from '../../core/services/project.service';
import { BidService } from '../../core/services/bid.service';
import { MilestoneService } from '../../core/services/milestone.service';
import { PaymentService } from '../../core/services/payment.service';
import { ReviewService } from '../../core/services/review.service';
import { ChatService } from '../../core/services/chat.service';
import { DisputeService } from '../../core/services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { ProjectResponse, ProjectStatus } from '../../core/models/project.model';
import { BidResponse, BidScoreResponse } from '../../core/models/bid.model';
import {
  MilestoneResponse,
  MilestoneStatus,
  PaymentResponse,
  ReviewResponse,
} from '../../core/models/engagement.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';

type DetailTab = 'bids' | 'scores' | 'milestones' | 'escrow' | 'reviews';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    StatusBadgeComponent,
    AvatarComponent,
    TimeAgoPipe,
  ],
  template: `
    <div class="page-container">
      @if (loading()) {
        <div class="skeleton" style="height: 280px;"></div>
      } @else if (project()) {
        <!-- Top Breadcrumb + Actions -->
        <div class="page-header">
          <div>
            <a routerLink="/projects" class="text-cyan text-sm fw-600">← Back to Projects</a>
            <div class="flex-center mt-2 flex-wrap">
              <app-status-badge [status]="project()!.status" />
              <span class="tech-pill pill-neutral">{{ project()!.category || 'Engineering' }}</span>
              <span class="font-mono text-xs text-muted">ID #{{ project()!.id }} · Created {{ project()!.createdAt | timeAgo }}</span>
            </div>
            <h1 class="page-title mt-2">{{ project()!.title }}</h1>
            <p class="page-subtitle">
              Posted by
              <a [routerLink]="['/company', project()!.companyId]" class="text-cyan fw-600">{{ project()!.companyName }}</a>
              · Budget <span class="font-mono text-mint fw-700">\${{ project()!.budgetMin }} – \${{ project()!.budgetMax }}</span>
              · Deadline <span class="font-mono">{{ project()!.deadline | date:'mediumDate' }}</span>
            </p>
          </div>

          <div class="flex-wrap">
            @if (!isOwner()) {
              <button class="btn btn-secondary btn-sm" (click)="messageUser(project()!.companyId)">Message Company</button>
            }
            @if (isParticipantOrAdmin()) {
              <button class="btn btn-danger btn-sm" (click)="disputeOpen.set(true)">Raise Dispute</button>
            }
            @if (isOwner() || auth.isAdmin()) {
              <a [routerLink]="['/projects', project()!.id, 'edit']" class="btn btn-secondary btn-sm">Edit Brief</a>
              <select class="select status-select" [ngModel]="project()!.status" (ngModelChange)="changeProjectStatus($event)">
                @for (st of projectStatuses; track st) {
                  <option [value]="st">{{ st }}</option>
                }
              </select>
              <button class="btn btn-danger btn-sm" (click)="deleteProject()">Delete</button>
            }
          </div>
        </div>

        <!-- Overview Bento -->
        <div class="overview-grid mb-4">
          <div class="bento-card">
            <h3 class="mb-2">Project Specification</h3>
            <p class="text-secondary" style="white-space: pre-line;">{{ project()!.description || 'No description provided.' }}</p>

            @if (project()!.technologies.length) {
              <div class="flex-wrap mt-4">
                @for (t of project()!.technologies; track t) {
                  <span class="tech-pill">{{ t }}</span>
                }
              </div>
            }

            @if (project()!.requirements.length) {
              <div class="mt-4 pt-3" style="border-top: 1px solid var(--border-subtle);">
                <h4 class="text-sm fw-700 mb-2">Requirements Checklist</h4>
                <div class="req-list">
                  @for (r of project()!.requirements; track $index) {
                    <div class="req-item">
                      <span class="tech-pill" [class.pill-amber]="r.mandatory" [class.pill-neutral]="!r.mandatory">
                        {{ r.mandatory ? 'MANDATORY' : 'OPTIONAL' }}
                      </span>
                      <div>
                        <div class="fw-600 text-sm">{{ r.label }}</div>
                        <div class="text-xs text-secondary">{{ r.details }}</div>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          </div>

          <div class="bento-card side-meta">
            <h3 class="mb-3">Brief Telemetry</h3>
            <div class="meta-row">
              <span class="text-secondary text-sm">Bidding Closes</span>
              <span class="font-mono text-sm fw-600">{{ project()!.biddingDeadline | date:'mediumDate' }}</span>
            </div>
            <div class="meta-row">
              <span class="text-secondary text-sm">Target Delivery</span>
              <span class="font-mono text-sm fw-600">{{ project()!.deadline | date:'mediumDate' }}</span>
            </div>
            <div class="meta-row">
              <span class="text-secondary text-sm">Total Bids</span>
              <span class="font-mono text-sm fw-700 text-cyan">{{ bids().length }}</span>
            </div>
            @if (acceptedBid()) {
              <div class="meta-row">
                <span class="text-secondary text-sm">Awarded To</span>
                <a [routerLink]="['/talent', acceptedBid()!.freelancerId]" class="text-mint fw-700 text-sm">
                  {{ acceptedBid()!.freelancerName }}
                </a>
              </div>
            }

            @if (project()!.documents.length) {
              <div class="mt-4 pt-3" style="border-top: 1px solid var(--border-subtle);">
                <div class="text-xs font-mono text-muted mb-2">ATTACHED SPECS</div>
                @for (doc of project()!.documents; track $index) {
                  <div class="doc-row">
                    <span class="text-sm fw-600">{{ doc.name }}</span>
                    <span class="font-mono text-xs text-muted">{{ doc.type }} · {{ doc.sizeKb }} KB</span>
                  </div>
                }
              </div>
            }
          </div>
        </div>

        @if (!workspace && acceptedBid() && isParticipantOrAdmin()) {
          <a class="btn btn-primary mb-3" [routerLink]="['/in-progress', project()!.id]">Open milestones and payments</a>
        }

        <!-- Tabs Navigation -->
        <div class="tab-bar mb-4">
          @if (!workspace) {
          <button class="tab-btn" [class.active]="activeTab() === 'bids'" (click)="activeTab.set('bids')">
            Bids ({{ bids().length }})
          </button>
          <button class="tab-btn" [class.active]="activeTab() === 'scores'" (click)="activeTab.set('scores')">
            Weighted Score Matrix
          </button>
          }
          @if (workspace) {
          <button class="tab-btn" [class.active]="activeTab() === 'milestones'" (click)="activeTab.set('milestones')">
            Milestones ({{ milestones().length }})
          </button>
          }
          @if (workspace && isParticipantOrAdmin()) {
            <button class="tab-btn" [class.active]="activeTab() === 'escrow'" (click)="activeTab.set('escrow')">
              Escrow &amp; Payments ({{ payments().length }})
            </button>
          }
          <button class="tab-btn" [class.active]="activeTab() === 'reviews'" (click)="activeTab.set('reviews')">
            Reviews ({{ reviews().length }})
          </button>
        </div>

        <!-- TAB 1: BIDS -->
        @if (activeTab() === 'bids') {
          <div class="grid-2-asym">
            <div class="bento-card">
              <div class="flex-between mb-3">
                <h3>Submitted Proposals</h3>
                <span class="font-mono text-xs text-muted">Sorted by lowest bid</span>
              </div>
              @if (bids().length === 0) {
                <p class="text-secondary text-sm">No bids placed on this project yet.</p>
              } @else {
                <div class="stack-col">
                  @for (b of bids(); track b.id) {
                    <div class="bid-card" [class.bid-accepted]="b.status === 'ACCEPTED'">
                      <div class="flex-between flex-wrap">
                        <div class="flex-center">
                          <app-avatar [name]="b.freelancerName" [size]="36" />
                          <div>
                            <a [routerLink]="['/talent', b.freelancerId]" class="fw-700">{{ b.freelancerName }}</a>
                            <div class="text-xs text-secondary font-mono">
                              ★ {{ b.freelancerRating ?? 0 | number:'1.1-1' }} ({{ b.freelancerRatingCount ?? 0 }}) · {{ b.createdAt | timeAgo }}
                            </div>
                          </div>
                        </div>
                        <div class="flex-center">
                          @if (b.isLowestPrice) {
                            <span class="tech-pill pill-mint">LOWEST PRICE</span>
                          }
                          <app-status-badge [status]="b.status" />
                        </div>
                      </div>

                      <div class="bid-metrics font-mono mt-3">
                        <span>Quote: <strong class="text-mint">\${{ b.price }}</strong></span>
                        <span>Delivery: <strong class="text-cyan">{{ b.deliveryDays }} days</strong></span>
                      </div>

                      <p class="text-secondary text-sm mt-2">{{ b.proposal || 'No cover note.' }}</p>

                      <div class="flex-wrap mt-3">
                        @if ((isOwner() || auth.isAdmin()) && (b.status === 'SUBMITTED' || b.status === 'SHORTLISTED')) {
                          @if (b.status === 'SUBMITTED') {
                            <button class="btn btn-secondary btn-sm" (click)="shortlistBid(b.id)">Shortlist</button>
                          }
                          <button class="btn btn-mint btn-sm" (click)="acceptBid(b.id)">Accept &amp; Award</button>
                          <button class="btn btn-ghost btn-sm" (click)="messageUser(b.freelancerId)">Message</button>
                        }
                        @if (auth.currentUser()?.id === b.freelancerId && (b.status === 'SUBMITTED' || b.status === 'SHORTLISTED')) {
                          <button class="btn btn-danger btn-sm" (click)="withdrawBid(b.id)">Withdraw Bid</button>
                        }
                      </div>
                    </div>
                  }
                </div>
              }
            </div>

            <!-- Freelancer Submit Bid Panel -->
            <div class="bento-card">
              @if (auth.isFreelancer()) {
                <h3 class="mb-2">Submit Your Proposal</h3>
                @if (hasBid()) {
                  <div class="info-banner pill-mint">
                    You currently have an active bid on this project. You can withdraw it on the left to submit a revised quote.
                  </div>
                } @else if (project()!.status !== 'OPEN') {
                  <div class="info-banner pill-amber">
                    Bidding is closed (Project status: {{ project()!.status }}).
                  </div>
                } @else {
                  <form (ngSubmit)="submitBid()" class="stack-col">
                    <div class="form-field">
                      <label class="form-label">Bid Amount ($ USD)</label>
                      <input class="input font-mono" type="number" min="1" required [(ngModel)]="bidPrice" name="bidPrice" />
                    </div>
                    <div class="form-field">
                      <label class="form-label">Delivery Time (Days)</label>
                      <input class="input font-mono" type="number" min="1" required [(ngModel)]="bidDays" name="bidDays" />
                    </div>
                    <div class="form-field">
                      <label class="form-label">Technical Proposal</label>
                      <textarea class="textarea" [(ngModel)]="bidProposal" name="bidProposal" placeholder="Outline your implementation plan, milestones, and relevant stack experience..."></textarea>
                    </div>
                    <button class="btn btn-primary" type="submit" [disabled]="submittingBid()">
                      {{ submittingBid() ? 'Submitting...' : 'Submit Bid' }}
                    </button>
                  </form>
                }
              } @else {
                <h3>Reverse Auction Guide</h3>
                <p class="text-secondary text-sm mt-2">
                  Companies can shortlist standout engineers, compare normalized weights in the
                  <strong>Weighted Score Matrix</strong>, and accept one winning bid to lock the contract and unlock milestones.
                </p>
              }
            </div>
          </div>
        }

        <!-- TAB 2: WEIGHTED BID SCORING MATRIX -->
        @if (activeTab() === 'scores') {
          <div class="bento-card">
            <div class="flex-between flex-wrap mb-4">
              <div>
                <h3>Weighted Bid Scoring Matrix</h3>
                <p class="text-secondary text-sm">
                  Server-computed ranking: Price (35%) · Rating (30%) · Delivery Speed (20%) · Experience (15%).
                </p>
              </div>
              <span class="tech-pill pill-cyan">/api/projects/{{ project()!.id }}/bids/scores</span>
            </div>

            @if (scores().length === 0) {
              <p class="text-secondary text-sm">No active bids available to score.</p>
            } @else {
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Developer</th>
                      <th>Price (35%)</th>
                      <th>Rating (30%)</th>
                      <th>Exp (15%)</th>
                      <th>Delivery (20%)</th>
                      <th>Total Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (s of scores(); track s.bidId; let idx = $index) {
                      <tr>
                        <td class="font-mono fw-700">#{{ idx + 1 }}</td>
                        <td class="fw-600">{{ s.freelancerName }}</td>
                        <td class="font-mono">{{ (s.priceScore * 100) | number:'1.0-1' }}%</td>
                        <td class="font-mono">{{ (s.ratingScore * 100) | number:'1.0-1' }}%</td>
                        <td class="font-mono">{{ (s.experienceScore * 100) | number:'1.0-1' }}%</td>
                        <td class="font-mono">{{ (s.deliveryScore * 100) | number:'1.0-1' }}%</td>
                        <td>
                          <div class="flex-center">
                            <div class="score-bar-mini"><div class="score-fill" [style.width.%]="s.totalScore * 100"></div></div>
                            <span class="font-mono fw-700 text-mint">{{ (s.totalScore * 100) | number:'1.1-1' }}</span>
                          </div>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        }

        <!-- TAB 3: MILESTONES -->
        @if (activeTab() === 'milestones') {
          <div class="grid-2-asym">
            <div class="bento-card">
              <h3 class="mb-3">Project Milestones</h3>
              @if (milestones().length === 0) {
                <p class="text-secondary text-sm">No milestones defined yet.</p>
              } @else {
                <div class="stack-col">
                  @for (m of milestones(); track m.id) {
                    <div class="bid-card">
                      <div class="flex-between flex-wrap">
                        <div>
                          <span class="font-mono text-xs text-muted">MILESTONE #{{ m.orderIndex + 1 }}</span>
                          <div class="fw-700">{{ m.title }}</div>
                        </div>
                        <div class="flex-center">
                          <span class="font-mono fw-700 text-mint">\${{ m.amount }}</span>
                          <app-status-badge [status]="m.status" />
                        </div>
                      </div>
                      <p class="text-secondary text-sm mt-2">{{ m.description }}</p>
                      @if (m.submissionNote) {
                        <div class="note-box mt-2 text-xs">
                          <strong class="font-mono">DELIVERABLE NOTE:</strong> {{ m.submissionNote }}
                        </div>
                      }

                      <div class="flex-wrap mt-3">
                        @if (isAcceptedFreelancer()) {
                          @if (m.status === 'PENDING') {
                            <button class="btn btn-secondary btn-sm" (click)="setMilestoneStatus(m.id, 'IN_PROGRESS')">Start Work</button>
                          }
                          @if (m.status === 'IN_PROGRESS' || m.status === 'PENDING' || m.status === 'REJECTED') {
                            <button class="btn btn-primary btn-sm" (click)="openSubmitMilestone(m)">Submit Deliverable</button>
                          }
                        }
                        @if (isOwner() || auth.isAdmin()) {
                          @if (m.status === 'SUBMITTED') {
                            <button class="btn btn-mint btn-sm" (click)="setMilestoneStatus(m.id, 'APPROVED')">Approve</button>
                            <button class="btn btn-danger btn-sm" (click)="setMilestoneStatus(m.id, 'REJECTED')">Request Revision</button>
                          }
                          @if (acceptedBid()) {
                            <button class="btn btn-secondary btn-sm" (click)="prefillEscrow(m)">Fund Escrow</button>
                          }
                        }
                      </div>
                    </div>
                  }
                </div>
              }
            </div>

            @if (isOwner() || auth.isAdmin()) {
              <div class="bento-card">
                <h3 class="mb-3">Add Milestone</h3>
                <form (ngSubmit)="createMilestone()" class="stack-col">
                  <div class="form-field">
                    <label class="form-label">Milestone Title *</label>
                    <input class="input" required [(ngModel)]="msTitle" name="msTitle" placeholder="e.g. Live Map & WebSocket Stream" />
                  </div>
                  <div class="form-field">
                    <label class="form-label">Description</label>
                    <textarea class="textarea" [(ngModel)]="msDesc" name="msDesc"></textarea>
                  </div>
                  <div class="grid-2">
                    <div class="form-field">
                      <label class="form-label">Amount ($)</label>
                      <input class="input font-mono" type="number" min="1" required [(ngModel)]="msAmount" name="msAmount" />
                    </div>
                    <div class="form-field">
                      <label class="form-label">Due Date</label>
                      <input class="input font-mono" type="date" [(ngModel)]="msDueDate" name="msDueDate" />
                    </div>
                  </div>
                  <button class="btn btn-primary" type="submit">Create Milestone</button>
                </form>
              </div>
            }
          </div>
        }

        <!-- TAB 4: ESCROW & PAYMENTS -->
        @if (activeTab() === 'escrow' && isParticipantOrAdmin()) {
          <div class="grid-2-asym">
            <div class="bento-card">
              <h3 class="mb-3">Project Escrow Ledger</h3>
              @if (payments().length === 0) {
                <p class="text-secondary text-sm">No escrow payments created for this project yet.</p>
              } @else {
                <div class="table-wrap">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Milestone</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (pay of payments(); track pay.id) {
                        <tr>
                          <td class="font-mono">#{{ pay.id }}</td>
                          <td class="font-mono">{{ pay.milestoneId ? 'MS #' + pay.milestoneId : 'General' }}</td>
                          <td class="font-mono fw-700 text-mint">{{ pay.amount | currency }}</td>
                          <td><app-status-badge [status]="pay.status" /></td>
                          <td>
                            @if ((isOwner() || auth.isAdmin()) && pay.status === 'HELD_IN_ESCROW') {
                              <div class="flex-wrap">
                                <button
                                  class="btn btn-mint btn-sm"
                                  [disabled]="!canReleasePayment(pay)"
                                  [title]="!canReleasePayment(pay) ? 'Approve the milestone before releasing payment' : ''"
                                  (click)="releasePayment(pay.id)"
                                >Release</button>
                                <button class="btn btn-danger btn-sm" (click)="refundPayment(pay.id)">Refund</button>
                              </div>
                              @if (!canReleasePayment(pay)) {
                                <div class="text-xs text-amber mt-1">Approve the milestone before releasing payment</div>
                              }
                            } @else {
                              <span class="text-xs text-muted font-mono">—</span>
                            }
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            </div>

            @if ((isOwner() || auth.isAdmin()) && acceptedBid()) {
              <div class="bento-card">
                <h3 class="mb-2">Fund Escrow</h3>
                <p class="text-xs text-secondary mb-3">
                  Holds funds in escrow for hired freelancer <strong>{{ acceptedBid()!.freelancerName }}</strong>.
                </p>
                <form (ngSubmit)="createPayment()" class="stack-col">
                  <div class="form-field">
                    <label class="form-label">Milestone (Optional)</label>
                    <select class="select" [(ngModel)]="payMilestoneId" name="payMilestoneId">
                      <option [ngValue]="null">General Project Escrow</option>
                      @for (m of milestones(); track m.id) {
                        <option [ngValue]="m.id">{{ m.title }} (\${{ m.amount }})</option>
                      }
                    </select>
                  </div>
                  <div class="form-field">
                    <label class="form-label">Amount ($ USD)</label>
                    <input class="input font-mono" type="number" min="1" required [(ngModel)]="payAmount" name="payAmount" />
                  </div>
                  <button class="btn btn-primary" type="submit">Deposit to Escrow</button>
                </form>
              </div>
            }
          </div>
        }

        <!-- TAB 5: REVIEWS -->
        @if (activeTab() === 'reviews') {
          <div class="grid-2-asym">
            <div class="bento-card">
              <h3 class="mb-3">Project Reviews</h3>
              @if (reviews().length === 0) {
                <p class="text-secondary text-sm">No reviews submitted for this project yet.</p>
              } @else {
                <div class="stack-col">
                  @for (rev of reviews(); track rev.id) {
                    <div class="bid-card">
                      <div class="flex-between">
                        <span class="fw-700">{{ rev.reviewerName }}</span>
                        <span class="tech-pill pill-mint">★ {{ rev.rating }}/5</span>
                      </div>
                      <div class="flex-wrap mt-2 font-mono text-xs text-secondary">
                        <span>Comm: {{ rev.communication }}/5</span>
                        <span>Quality: {{ rev.quality }}/5</span>
                        <span>Timeliness: {{ rev.timeliness }}/5</span>
                      </div>
                      <p class="text-sm mt-2">{{ rev.comment }}</p>
                    </div>
                  }
                </div>
              }
            </div>

            @if (reviewTargetId()) {
              <div class="bento-card">
                <h3 class="mb-3">Leave Engagement Review</h3>
                <form (ngSubmit)="submitReview()" class="stack-col">
                  <div class="grid-2">
                    <div class="form-field">
                      <label class="form-label">Overall (1-5)</label>
                      <input class="input font-mono" type="number" min="1" max="5" [(ngModel)]="revRating" name="revRating" />
                    </div>
                    <div class="form-field">
                      <label class="form-label">Communication (1-5)</label>
                      <input class="input font-mono" type="number" min="1" max="5" [(ngModel)]="revComm" name="revComm" />
                    </div>
                    <div class="form-field">
                      <label class="form-label">Quality (1-5)</label>
                      <input class="input font-mono" type="number" min="1" max="5" [(ngModel)]="revQual" name="revQual" />
                    </div>
                    <div class="form-field">
                      <label class="form-label">Timeliness (1-5)</label>
                      <input class="input font-mono" type="number" min="1" max="5" [(ngModel)]="revTime" name="revTime" />
                    </div>
                  </div>
                  <div class="form-field">
                    <label class="form-label">Feedback Comment</label>
                    <textarea class="textarea" [(ngModel)]="revComment" name="revComment" placeholder="Share how collaboration went..."></textarea>
                  </div>
                  <button class="btn btn-primary" type="submit">Publish Review</button>
                </form>
              </div>
            }
          </div>
        }
      }
    </div>

    <!-- Submit Milestone Modal -->
    @if (submittingMilestone()) {
      <div class="modal-backdrop" (click)="submittingMilestone.set(null)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <h3 class="mb-2">Submit Milestone: {{ submittingMilestone()!.title }}</h3>
          <p class="text-secondary text-sm mb-3">Attach release notes, repo link, or deployment verification details.</p>
          <textarea class="textarea" [(ngModel)]="milestoneNote" placeholder="PR #42 merged, staging preview live at..."></textarea>
          <div class="flex-between mt-4">
            <button class="btn btn-ghost" (click)="submittingMilestone.set(null)">Cancel</button>
            <button class="btn btn-primary" (click)="confirmSubmitMilestone()">Submit Deliverable</button>
          </div>
        </div>
      </div>
    }

    <!-- Raise Dispute Modal -->
    @if (disputeOpen()) {
      <div class="modal-backdrop" (click)="disputeOpen.set(false)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <h3 class="mb-2 text-rose">Raise Formal Project Dispute</h3>
          <p class="text-secondary text-sm mb-3">
            Escalating places the project in <code>DISPUTED</code> status and alerts platform administrators.
          </p>
          <textarea class="textarea" [(ngModel)]="disputeReason" placeholder="Describe the issue clearly..."></textarea>
          <div class="flex-between mt-4">
            <button class="btn btn-ghost" (click)="disputeOpen.set(false)">Cancel</button>
            <button class="btn btn-danger" (click)="submitDispute()" [disabled]="!disputeReason.trim()">Submit Dispute</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .overview-grid { display: grid; grid-template-columns: 1.55fr 1fr; gap: 16px; }
      .grid-2-asym { display: grid; grid-template-columns: 1.45fr 1fr; gap: 16px; align-items: start; }
      @media (max-width: 960px) {
        .overview-grid, .grid-2-asym { grid-template-columns: 1fr; }
      }
      .status-select { width: auto; padding: 6px 10px; font-size: 0.8rem; font-family: 'JetBrains Mono', monospace; }
      .req-list { display: flex; flex-direction: column; gap: 10px; }
      .req-item { display: flex; align-items: flex-start; gap: 10px; }
      .meta-row {
        display: flex;
        justify-content: space-between;
        padding: 9px 0;
        border-bottom: 1px solid var(--border-subtle);
      }
      .doc-row {
        display: flex;
        justify-content: space-between;
        padding: 7px 10px;
        border-radius: 8px;
        background: var(--bg-elevated);
        margin-bottom: 6px;
      }
      .stack-col { display: flex; flex-direction: column; gap: 12px; }
      .bid-card {
        padding: 16px;
        border-radius: 13px;
        background: var(--bg-elevated);
        border: 1px solid var(--border-subtle);
      }
      .bid-accepted { border-color: var(--accent-mint); }
      .bid-metrics { display: flex; gap: 18px; font-size: 0.88rem; }
      .info-banner { padding: 12px 14px; border-radius: 10px; font-size: 0.85rem; }
      .score-bar-mini {
        width: 84px;
        height: 7px;
        border-radius: 999px;
        background: var(--bg-surface-hover);
        overflow: hidden;
      }
      .score-fill { height: 100%; background: linear-gradient(90deg, #6366f1, #10b981); }
      .note-box {
        padding: 8px 10px;
        border-radius: 8px;
        background: var(--bg-surface);
        border-left: 3px solid var(--accent-cyan);
      }
    `,
  ],
})
export class ProjectDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);
  private readonly projectService = inject(ProjectService);
  private readonly bidService = inject(BidService);
  private readonly milestoneService = inject(MilestoneService);
  private readonly paymentService = inject(PaymentService);
  private readonly reviewService = inject(ReviewService);
  private readonly chatService = inject(ChatService);
  private readonly disputeService = inject(DisputeService);
  private readonly toast = inject(ToastService);

  readonly projectStatuses: ProjectStatus[] = [
    'DRAFT',
    'OPEN',
    'IN_REVIEW',
    'AWARDED',
    'IN_PROGRESS',
    'COMPLETED',
    'DISPUTED',
    'CANCELLED',
  ];

  readonly loading = signal(true);
  readonly project = signal<ProjectResponse | null>(null);
  readonly bids = signal<BidResponse[]>([]);
  readonly scores = signal<BidScoreResponse[]>([]);
  readonly milestones = signal<MilestoneResponse[]>([]);
  readonly payments = signal<PaymentResponse[]>([]);
  readonly reviews = signal<ReviewResponse[]>([]);
  readonly hasBid = signal(false);
  readonly activeTab = signal<DetailTab>('bids');

  readonly submittingBid = signal(false);
  bidPrice = 3000;
  bidDays = 14;
  bidProposal = '';

  msTitle = '';
  msDesc = '';
  msAmount = 1000;
  msDueDate = '';

  payMilestoneId: number | null = null;
  payAmount = 1000;

  revRating = 5;
  revComm = 5;
  revQual = 5;
  revTime = 5;
  revComment = '';

  readonly submittingMilestone = signal<MilestoneResponse | null>(null);
  milestoneNote = '';

  readonly disputeOpen = signal(false);
  disputeReason = '';

  readonly workspace = !!this.route.snapshot.data['workspace'];

  readonly acceptedBid = computed(() => this.bids().find((b) => b.status === 'ACCEPTED') || null);
  readonly isOwner = computed(() => {
    const p = this.project();
    const u = this.auth.currentUser();
    return !!p && !!u && p.companyId === u.id;
  });
  readonly isAcceptedFreelancer = computed(() => {
    const acc = this.acceptedBid();
    const u = this.auth.currentUser();
    return !!acc && !!u && acc.freelancerId === u.id;
  });
  readonly isParticipantOrAdmin = computed(
    () => this.isOwner() || this.isAcceptedFreelancer() || this.auth.isAdmin()
  );
  readonly reviewTargetId = computed<number | null>(() => {
    const acc = this.acceptedBid();
    const p = this.project();
    if (!acc || !p) return null;
    if (this.isOwner()) return acc.freelancerId;
    if (this.isAcceptedFreelancer()) return p.companyId;
    return null;
  });

  ngOnInit(): void {
    if (this.workspace) this.activeTab.set('milestones');
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadAll(id);
  }

  loadAll(projectId: number): void {
    this.loading.set(true);
    this.projectService.getById(projectId).subscribe({
      next: (p) => {
        this.project.set(p);
        this.loading.set(false);
        this.loadBids(projectId);
        this.loadReviews(projectId);
      },
      error: () => this.loading.set(false),
    });
  }

  loadBids(projectId: number): void {
    this.bidService.byProject(projectId).subscribe({
      next: (list) => {
        this.bids.set(list);
        if (!this.workspace) return;
        if (!this.isParticipantOrAdmin()) {
          this.router.navigate(['/projects', projectId]);
          return;
        }
        this.loadMilestones(projectId);
        this.loadPayments(projectId);
      },
    });
    this.bidService.scores(projectId).subscribe({ next: (s) => this.scores.set(s), error: () => {} });
    const u = this.auth.currentUser();
    if (u?.role === 'FREELANCER') {
      this.bidService.hasBid(projectId, u.id).subscribe({ next: (r) => this.hasBid.set(r.hasBid), error: () => {} });
    }
  }

  loadMilestones(projectId: number): void {
    this.milestoneService.byProject(projectId).subscribe({ next: (m) => this.milestones.set(m) });
  }

  loadPayments(projectId: number): void {
    this.paymentService.byProject(projectId).subscribe({ next: (p) => this.payments.set(p), error: () => {} });
  }

  loadReviews(projectId: number): void {
    this.reviewService.byProject(projectId).subscribe({ next: (r) => this.reviews.set(r), error: () => {} });
  }

  changeProjectStatus(status: ProjectStatus): void {
    const p = this.project();
    if (!p) return;
    this.projectService.updateStatus(p.id, status).subscribe((updated) => {
      this.project.set(updated);
      this.toast.success('Status Updated', `Project is now ${updated.status}`);
    });
  }

  deleteProject(): void {
    const p = this.project();
    if (!p || !confirm(`Delete "${p.title}"?`)) return;
    this.projectService.delete(p.id).subscribe(() => {
      this.toast.success('Project Deleted');
      this.router.navigate(['/projects']);
    });
  }

  submitBid(): void {
    const p = this.project();
    if (!p) return;
    this.submittingBid.set(true);
    this.bidService
      .submit(p.id, { price: this.bidPrice, deliveryDays: this.bidDays, proposal: this.bidProposal })
      .subscribe({
        next: () => {
          this.submittingBid.set(false);
          this.hasBid.set(true);
          this.bidProposal = '';
          this.toast.success('Bid Submitted', 'The company has been notified.');
          this.loadBids(p.id);
        },
        error: () => this.submittingBid.set(false),
      });
  }

  withdrawBid(bidId: number): void {
    this.bidService.withdraw(bidId).subscribe(() => {
      this.hasBid.set(false);
      this.toast.info('Bid Withdrawn');
      this.loadBids(this.project()!.id);
    });
  }

  shortlistBid(bidId: number): void {
    this.bidService.shortlist(bidId).subscribe(() => {
      this.toast.success('Bid Shortlisted');
      this.loadBids(this.project()!.id);
    });
  }

  acceptBid(bidId: number): void {
    this.bidService.accept(bidId).subscribe(() => {
      this.toast.success('Bid Accepted & Project Awarded!');
      this.router.navigate(['/in-progress', this.project()!.id]);
    });
  }

  createMilestone(): void {
    const p = this.project();
    if (!p || !this.msTitle.trim()) return;
    this.milestoneService
      .create(p.id, {
        title: this.msTitle.trim(),
        description: this.msDesc,
        amount: this.msAmount,
        dueDate: this.msDueDate ? new Date(`${this.msDueDate}T23:59:00Z`).toISOString() : undefined,
      })
      .subscribe(() => {
        this.msTitle = '';
        this.msDesc = '';
        this.toast.success('Milestone Created');
        this.loadMilestones(p.id);
      });
  }

  setMilestoneStatus(id: number, status: MilestoneStatus): void {
    this.milestoneService.updateStatus(id, status).subscribe(() => {
      this.toast.success('Milestone Updated', status);
      this.loadMilestones(this.project()!.id);
      if (status === 'APPROVED') {
        this.loadPayments(this.project()!.id);
      }
    });
  }

  openSubmitMilestone(m: MilestoneResponse): void {
    this.submittingMilestone.set(m);
    this.milestoneNote = '';
  }

  confirmSubmitMilestone(): void {
    const m = this.submittingMilestone();
    if (!m) return;
    this.milestoneService.submit(m.id, this.milestoneNote).subscribe(() => {
      this.submittingMilestone.set(null);
      this.toast.success('Deliverable Submitted', 'Awaiting company approval.');
      this.loadMilestones(this.project()!.id);
    });
  }

  prefillEscrow(m: MilestoneResponse): void {
    this.payMilestoneId = m.id;
    this.payAmount = m.amount;
    this.activeTab.set('escrow');
  }

  createPayment(): void {
    const p = this.project();
    const acc = this.acceptedBid();
    if (!p || !acc) return;
    this.paymentService
      .create({
        projectId: p.id,
        milestoneId: this.payMilestoneId,
        freelancerId: acc.freelancerId,
        amount: this.payAmount,
      })
      .subscribe(() => {
        this.toast.success('Escrow Funded', `$${this.payAmount} held in escrow`);
        this.loadPayments(p.id);
      });
  }

  canReleasePayment(pay: PaymentResponse): boolean {
    return !pay.milestoneId || pay.milestoneStatus === 'APPROVED';
  }

  releasePayment(id: number): void {
    this.paymentService.release(id).subscribe(() => {
      this.toast.success('Payment Released', 'Payment marked as released (demo).');
      this.loadPayments(this.project()!.id);
    });
  }

  refundPayment(id: number): void {
    this.paymentService.refund(id).subscribe(() => {
      this.toast.info('Payment Refunded');
      this.loadPayments(this.project()!.id);
    });
  }

  submitReview(): void {
    const p = this.project();
    const target = this.reviewTargetId();
    if (!p || !target) return;
    this.reviewService
      .create(p.id, {
        revieweeId: target,
        rating: this.revRating,
        communication: this.revComm,
        quality: this.revQual,
        timeliness: this.revTime,
        comment: this.revComment,
      })
      .subscribe(() => {
        this.revComment = '';
        this.toast.success('Review Published');
        this.loadReviews(p.id);
      });
  }

  submitDispute(): void {
    const p = this.project();
    if (!p || !this.disputeReason.trim()) return;
    this.disputeService.raise(p.id, { reason: this.disputeReason.trim() }).subscribe(() => {
      this.disputeOpen.set(false);
      this.disputeReason = '';
      this.toast.warning('Dispute Raised', 'Platform admins will review this case.');
      this.loadAll(p.id);
    });
  }

  messageUser(otherUserId: number): void {
    const p = this.project();
    this.chatService.start({ otherUserId, projectId: p?.id }).subscribe((conv) => {
      this.router.navigate(['/messages'], { queryParams: { conv: conv.id } });
    });
  }
}
