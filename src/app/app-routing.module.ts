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


const routes: Routes = [
  { path: 'admin',
  component: AdminPanelComponent,
  children: [
    { path: 'tarifas', component: TarifasComponent },
    { path: 'convenios', component: ConveniosComponent },
    { path: 'estado-cuenta', component: EstadoCuentaComponent },
    { path: 'reportes', component: ReportesComponent }
    ]
  },
  { path: '', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'portal', component: PortalPagosComponent },
  { path: 'usuario', component: UsuarioViewComponent },
  { path:'deudas', component: DeudasComponent},
  { path:'carrito', component: CarritoComponent},
  { path:'perfil', component: PerfilComponent},
  { path: '**', redirectTo: '', pathMatch: 'full' }
  ];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

