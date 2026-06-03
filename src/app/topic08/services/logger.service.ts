// ============================================================
// LoggerService — Singleton demo + service basics
// ------------------------------------------------------------
// providedIn:'root' = Angular DI tree top-la register.
// App-la ONE instance mattum irukum — singleton!
// ============================================================

import { Injectable } from '@angular/core';

export type LogLevel = 'info' | 'warn' | 'error' | 'success';

export interface LogEntry {
  time:    string;
  level:   LogLevel;
  message: string;
  source:  string;   // which component logged
}

@Injectable({
  providedIn: 'root'   // APP-WIDE singleton — everywhere same instance
})
export class LoggerService {

  private logs: LogEntry[] = [];
  instanceId = Math.random().toString(36).slice(2, 6).toUpperCase(); // unique id

  log(message: string, source: string, level: LogLevel = 'info'): void {
    const entry: LogEntry = {
      time: new Date().toLocaleTimeString('en-IN', { hour12: false }),
      level, message, source
    };
    this.logs.unshift(entry);           // newest first
    if (this.logs.length > 20) this.logs.pop();

    // console-lum show panrom
    const style = level === 'error'   ? 'color:red'    :
                  level === 'warn'    ? 'color:orange'  :
                  level === 'success' ? 'color:green'   : 'color:#3f51b5';
    console.log(`%c[${level.toUpperCase()}] [${source}] ${message}`, style);
  }

  getLogs(): LogEntry[] { return this.logs; }
  clearLogs(): void     { this.logs = []; }
}
