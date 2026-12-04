import { Component } from '@angular/core';



interface SeccionAdmin {

  titulo: string;

  descripcion: string;

  /** Si no tiene ruta, la sección aparece bloqueada ("Próximamente"). */

  ruta?: string;

}



@Component({

  selector: 'app-admin-inicio',

  templateUrl: './admin-inicio.component.html',

  styleUrls: ['./admin-inicio.component.css']

})

export class AdminInicioComponent {



  readonly secciones: SeccionAdmin[] = [

    {

      titulo: 'Cuentas',

      descripcion: 'Crea, edita y elimina las cuentas de ciudadanos y administradores.',

      ruta: '/admin/cuentas'

    },

    {

      titulo: 'Asignar Deudas',

      descripcion: 'Registra una deuda a un ciudadano indicando el concepto, el monto y la fecha de vencimiento.',

      ruta: '/admin/asignar-deudas'

    },

    {
      
      titulo: 'Códigos de Descuento',

      descripcion: 'Genera códigos de descuento para ciudadanos y valida su uso en el portal de pagos.',

      ruta: '/admin/codigo-descuento'

    },

    {

      titulo: 'Tarifas y Conceptos',

      descripcion: 'Crea y administra los conceptos de cobro, sus tarifas, recargos y descuentos.',

      ruta: '/admin/tarifas'

    },

    {

      titulo: 'Convenios y Condonaciones',

      descripcion: 'Registra convenios de pago en cuotas y aplica condonaciones a deudas vencidas.',

      ruta: '/admin/convenios'

    },

    {

      titulo: 'Cobranza',

      descripcion: 'Revisa las deudas vencidas de todos los ciudadanos y ofrece convenios o condonaciones.',

      ruta: '/admin/cobranza'

    },

    {

      titulo: 'Estado de Cuenta',

      descripcion: 'Consulta el detalle de deudas, pagos e historial de un ciudadano.',

      ruta: '/admin/estado-cuenta'

    },

    {

      titulo: 'Reportes de Recaudación',

      descripcion: 'Revisa la recaudación municipal por período y por tipo de concepto.',
      ruta: '/admin/reportes'

    }

  ];

}

