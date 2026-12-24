import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

// Blocks a page when the user is not logged in or does not have one of the allowed roles
export const authGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  const allowed = (route.data['roles'] as string[] | undefined) ?? [];
  if (!auth.hasAnyRole(allowed)) {
    return router.createUrlTree(['/inspections']);
  }
  return true;
};
