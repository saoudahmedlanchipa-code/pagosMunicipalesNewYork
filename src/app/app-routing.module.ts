import { NgModule } from '@angular/core';

import { RouterModule, Routes } from '@angular/router';

import { DeudasComponent } from './components/deudas/deudas.component';

import { CarritoComponent } from './components/carrito/carrito.component';

import { AdminPanelComponent } from './components/admin-panel/admin-panel.component';

import { TarifasComponent } from './components/tarifas/tarifas.component';

import { ConveniosComponent } from './components/convenios/convenios.component';

import { EstadoCuentaComponent } from './components/estado-cuenta/estado-cuenta.component';

import { ReportesComponent } from './components/reportes/reportes.component';

import { UsuarioViewComponent } from './components/usuario-view/usuario-view.component';

import { LoginComponent } from './components/login/login.component';

import { RegisterComponent } from './components/register/register.component';

import { PerfilComponent } from './components/perfil/perfil.component';

import { PortalPagosComponent } from './components/portal-pagos/portal-pagos.component';

import { publicoGuard } from './guards/publico.guard';

import { authGuard } from './guards/auth.guard';

import { adminGuard } from './guards/admin.guard';

import { ciudadanoGuard } from './guards/ciudadano.guard';

import { AsignarDeudasComponent } from './components/asignar-deudas/asignar-deudas.component';

import { AdminInicioComponent } from './components/admin-inicio/admin-inicio.component';

import { HistorialDeudasComponent } from './components/historial-deudas/historial-deudas.component';

import { CodigoDescuentoComponent } from './components/codigo-descuento/codigo-descuento.component';
import { CobranzaComponent } from './components/cobranza/cobranza.component';

import { CuentasComponent } from './components/cuentas/cuentas.component';

const routes: Routes = [

  { path: 'admin',

  component: AdminPanelComponent,

  children: [

    { path: '', component: AdminInicioComponent },

    { path: 'cuentas', component: CuentasComponent },

    { path: 'asignar-deudas', component: AsignarDeudasComponent },

    { path: 'tarifas', component: TarifasComponent },

    { path: 'convenios', component: ConveniosComponent },

    { path: 'cobranza', component: CobranzaComponent },

    { path: 'estado-cuenta', component: EstadoCuentaComponent },

    { path: 'reportes', component: ReportesComponent },

    { path: 'codigo-descuento', component: CodigoDescuentoComponent }
    ],

  canActivate: [authGuard, adminGuard]

  },

  { path: '', component: LoginComponent, canActivate: [publicoGuard] },

  { path: 'register', component: RegisterComponent, canActivate: [publicoGuard] },

  { path: 'portal', component: PortalPagosComponent, canActivate: [authGuard] },

  { path: 'usuario', component: UsuarioViewComponent, canActivate: [authGuard, ciudadanoGuard] },

  { path:'deudas', component: DeudasComponent, canActivate: [authGuard, ciudadanoGuard] },

  { path:'historial', component: HistorialDeudasComponent, canActivate: [authGuard, ciudadanoGuard] },

  { path:'carrito', component: CarritoComponent, canActivate: [authGuard] },

  { path:'perfil', component: PerfilComponent, canActivate: [authGuard] },

  { path: '**', redirectTo: '', pathMatch: 'full' }

  ];





@NgModule({

  imports: [RouterModule.forRoot(routes)],

  exports: [RouterModule]

})

export class AppRoutingModule { }


