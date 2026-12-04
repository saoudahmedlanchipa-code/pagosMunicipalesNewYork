import { Component, OnInit } from '@angular/core';
import { AuthService} from '../../services/auth.service';
import { CodigoDescuentoService } from '../../services/codigo-descuento.service';
import { Usuario2 } from '../../shared/models/interfaces/usuario2';


@Component({
  selector: 'app-codigo-descuento',
  templateUrl: './codigo-descuento.component.html',
  styleUrls: ['./codigo-descuento.component.css']
})
export class CodigoDescuentoComponent implements OnInit {
  ciudadanos: Usuario2[] = [];

  usuarioId: string = '';
  porcentaje: number | null = null;
  fechaVencimiento: string = '';

  codigoGenerado: string = '';

  mensajeError: string = '';

  constructor(
    private auth: AuthService,
    private codigoService: CodigoDescuentoService
  ) {}
  
  ngOnInit(): void {
    this.ciudadanos = this.auth.listarCiudadanos();
  }

  generarCodigo(): void {
    if (this.usuarioId === '' ||
        this.porcentaje === null ||
        this.porcentaje <= 0 ||
        this.porcentaje > 100 ||
        this.fechaVencimiento === '') {
      this.mensajeError = 'Complete los datos correctamente.';
      this.codigoGenerado = '';
      return;
    }
    this.mensajeError = '';

    const nuevoCodigo = this.codigoService.generarCodigo(
      this.usuarioId,
      this.porcentaje,
      this.fechaVencimiento
    );

    this.codigoGenerado = 'Codigo generado: ' + nuevoCodigo.codigo;

  }

  generarParaTodos(): void {
    if (this.porcentaje === null ||
        this.porcentaje < 1 ||
        this.porcentaje > 100 ||
        this.fechaVencimiento === '') {
    this.mensajeError = 'Complete los datos correctamente.';
    return;
    }

    this.mensajeError = '';

    for (let ciudadano of this.ciudadanos) {
      this.codigoService.generarCodigo(
        ciudadano.id,
        this.porcentaje,
        this.fechaVencimiento
      );
    }
    this.codigoGenerado = 'Códigos generados para todos los ciudadanos.';
  }

}
