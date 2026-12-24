import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  list<T>(path: string) {
    return this.http.get<T[]>(`${API_URL}/${path}`);
  }

  get<T>(path: string) {
    return this.http.get<T>(`${API_URL}/${path}`);
  }

  create<T>(path: string, body: unknown) {
    return this.http.post<T>(`${API_URL}/${path}`, body);
  }

  update<T>(path: string, id: number, body: unknown) {
    return this.http.put<T>(`${API_URL}/${path}/${id}`, body);
  }

  remove(path: string, id?: number | string) {
    return this.http.delete(id === undefined ? `${API_URL}/${path}` : `${API_URL}/${path}/${id}`);
  }
}

// Turns an HTTP error into an (English) message. The NotifyService translates it.
export function errorMessage(error: any): string {
  if (error?.status === 0) return 'Cannot reach the server. Is the API running?';
  if (error?.status === 403) return 'You do not have permission for this action.';
  return error?.error?.message ?? 'An unexpected error occurred.';
}
