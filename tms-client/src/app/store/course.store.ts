import { computed, inject } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import { withEntities, setAllEntities, removeEntity } from '@ngrx/signals/entities';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, catchError, concatMap, pipe, tap } from 'rxjs';
import { CourseService } from '../services/course.service';
import { Course } from '../models/course.model';

type CourseState = {
  isLoading: boolean;
  error: string | null;
};

export const CourseStore = signalStore(
  { providedIn: 'root' },
  withState<CourseState>({
    isLoading: false,
    error: null,
  }),
  withEntities<Course>(),
  withComputed((store) => ({
    availableCourses: computed(
      () => store.entities().filter((course) => course.enrollmentCount < course.maxCapacity),
    ),
    atCapacityCourses: computed(
      () => store.entities().filter((course) => course.enrollmentCount >= course.maxCapacity),
    ),
  })),
  withMethods((store, svc = inject(CourseService)) => ({
    loadCourses: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { isLoading: true, error: null })),
        concatMap(() =>
          svc.getAll().pipe(
            tap((courses) => patchState(store, setAllEntities(courses), { isLoading: false })),
            catchError((error: unknown) => {
              const message = error instanceof Error ? error.message : 'Failed to load courses';
              patchState(store, { isLoading: false, error: message });
              return EMPTY;
            }),
          ),
        ),
      ),
    ),
    deleteCourse(id: number) {
      // 1. Take snapshot of current entities BEFORE mutating local state
      const previousSnapshot = store.entities();

      // 2. Instant visual feedback — remove entity immediately from local UI
      patchState(store, removeEntity(id));

      // 3. Dispatch API call to backend server
      svc.delete(id).pipe(
        catchError((err) => {
          // 4. Server rejected request — restore previous snapshot and set error message
          patchState(store, setAllEntities(previousSnapshot));
          patchState(store, {
            error: 'Cannot delete course: active student enrollments exist.',
          });
          return EMPTY;
        }),
      ).subscribe();
    },
  })),
);
