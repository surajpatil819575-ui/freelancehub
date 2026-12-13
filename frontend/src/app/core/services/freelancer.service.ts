import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  FreelancerSummaryResponse,
  PortfolioItemRequest,
  UpdateProfileRequest,
  UserResponse,
} from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class FreelancerService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/freelancers`;

  search(filters: { search?: string; skill?: string; availability?: string } = {}): Observable<FreelancerSummaryResponse[]> {
    let params = new HttpParams();
    if (filters.search) params = params.set('search', filters.search);
    if (filters.skill) params = params.set('skill', filters.skill);
    if (filters.availability) params = params.set('availability', filters.availability);
    return this.http.get<FreelancerSummaryResponse[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<FreelancerSummaryResponse> {
    return this.http.get<FreelancerSummaryResponse>(`${this.baseUrl}/${id}`);
  }

  update(id: number, req: UpdateProfileRequest): Observable<UserResponse> {
    return this.http.put<UserResponse>(`${this.baseUrl}/${id}`, req);
  }

  addPortfolio(id: number, req: PortfolioItemRequest): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/portfolio`, req);
  }

  removePortfolio(id: number, itemId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/portfolio/${itemId}`);
  }
}
