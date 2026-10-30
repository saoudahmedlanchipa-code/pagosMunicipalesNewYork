import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // Si no es admin => lo mandamos a panel de usuario
  if (!auth.esAdmin()) {
    return router.parseUrl('/usuario');
  }

  // Si es admin => le dejamos pasar a la siguiente vista
  return true;
};
