export type DisputeStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED';

export interface RaiseDisputeRequest {
  reason: string;
}

export interface ResolveDisputeRequest {
  status: DisputeStatus;
  resolutionNote: string;
}

export interface DisputeResponse {
  id: number;
  projectId: number;
  projectTitle: string;
  raisedById: number;
  raisedByName: string;
  reason: string;
  status: DisputeStatus;
  resolutionNote?: string | null;
  createdAt: string;
  resolvedAt?: string | null;
}

export interface AnalyticsResponse {
  totalUsers: number;
  totalCompanies: number;
  totalFreelancers: number;
  totalProjects: number;
  openProjects: number;
  completedProjects: number;
  totalBids: number;
  avgBidsPerProject: number;
  totalGmv: number;
  escrowHeld: number;
  openDisputes: number;
  pendingVerifications: number;
}
