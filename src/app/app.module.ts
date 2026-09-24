import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';                              // ←  trae la herramienta de formularios

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { PerfilComponent } from './components/perfil/perfil.component';
import { UsuarioViewComponent } from './components/usuario-view/usuario-view.component';   // ← trae el componente

@NgModule({
  declarations: [
    AppComponent,
    PerfilComponent,
    UsuarioViewComponent            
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