export type ProjectStatus =
  | 'DRAFT'
  | 'OPEN'
  | 'IN_REVIEW'
  | 'AWARDED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'DISPUTED'
  | 'CANCELLED';

export interface RequirementDto {
  label: string;
  details: string;
  mandatory: boolean;
}

export interface DocumentDto {
  name: string;
  sizeKb: number;
  type: string;
}

export interface CreateProjectRequest {
  title: string;
  description?: string;
  category?: string;
  technologies?: string[];
  budgetMin?: number;
  budgetMax?: number;
  deadline?: string;
  biddingDeadline?: string;
  requirements?: RequirementDto[];
  documents?: DocumentDto[];
}

export interface ProjectResponse {
  id: number;
  companyId: number;
  companyName: string;
  title: string;
  description: string;
  category: string;
  technologies: string[];
  budgetMin: number;
  budgetMax: number;
  deadline: string;
  biddingDeadline: string;
  status: ProjectStatus;
  requirements: RequirementDto[];
  documents: DocumentDto[];
  bidCount: number;
  createdAt: string;
}

export interface ProjectFilters {
  status?: string;
  category?: string;
  search?: string;
  minBudget?: number | null;
  maxBudget?: number | null;
}
