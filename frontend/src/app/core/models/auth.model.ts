export type Role = 'COMPANY' | 'FREELANCER' | 'ADMIN';
export type VerificationStatus = 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
export type Availability = 'AVAILABLE' | 'BUSY' | 'UNAVAILABLE';

export interface UserResponse {
  id: number;
  name: string;
  email: string;
  role: Role;
  verificationStatus: VerificationStatus;
  suspended: boolean;
  companyName?: string | null;
  title?: string | null;
  ratingAvg?: number | null;
  ratingCount?: number | null;
}

export interface AuthResponse {
  token: string;
  user: UserResponse;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: Role;
  companyName?: string;
  title?: string;
}

export interface UpdateProfileRequest {
  name?: string;
  companyName?: string;
  industry?: string;
  website?: string;
  description?: string;
  title?: string;
  bio?: string;
  skills?: string[];
  hourlyRate?: number;
  availability?: Availability | string;
}

export interface FreelancerSummaryResponse {
  id: number;
  name: string;
  title: string;
  bio: string;
  skills: string[];
  hourlyRate: number;
  availability: Availability | string;
  ratingAvg: number;
  ratingCount: number;
  completedProjects: number;
}

export interface PortfolioItemRequest {
  title: string;
  description?: string;
  link?: string;
}
