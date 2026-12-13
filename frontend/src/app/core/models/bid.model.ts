export type BidStatus = 'SUBMITTED' | 'SHORTLISTED' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';

export interface SubmitBidRequest {
  price: number;
  deliveryDays: number;
  proposal?: string;
}

export interface BidResponse {
  id: number;
  projectId: number;
  freelancerId: number;
  freelancerName: string;
  freelancerRating?: number | null;
  freelancerRatingCount?: number | null;
  price: number;
  deliveryDays: number;
  proposal: string;
  status: BidStatus;
  isLowestPrice: boolean;
  createdAt: string;
}

export interface BidScoreResponse {
  bidId: number;
  freelancerId: number;
  freelancerName: string;
  priceScore: number;
  ratingScore: number;
  experienceScore: number;
  deliveryScore: number;
  totalScore: number;
}
