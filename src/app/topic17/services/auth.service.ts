// ============================================================
// AuthService — JWT login, logout, token store, user state
// ------------------------------------------------------------
// Real app-la backend-ku call pannuvom.
// Idha FAKE credentials + fake JWT generate pannuvom (demo only).
// ============================================================

import { Injectable, signal, computed } from '@angular/core';

export interface JwtPayload {
  sub:   string;
  name:  string;
  email: string;
  role:  'admin' | 'user';
  iat:   number;   // issued at (unix timestamp)
  exp:   number;   // expiry (unix timestamp)
}

export interface LoginResult {
  success: boolean;
  message: string;
}

const FAKE_USERS = [
  { email: 'admin@test.com', password: 'admin123', name: 'Admin User', role: 'admin' as const },
  { email: 'user@test.com',  password: 'user123',  name: 'Karthik',    role: 'user'  as const },
];

const TOKEN_KEY = 'topic17_jwt';

@Injectable({ providedIn: 'root' })
export class AuthService {

  // ── Signals — reactive auth state ──────────────────────────
  private _user = signal<JwtPayload | null>(null);
  user        = this._user.asReadonly();
  isLoggedIn  = computed(() => this._user() !== null);
  isAdmin     = computed(() => this._user()?.role === 'admin');

  constructor() {
    // Restore session on page refresh
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      const payload = this.decodeToken(token);
      if (payload && !this.isExpired(payload)) {
        this._user.set(payload);
      } else {
        localStorage.removeItem(TOKEN_KEY);  // expired → clear
      }
    }
  }

  login(email: string, password: string): LoginResult {
    const found = FAKE_USERS.find(u => u.email === email && u.password === password);
    if (!found) return { success: false, message: 'Invalid email or password!' };

    const now = Math.floor(Date.now() / 1000);
    const payload: JwtPayload = {
      sub:   '42',
      name:  found.name,
      email: found.email,
      role:  found.role,
      iat:   now,
      exp:   now + 3600,   // 1 hour expiry
    };

    const token = this.createFakeJwt(payload);
    localStorage.setItem(TOKEN_KEY, token);
    this._user.set(payload);
    return { success: true, message: `Welcome, ${found.name}!` };
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this._user.set(null);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  decodeToken(token: string): JwtPayload | null {
    try {
      const part    = token.split('.')[1];
      const padded  = part + '='.repeat((4 - part.length % 4) % 4);
      return JSON.parse(atob(padded)) as JwtPayload;
    } catch { return null; }
  }

  getRawToken(): string | null { return localStorage.getItem(TOKEN_KEY); }

  // ── Private helpers ───────────────────────────────────────

  private createFakeJwt(payload: JwtPayload): string {
    const enc   = (obj: object) => btoa(JSON.stringify(obj)).replace(/=/g, '');
    const h     = enc({ alg: 'HS256', typ: 'JWT' });
    const p     = enc(payload);
    const sig   = btoa('demo_sig_NOT_cryptographic').replace(/=/g, '');
    return `${h}.${p}.${sig}`;
  }

  private isExpired(payload: JwtPayload): boolean {
    return Date.now() / 1000 > payload.exp;
  }
}
