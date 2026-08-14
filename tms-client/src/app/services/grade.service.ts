import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface GradePayload {
  studentId: number;
  courseId: number;
  score: number;
}

export interface GradeResponse {
  id: string;
  success: boolean;
}

@Service()
export class GradeService {
  private http = inject(HttpClient);

  postGrade(payload: GradePayload): Observable<GradeResponse> {
    return this.http.post<GradeResponse>('/api/grades', payload);
  }
}