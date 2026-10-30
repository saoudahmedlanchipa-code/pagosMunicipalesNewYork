import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const publicoGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  //Si no está logueado => puede entrar a la vista login o registro
  if (!auth.estaLogueado()) {
    return true;
  }
  //Si está logueado, según su rol, lo mandamos a vista panel de admin o usuario
  if (auth.esAdmin()) {
    return router.parseUrl('/admin');
  } else {
    return router.parseUrl('/usuario');
  }
};
