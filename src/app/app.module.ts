import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms'; // <-- Módulo imprescindible para [(ngModel)]

import { AppRoutingModule } from './app-routing.module'; // <-- Módulo imprescindible para <router-outlet>
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { PerfilComponent } from './components/perfil/perfil.component';   // ← trae el componente

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent
    PerfilComponent            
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