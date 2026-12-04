import { Component, EventEmitter, Input, Output } from '@angular/core';

import { TipoNotificacion } from '../../shared/models';

/**
 * HU-06 Notificaciones (Épica 3: Design System).
 * Franja de aviso reutilizable para toda la app.
 *
 * Uso:
 *   <app-notificacion tipo="exito" mensaje="Datos guardados."></app-notificacion>
 *   <app-notificacion *ngIf="mensajeError" tipo="error" [mensaje]="mensajeError"></app-notificacion>
 *
 * También acepta contenido propio entre las etiquetas (ng-content):
 *   <app-notificacion tipo="error">No existe el ciudadano "{{ id }}".</app-notificacion>
 */
@Component({
  selector: 'app-notificacion',
  templateUrl: './notificacion.component.html',
  styleUrls: ['./notificacion.component.css']
})
export class NotificacionComponent {

  /** Acepta el enum (TipoNotificacion.ERROR) o el texto ('error'). */
  @Input() tipo: TipoNotificacion | 'exito' | 'error' = TipoNotificacion.EXITO;

  /** Texto a mostrar. Si viene vacío se usa el contenido entre las etiquetas. */
  @Input() mensaje: string = '';

  /** Muestra una ✕ para cerrar la notificación. */
  @Input() cerrable: boolean = false;

  /** Avisa al componente padre que el usuario cerró la notificación. */
  @Output() cerrar = new EventEmitter<void>();

  get esError(): boolean {
    return this.tipo === TipoNotificacion.ERROR;
  }
}
