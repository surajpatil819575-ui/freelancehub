import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from '../models/auth.model';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export function roleGuard(...allowedRoles: Role[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const toast = inject(ToastService);
    const user = auth.currentUser();

    if (!user) {
      return router.createUrlTree(['/login']);
    }
    if (allowedRoles.includes(user.role)) {
      return true;
    }
    toast.warning('Access Restricted', `This area requires ${allowedRoles.join(' or ')} privileges.`);
    return router.createUrlTree(['/dashboard']);
  };
}
