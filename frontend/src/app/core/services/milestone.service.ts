import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  MilestoneRequest,
  MilestoneResponse,
  MilestoneStatus,
} from '../models/engagement.model';

@Injectable({ providedIn: 'root' })
export class MilestoneService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  byProject(projectId: number): Observable<MilestoneResponse[]> {
    return this.http.get<MilestoneResponse[]>(`${this.apiUrl}/projects/${projectId}/milestones`);
  }

  create(projectId: number, req: MilestoneRequest): Observable<MilestoneResponse> {
    return this.http.post<MilestoneResponse>(`${this.apiUrl}/projects/${projectId}/milestones`, req);
  }

  updateStatus(id: number, status: MilestoneStatus): Observable<MilestoneResponse> {
    return this.http.patch<MilestoneResponse>(`${this.apiUrl}/milestones/${id}/status`, { status });
  }

  submit(id: number, note?: string): Observable<MilestoneResponse> {
    return this.http.post<MilestoneResponse>(`${this.apiUrl}/milestones/${id}/submit`, note ? { note } : {});
  }
}
