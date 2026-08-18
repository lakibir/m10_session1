import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Course, CourseDetail, PagedResponse } from '../models/course.model';
import { environment } from '../../environments/environment';

interface V2CourseEnvelope {
  data: Course[];
}

@Injectable({ providedIn: 'root' })
export class CourseService {
  private http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/courses`;

  getAll(page = 1, pageSize = 50) {
    return this.http
      .get<PagedResponse<Course> | V2CourseEnvelope>(this.base, {
        params: {
          page: page.toString(),
          pageSize: pageSize.toString(),
        },
      })
      .pipe(
        map((response) =>
          'items' in response ? response.items : response.data,
        ),
      );
  }

  getById(id: string) {
    return this.http.get<CourseDetail>(`${this.base}/${id}`);
  }

  delete(id: number) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
