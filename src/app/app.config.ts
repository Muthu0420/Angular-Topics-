import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withHashLocation }              from '@angular/router';
import { provideHttpClient, withInterceptors }          from '@angular/common/http';
import { authInterceptor }                              from './topic17/interceptors/auth.interceptor';
import { loadingInterceptor }                           from './topic18/interceptors/loading.interceptor';
import { errorInterceptor }                             from './topic18/interceptors/error.interceptor';
import { topic09DemoRoutes }                            from './topic09/topic09.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(topic09DemoRoutes, withHashLocation()),
    provideHttpClient(withInterceptors([
      loadingInterceptor,   // Topic 18 — global spinner (runs first)
      authInterceptor,      // Topic 17 — attach token
      errorInterceptor,     // Topic 18 — 401/500 handle (runs last)
    ])),
  ]
};
