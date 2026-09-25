import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminPanelComponent } from './components/admin-panel/admin-panel.component';
import { TarifasComponent } from './components/tarifas/tarifas.component';
import { ConveniosComponent } from './components/convenios/convenios.component';
import { EstadoCuentaComponent } from './components/estado-cuenta/estado-cuenta.component';
import { ReportesComponent } from './components/reportes/reportes.component';
import { UsuarioViewComponent } from './components/usuario-view/usuario-view.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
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
  { path: 'usuario', component: UsuarioViewComponent },
  { path: '**', redirectTo: '', pathMatch: 'full' }
  ];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

