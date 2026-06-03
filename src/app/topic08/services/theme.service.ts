// ============================================================
// ThemeService — InjectionToken + app-wide state demo
// ------------------------------------------------------------
// InjectionToken = non-class values inject panna.
// String, object, config values DI-la register pannalam.
// ============================================================

import { Injectable, InjectionToken, inject, signal } from '@angular/core';

// InjectionToken — class illama arbitrary value inject panna
// APP_CONFIG nu oru token create panrom
export interface AppConfig {
  appName:    string;
  maxTasks:   number;
  apiTimeout: number;
  debug:      boolean;
}

// Token create — type-safe injection
export const APP_CONFIG = new InjectionToken<AppConfig>('APP_CONFIG', {
  providedIn: 'root',
  factory: () => ({          // default value
    appName:    'Angular Topics',
    maxTasks:   50,
    apiTimeout: 5000,
    debug:      true,
  })
});

// Theme service — dark/light mode
export type Theme = 'light' | 'dark' | 'blue';

@Injectable({ providedIn: 'root' })
export class ThemeService {

  // inject(TOKEN) — service inject panra same way token inject pannalam!
  config = inject(APP_CONFIG);

  private _theme = signal<Theme>('light');
  currentTheme   = this._theme.asReadonly();

  // Theme color map
  private themeColors: Record<Theme, { bg: string; text: string; accent: string }> = {
    light: { bg: '#ffffff', text: '#212121', accent: '#3f51b5' },
    dark:  { bg: '#263238', text: '#eceff1', accent: '#80cbc4' },
    blue:  { bg: '#e3f2fd', text: '#0d47a1', accent: '#1565c0' },
  };

  setTheme(theme: Theme): void { this._theme.set(theme); }

  getColors() { return this.themeColors[this._theme()]; }

  toggleDark(): void {
    this._theme.update(t => t === 'dark' ? 'light' : 'dark');
  }
}
