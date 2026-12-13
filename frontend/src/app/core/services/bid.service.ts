import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BidResponse, BidScoreResponse, SubmitBidRequest } from '../models/bid.model';

@Injectable({ providedIn: 'root' })
export class BidService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  byProject(projectId: number): Observable<BidResponse[]> {
    return this.http.get<BidResponse[]>(`${this.apiUrl}/projects/${projectId}/bids`);
  }

  scores(projectId: number): Observable<BidScoreResponse[]> {
    return this.http.get<BidScoreResponse[]>(`${this.apiUrl}/projects/${projectId}/bids/scores`);
  }

  hasBid(projectId: number, freelancerId: number): Observable<{ hasBid: boolean }> {
    const params = new HttpParams().set('freelancerId', String(freelancerId));
    return this.http.get<{ hasBid: boolean }>(`${this.apiUrl}/projects/${projectId}/bids/has-bid`, { params });
  }

  byFreelancer(freelancerId: number): Observable<BidResponse[]> {
    return this.http.get<BidResponse[]>(`${this.apiUrl}/freelancers/${freelancerId}/bids`);
  }

  submit(projectId: number, req: SubmitBidRequest): Observable<BidResponse> {
    return this.http.post<BidResponse>(`${this.apiUrl}/projects/${projectId}/bids`, req);
  }

  withdraw(bidId: number): Observable<BidResponse> {
    return this.http.patch<BidResponse>(`${this.apiUrl}/bids/${bidId}/withdraw`, {});
  }

  shortlist(bidId: number): Observable<BidResponse> {
    return this.http.patch<BidResponse>(`${this.apiUrl}/bids/${bidId}/shortlist`, {});
  }

  accept(bidId: number): Observable<BidResponse> {
    return this.http.patch<BidResponse>(`${this.apiUrl}/bids/${bidId}/accept`, {});
  }
}
