import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms'; // <-- Módulo imprescindible para [(ngModel)]

import { AppRoutingModule } from './app-routing.module'; // <-- Módulo imprescindible para <router-outlet>
import { AppComponent } from './app.component';
import { PerfilComponent } from './components/perfil/perfil.component';
import { UsuarioViewComponent } from './components/usuario-view/usuario-view.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';

@NgModule({
  declarations: [
    AppComponent,
    PerfilComponent,
    UsuarioViewComponent,
    LoginComponent,
    RegisterComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }