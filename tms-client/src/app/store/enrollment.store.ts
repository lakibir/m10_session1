import { computed, inject } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import { withEntities, setAllEntities, updateEntity } from '@ngrx/signals/entities';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, concatMap, pipe, switchMap, tap, catchError } from 'rxjs';
import { EnrollmentService } from '../services/enrollment.service';
import { LiveSyncService } from '../services/live-sync.service';
import { Enrollment } from '../models/enrollment.model';

type EnrollmentState = {
  isLoading: boolean;
  error: string | null;
};

export const EnrollmentStore = signalStore(
  { providedIn: 'root' },
  withState<EnrollmentState>({
    isLoading: false,
    error: null,
  }),
  withEntities<Enrollment>(),
  withComputed((store) => ({
    pendingCount: computed(
      () => store.entities().filter((enrollment) => enrollment.status === 'Pending').length,
    ),
    approvedCount: computed(
      () => store.entities().filter((enrollment) => enrollment.status === 'Approved').length,
    ),
  })),
  withMethods((store, api = inject(EnrollmentService), sync = inject(LiveSyncService)) => ({
    listenForLiveUpdates: rxMethod<void>(
      pipe(
        tap(() => sync.connect()),
        switchMap(() => sync.events$),
        tap((event) => {
          patchState(store, updateEntity({ id: event.id, changes: { status: event.status } }));
        }),
      ),
    ),
    loadEnrollments: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { isLoading: true, error: null })),
        concatMap(() =>
          api.getAll().pipe(
            tap((rows) => patchState(store, setAllEntities(rows), { isLoading: false })),
            catchError((error: unknown) => {
              const message = error instanceof Error ? error.message : 'Failed to load enrollments';
              patchState(store, { isLoading: false, error: message });
              return EMPTY;
            }),
          ),
        ),
      ),
    ),
    approveEnrollment: rxMethod<string>(
      pipe(
        tap((id) => patchState(store, updateEntity({ id, changes: { status: 'Approved' } }))),
        concatMap((id) =>
          api.approve(id).pipe(
            catchError((error: unknown) => {
              patchState(store, updateEntity({ id, changes: { status: 'Pending' } }));
              const message =
                error instanceof Error
                  ? error.message
                  : 'Server rejected the approval. Check enrollment constraints.';
              patchState(store, { error: message });
              return EMPTY;
            }),
          ),
        ),
      ),
    ),
  })),
);