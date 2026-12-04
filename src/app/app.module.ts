import { NgModule } from '@angular/core';

import { BrowserModule } from '@angular/platform-browser';

import { FormsModule } from '@angular/forms'; // <-- Módulo imprescindible para [(ngModel)]

 

import { AppRoutingModule } from './app-routing.module'; // <-- Módulo imprescindible para rutas

import { AppComponent } from './app.component';

import { NavbarComponent } from './components/navbar/navbar.component';

import { FooterComponent } from './components/footer/footer.component';

import { DeudasComponent } from './components/deudas/deudas.component';

import { CarritoComponent } from './components/carrito/carrito.component';

import { AdminPanelComponent } from './components/admin-panel/admin-panel.component';

import { TarifasComponent } from './components/tarifas/tarifas.component';

import { ConveniosComponent } from './components/convenios/convenios.component';

import { EstadoCuentaComponent } from './components/estado-cuenta/estado-cuenta.component';

import { ReportesComponent } from './components/reportes/reportes.component';

import { PerfilComponent } from './components/perfil/perfil.component';

import { UsuarioViewComponent } from './components/usuario-view/usuario-view.component';

import { LoginComponent } from './components/login/login.component';

import { RegisterComponent } from './components/register/register.component';



// 1. Importación actualizada de tu nuevo componente

import { PortalPagosComponent } from './components/portal-pagos/portal-pagos.component';

import { NavbarisComponent } from './components/navbaris/navbaris.component';

import { PagoComponent } from './components/pago/pago.component';

import { CarruselNoticiasComponent } from './components/carrusel-noticias/carrusel-noticias.component';

import { AsignarDeudasComponent } from './components/asignar-deudas/asignar-deudas.component';

import { AdminInicioComponent } from './components/admin-inicio/admin-inicio.component';

import { HistorialDeudasComponent } from './components/historial-deudas/historial-deudas.component';

import { CodigoDescuentoComponent } from './components/codigo-descuento/codigo-descuento.component';
import { CobranzaComponent } from './components/cobranza/cobranza.component';

import { CuentasComponent } from './components/cuentas/cuentas.component';

import { NotificacionComponent } from './components/notificacion/notificacion.component';

import { MontoPipe } from './shared/pipes/monto.pipe';
 

@NgModule({

  declarations: [

    AppComponent,

    NavbarComponent,

    FooterComponent,

    DeudasComponent,

    CarritoComponent,

    AdminPanelComponent,

    TarifasComponent,

    ConveniosComponent,

    CobranzaComponent,

    CuentasComponent,

    NotificacionComponent,

    MontoPipe,

    EstadoCuentaComponent,

    ReportesComponent,

    PerfilComponent,

    UsuarioViewComponent,

    LoginComponent,

    RegisterComponent,

    // 2. Declaración actualizada de tu nuevo componente

    PortalPagosComponent,

    NavbarisComponent,

    PagoComponent,

    CarruselNoticiasComponent,

    AsignarDeudasComponent,

    AdminInicioComponent,

    HistorialDeudasComponent,
      CodigoDescuentoComponent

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


