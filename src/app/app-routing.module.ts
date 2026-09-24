import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UsuarioViewComponent } from './components/usuario-view/usuario-view.component';

const routes: Routes = [
  { path: 'usuario', component: UsuarioViewComponent },
  { path: '', redirectTo: '/usuario', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }