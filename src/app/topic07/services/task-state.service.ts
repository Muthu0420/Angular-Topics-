// ============================================================
// TaskStateService — Sibling communication brain
// ------------------------------------------------------------
// Direct sibling-to-sibling data pass panna mudiyadu.
// Service = shared memory. Siblings inject panni same data read/write.
// BehaviorSubject use panrom — current value always available.
// ============================================================

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';

export interface Task07 {
  id:       number;
  name:     string;
  priority: 'low' | 'medium' | 'high';
  status:   'pending' | 'done';
  addedBy:  string;   // which sibling component added this
}

@Injectable({ providedIn: 'root' })
export class TaskStateService {

  // BehaviorSubject — initial value irukum, new subscriber-ku
  // immediately current value kudukum. Subject-la idhu illa.
  private _tasks$ = new BehaviorSubject<Task07[]>([
    { id: 1, name: 'Setup Angular Project', priority: 'high',   status: 'done',    addedBy: 'Initial' },
    { id: 2, name: 'Learn Components',      priority: 'high',   status: 'done',    addedBy: 'Initial' },
    { id: 3, name: 'Learn Services',        priority: 'medium', status: 'pending', addedBy: 'Initial' },
  ]);

  // Active filter — sibling components share this state too
  private _filter$ = new BehaviorSubject<'all' | 'pending' | 'done'>('all');

  // Selected task — TaskList selects, TaskDetail shows
  private _selected$ = new BehaviorSubject<Task07 | null>(null);

  // ── Public Observables (read-only streams) ──────────────────

  // Raw tasks stream
  tasks$: Observable<Task07[]> = this._tasks$.asObservable();

  // Filtered tasks — filter$ + tasks$ combine pannudu
  filteredTasks$: Observable<Task07[]> = this._tasks$.pipe(
    map(tasks => {
      const filter = this._filter$.value;
      if (filter === 'all') return tasks;
      return tasks.filter(t => t.status === filter);
    })
  );

  // Stats stream — tasks change aana auto-recalculate
  stats$: Observable<{ total: number; done: number; pending: number }> =
    this._tasks$.pipe(
      map(tasks => ({
        total:   tasks.length,
        done:    tasks.filter(t => t.status === 'done').length,
        pending: tasks.filter(t => t.status === 'pending').length,
      }))
    );

  filter$   = this._filter$.asObservable();
  selected$ = this._selected$.asObservable();

  // ── Mutator methods — siblings call these ──────────────────

  addTask(name: string, priority: Task07['priority'], addedBy: string): void {
    const current = this._tasks$.value;            // current value get
    const newTask: Task07 = {
      id: Date.now(), name, priority,
      status: 'pending', addedBy
    };
    this._tasks$.next([...current, newTask]);       // new array emit
  }

  toggleStatus(id: number): void {
    const updated = this._tasks$.value.map(t =>
      t.id === id
        ? { ...t, status: (t.status === 'done' ? 'pending' : 'done') as Task07['status'] }
        : t
    );
    this._tasks$.next(updated);
  }

  deleteTask(id: number): void {
    const filtered = this._tasks$.value.filter(t => t.id !== id);
    this._tasks$.next(filtered);
    if (this._selected$.value?.id === id) this._selected$.next(null);
  }

  setFilter(f: 'all' | 'pending' | 'done'): void {
    this._filter$.next(f);
    // filter change aana filteredTasks$ auto-update AGADU — need to re-emit tasks
    this._tasks$.next(this._tasks$.value);
  }

  selectTask(task: Task07 | null): void {
    this._selected$.next(task);
  }
}
