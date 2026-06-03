// ============================================================
// ApiService — HttpClient demo (GET, POST, PUT, DELETE)
// ------------------------------------------------------------
// JSONPlaceholder — free fake REST API for testing/learning.
// Real app-la environment.ts la baseUrl store pannuvom.
// ============================================================

import { Injectable, inject }                    from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError }                from 'rxjs';
import { catchError, map }                       from 'rxjs/operators';

export interface Todo {
  id:        number;
  userId:    number;
  title:     string;
  completed: boolean;
}

export interface ApiError {
  status:  number;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {

  private http    = inject(HttpClient);
  private baseUrl = 'https://jsonplaceholder.typicode.com';

  // ── GET — list with HttpParams ────────────────────────────
  getTodos(limit = 5): Observable<Todo[]> {
    const params = new HttpParams()
      .set('_limit', limit)
      .set('userId', 1);           // query param filter

    return this.http.get<Todo[]>(`${this.baseUrl}/todos`, { params }).pipe(
      catchError(this.handleError)
    );
  }

  // ── GET — single by id ────────────────────────────────────
  getTodoById(id: number): Observable<Todo> {
    return this.http.get<Todo>(`${this.baseUrl}/todos/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  // ── POST — create new ─────────────────────────────────────
  createTodo(title: string): Observable<Todo> {
    const body = { title, userId: 1, completed: false };
    return this.http.post<Todo>(`${this.baseUrl}/todos`, body).pipe(
      catchError(this.handleError)
    );
  }

  // ── PUT — full update ─────────────────────────────────────
  updateTodo(id: number, changes: Partial<Todo>): Observable<Todo> {
    return this.http.put<Todo>(`${this.baseUrl}/todos/${id}`, changes).pipe(
      catchError(this.handleError)
    );
  }

  // ── DELETE ────────────────────────────────────────────────
  deleteTodo(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/todos/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  // ── Force error demo — 404 simulate ───────────────────────
  getInvalidResource(): Observable<Todo> {
    return this.http.get<Todo>(`${this.baseUrl}/todos/99999`).pipe(
      map(res => {
        // JSONPlaceholder returns {} for missing — simulate 404
        if (!res || !(res as any).id) {
          throw new HttpErrorResponse({ status: 404, statusText: 'Not Found' });
        }
        return res;
      }),
      catchError(this.handleError)
    );
  }

  // ── Central error handler ─────────────────────────────────
  private handleError(err: HttpErrorResponse): Observable<never> {
    let message: string;

    if (err.status === 0) {
      // Network error — CORS, offline, DNS fail
      message = `Network error — server unreachable. Check internet/CORS.`;
    } else if (err.status === 404) {
      message = `404 Not Found — resource doesn't exist.`;
    } else if (err.status === 401) {
      message = `401 Unauthorized — login required.`;
    } else if (err.status === 403) {
      message = `403 Forbidden — access denied.`;
    } else if (err.status >= 500) {
      message = `${err.status} Server Error — backend issue.`;
    } else {
      message = `Error ${err.status}: ${err.message}`;
    }

    return throwError(() => ({ status: err.status, message } as ApiError));
  }
}
