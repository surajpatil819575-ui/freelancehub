export type MilestoneStatus = 'PENDING' | 'IN_PROGRESS' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';

export interface MilestoneRequest {
  title: string;
  description?: string;
  amount: number;
  dueDate?: string;
  orderIndex?: number;
}

export interface MilestoneResponse {
  id: number;
  projectId: number;
  title: string;
  description: string;
  amount: number;
  dueDate?: string | null;
  status: MilestoneStatus;
  orderIndex: number;
  submissionNote?: string | null;
  createdAt: string;
}

export type PaymentStatus = 'PENDING' | 'HELD_IN_ESCROW' | 'RELEASED' | 'REFUNDED' | 'FAILED';

export interface CreatePaymentRequest {
  projectId: number;
  milestoneId?: number | null;
  freelancerId: number;
  amount: number;
}

export interface PaymentResponse {
  id: number;
  projectId: number;
  milestoneId?: number | null;
  milestoneStatus?: MilestoneStatus | null;
  companyId: number;
  freelancerId: number;
  amount: number;
  status: PaymentStatus;
  createdAt: string;
  releasedAt?: string | null;
}

export interface CreateReviewRequest {
  revieweeId: number;
  rating: number;
  communication: number;
  quality: number;
  timeliness: number;
  comment?: string;
}

export interface ReviewResponse {
  id: number;
  projectId: number;
  reviewerId: number;
  reviewerName: string;
  revieweeId: number;
  rating: number;
  communication: number;
  quality: number;
  timeliness: number;
  comment: string;
  createdAt: string;
}
