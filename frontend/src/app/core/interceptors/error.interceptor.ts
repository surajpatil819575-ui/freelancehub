import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injector, inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const toast = inject(ToastService);
  const injector = inject(Injector);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const serverMsg =
        (err.error && typeof err.error === 'object' && 'message' in err.error
          ? String(err.error.message)
          : null) || err.message;

      if (err.status === 0) {
        toast.error('Backend Unreachable', 'Cannot connect to http://localhost:8080. Ensure Spring Boot is running.');
      } else if (err.status === 401 && !req.url.includes('/auth/login')) {
        injector.get(AuthService).logout(false);
        toast.warning('Session Expired', 'Please sign in again.');
        router.navigate(['/login']);
      } else if (err.status >= 400 && !req.url.includes('/unread-count')) {
        toast.error(err.error?.error || `Error ${err.status}`, serverMsg);
      }

      return throwError(() => err);
    })
  );
};
