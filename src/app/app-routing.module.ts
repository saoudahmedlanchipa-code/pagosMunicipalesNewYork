import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminPanelComponent } from './components/admin-panel/admin-panel.component';
import { TarifasComponent } from './components/tarifas/tarifas.component';
import { ConveniosComponent } from './components/convenios/convenios.component';
import { EstadoCuentaComponent } from './components/estado-cuenta/estado-cuenta.component';
import { ReportesComponent } from './components/reportes/reportes.component';
const routes: Routes = [
  {path: 'admin',
  component: AdminPanelComponent,
  children: [
    { path: 'tarifas', component: TarifasComponent },
    { path: 'convenios', component: ConveniosComponent },
    { path: 'estado-cuenta', component: EstadoCuentaComponent },
    { path: 'reportes', component: ReportesComponent }
  ]}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

