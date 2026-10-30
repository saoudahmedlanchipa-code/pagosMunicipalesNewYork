import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const ciudadanoGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // Si es admin => lo mandamos a su panel de admin
  if (auth.esAdmin()) {
    return router.parseUrl('/admin');
  }

  // si no, entonces pasa a la vista solicitada
  return true;
};
