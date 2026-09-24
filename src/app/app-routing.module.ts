import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DeudasComponent } from './components/deudas/deudas.component';
import { CarritoComponent } from './components/carrito/carrito.component';

const routes: Routes = [
  {path:'',redirectTo: 'deudas',pathMatch:'full'},
  {path:'deudas', component: DeudasComponent},
  {path:'carrito', component: CarritoComponent},
  {path:'**', component: DeudasComponent}

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
