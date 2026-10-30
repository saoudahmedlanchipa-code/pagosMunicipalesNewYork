import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // 1. Si el usuario está logueado, permitimos el acceso a la vista
  if (auth.estaLogueado()) {
    return true;
  }

  // 2. Si NO, bloqueamos el acceso y lo mandamos al login pe causa
  return router.parseUrl('');
};
