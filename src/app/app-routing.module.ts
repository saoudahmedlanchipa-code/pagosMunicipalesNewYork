import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';

const routes: Routes = [
  { path: '', component: LoginComponent }, // La ruta por defecto será el Login
  { path: 'register', component: RegisterComponent }, // La ruta para el registro
  { path: '**', redirectTo: '', pathMatch: 'full' } // Si escriben una URL que no existe, los regresa al login
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }