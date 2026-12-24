import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_URL } from './api.config';
import { LoginResponse } from './models';

const STORAGE_KEY = 'quality-wash-session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private sessionState = signal<LoginResponse | null>(this.loadSession());

  readonly session = this.sessionState.asReadonly();
  readonly isLoggedIn = computed(() => this.sessionState() !== null);
  readonly roles = computed(() => this.sessionState()?.roles ?? []);

  get token(): string | null {
    return this.sessionState()?.token ?? null;
  }

  hasAnyRole(allowed: string[]): boolean {
    if (allowed.length === 0) return true;
    return this.roles().some((r) => allowed.includes(r));
  }

  login(username: string, password: string) {
    return this.http
      .post<LoginResponse>(`${API_URL}/auth/login`, { username, password })
      .pipe(
        tap((response) => {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(response));
          this.sessionState.set(response);
        }),
      );
  }

  logout() {
    localStorage.removeItem(STORAGE_KEY);
    this.sessionState.set(null);
    this.router.navigate(['/login']);
  }

  private loadSession(): LoginResponse | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as LoginResponse) : null;
    } catch {
      return null;
    }
  }
}
