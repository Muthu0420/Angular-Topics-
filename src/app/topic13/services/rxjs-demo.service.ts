// ============================================================
// RxjsDemoService — RxJS operator demos support
// ============================================================

import { Injectable }          from '@angular/core';
import { Observable, of }      from 'rxjs';
import { delay }               from 'rxjs/operators';

export interface SearchResult {
  id:       number;
  name:     string;
  category: string;
}

@Injectable({ providedIn: 'root' })
export class RxjsDemoService {

  private items: SearchResult[] = [
    { id: 1,  name: 'Angular',       category: 'Framework' },
    { id: 2,  name: 'React',         category: 'Library'   },
    { id: 3,  name: 'Vue',           category: 'Framework' },
    { id: 4,  name: 'RxJS',          category: 'Library'   },
    { id: 5,  name: 'TypeScript',    category: 'Language'  },
    { id: 6,  name: 'JavaScript',    category: 'Language'  },
    { id: 7,  name: 'NgRx',          category: 'Library'   },
    { id: 8,  name: 'Next.js',       category: 'Framework' },
    { id: 9,  name: 'Svelte',        category: 'Framework' },
    { id: 10, name: 'Tailwind',      category: 'CSS'       },
  ];

  // Simulates API search with 400ms delay
  search(query: string): Observable<SearchResult[]> {
    const q = query.toLowerCase();
    const results = this.items.filter(i =>
      i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q)
    );
    return of(results).pipe(delay(400));
  }

  // Simulate 3 separate API calls for forkJoin demo
  fetchUser(id: number): Observable<{ id: number; name: string; role: string }> {
    return of({ id, name: `User #${id}`, role: 'developer' }).pipe(delay(600));
  }

  fetchUserPosts(userId: number): Observable<string[]> {
    return of([
      `Post 1 by User#${userId}`,
      `Post 2 by User#${userId}`,
    ]).pipe(delay(900));
  }

  fetchSettings(): Observable<{ theme: string; lang: string }> {
    return of({ theme: 'dark', lang: 'en' }).pipe(delay(400));
  }

  // Simulate a slow switchMap inner observable (for cancel demo)
  slowSearch(query: string, delayMs = 800): Observable<string[]> {
    return of([`Result for: "${query}"`]).pipe(delay(delayMs));
  }
}
