import { inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Service } from '@angular/core';
import { environment } from '../../environments/environment';

export interface TmsUser {
  displayName: string;
  role: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

@Service()
export class AuthService {
  private http = inject(HttpClient);
  currentUser = signal<TmsUser | null>(null);

  hasRole(role: string): boolean {
    const user = this.currentUser();
    return user?.role === role || user?.role === 'Admin';
  }

  async login(credentials: LoginRequest) {
    await firstValueFrom(
      this.http.post<void>(`${environment.apiUrl}/auth/login`, credentials)
    );

    const user = await firstValueFrom(
      this.http.get<TmsUser>(`${environment.apiUrl}/auth/me`)
    );

    this.currentUser.set(user);
  }

  async logout() {
    await firstValueFrom(this.http.post<void>(`${environment.apiUrl}/auth/logout`, {}));
    this.currentUser.set(null);
  }
}
