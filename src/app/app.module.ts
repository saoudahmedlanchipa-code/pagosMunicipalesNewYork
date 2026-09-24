import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AdminPanelComponent } from './components/admin-panel/admin-panel.component';
import { TarifasComponent } from './components/tarifas/tarifas.component';
import { ConveniosComponent } from './components/convenios/convenios.component';
import { EstadoCuentaComponent } from './components/estado-cuenta/estado-cuenta.component';
import { ReportesComponent } from './components/reportes/reportes.component';

@NgModule({
  declarations: [
    AppComponent,
    AdminPanelComponent,
    TarifasComponent,
    ConveniosComponent,
    EstadoCuentaComponent,
    ReportesComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
