import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms'; // <-- Módulo imprescindible para [(ngModel)]

import { AppRoutingModule } from './app-routing.module'; // <-- Módulo imprescindible para 
import { AppComponent } from './app.component';
import { PerfilComponent } from './components/perfil/perfil.component';
import { UsuarioViewComponent } from './components/usuario-view/usuario-view.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';

// 1. Importación de tu nuevo componente
import { PaymentDetailsComponent } from './payment-details/payment-details.component';

@NgModule({
  declarations: [
    AppComponent,
    PerfilComponent,
    UsuarioViewComponent,
    LoginComponent,
    RegisterComponent,
    // 2. Declaración de tu nuevo componente
    PaymentDetailsComponent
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