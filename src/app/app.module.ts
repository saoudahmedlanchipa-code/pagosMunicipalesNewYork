import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';                              // ←  trae la herramienta de formularios

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { RegisterComponent } from './components/register/register.component';
import { PerfilComponent } from './components/perfil/perfil.component';   // ← trae el componente

@NgModule({
  declarations: [
    AppComponent,
    RegisterComponent
    PerfilComponent            
  ],
  imports: [
    BrowserModule,
    FormsModule,               
    AppRoutingModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }