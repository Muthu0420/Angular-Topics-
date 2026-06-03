// ============================================================
// AsyncDemoService — Async patterns demonstrate panrom
// ------------------------------------------------------------
// Real-world-la API calls async-a irukum.
// Idha simulate panna setTimeout + delay use panrom.
// ============================================================

import { Injectable } from '@angular/core';
import { Observable, of, throwError, timer, from } from 'rxjs';
import { map, delay, switchMap }                   from 'rxjs/operators';

export interface ApiTask {
  id:       number;
  name:     string;
  priority: string;
  done:     boolean;
}

@Injectable({ providedIn: 'root' })
export class AsyncDemoService {

  private fakeTasks: ApiTask[] = [
    { id: 1, name: 'Learn Promises',    priority: 'high',   done: true  },
    { id: 2, name: 'Learn Observables', priority: 'high',   done: false },
    { id: 3, name: 'Learn async/await', priority: 'medium', done: false },
    { id: 4, name: 'Learn RxJS',        priority: 'medium', done: false },
  ];

  // ── PROMISE versions ──────────────────────────────────────

  // Success case — 1.5s delay
  fetchTasksPromise(shouldFail = false): Promise<ApiTask[]> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (shouldFail) {
          reject(new Error('Network error! Server not reachable.'));
        } else {
          resolve([...this.fakeTasks]);
        }
      }, 1500);
    });
  }

  // Single task by id
  fetchTaskByIdPromise(id: number): Promise<ApiTask> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const task = this.fakeTasks.find(t => t.id === id);
        task ? resolve(task) : reject(new Error(`Task ${id} not found!`));
      }, 800);
    });
  }

  // Multiple promises — parallel fetch
  fetchMultiplePromise(): Promise<[ApiTask[], string]> {
    const tasksP = this.fetchTasksPromise();
    const userP  = new Promise<string>(res =>
      setTimeout(() => res('Karthik (user from API)'), 1000)
    );
    // Promise.all — both complete aana resolve
    return Promise.all([tasksP, userP]);
  }

  // ── OBSERVABLE versions ───────────────────────────────────

  // of() + delay — simple observable
  fetchTasksObservable(shouldFail = false): Observable<ApiTask[]> {
    if (shouldFail) {
      // timer — delay panni error throw panrom
      return timer(800).pipe(
        switchMap(() => throwError(() => new Error('Observable error!')))
      );
    }
    return of([...this.fakeTasks]).pipe(delay(1500));
  }

  // Streaming — one task at a time emit (real-time feel)
  streamTasks$(): Observable<ApiTask> {
    // from() — array-a observable-a convert pannum, each item emit pannum
    return from(this.fakeTasks).pipe(
      // Each item-ku artificial delay add pannom
      switchMap(task =>
        of(task).pipe(delay(600))
      )
    );
  }

  // Observable with transform
  fetchTaskNames$(): Observable<string[]> {
    return of(this.fakeTasks).pipe(
      delay(800),
      map(tasks => tasks.map(t => t.name.toUpperCase()))
    );
  }
}
