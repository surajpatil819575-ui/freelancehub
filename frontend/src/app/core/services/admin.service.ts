import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserResponse, VerificationStatus } from '../models/auth.model';
import {
  AnalyticsResponse,
  DisputeResponse,
  RaiseDisputeRequest,
  ResolveDisputeRequest,
} from '../models/admin.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/admin`;

  companies(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(`${this.baseUrl}/companies`);
  }

  freelancers(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(`${this.baseUrl}/freelancers`);
  }

  pendingVerifications(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(`${this.baseUrl}/verifications/pending`);
  }

  setVerification(userId: number, status: VerificationStatus): Observable<UserResponse> {
    return this.http.patch<UserResponse>(`${this.baseUrl}/users/${userId}/verification`, { status });
  }

  toggleSuspend(userId: number): Observable<UserResponse> {
    return this.http.patch<UserResponse>(`${this.baseUrl}/users/${userId}/suspend`, {});
  }

  disputes(): Observable<DisputeResponse[]> {
    return this.http.get<DisputeResponse[]>(`${this.baseUrl}/disputes`);
  }

  resolveDispute(id: number, req: ResolveDisputeRequest): Observable<DisputeResponse> {
    return this.http.patch<DisputeResponse>(`${this.baseUrl}/disputes/${id}/resolve`, req);
  }

  analytics(): Observable<AnalyticsResponse> {
    return this.http.get<AnalyticsResponse>(`${this.baseUrl}/analytics`);
  }
}

@Injectable({ providedIn: 'root' })
export class DisputeService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  raise(projectId: number, req: RaiseDisputeRequest): Observable<DisputeResponse> {
    return this.http.post<DisputeResponse>(`${this.apiUrl}/projects/${projectId}/disputes`, req);
  }
}
