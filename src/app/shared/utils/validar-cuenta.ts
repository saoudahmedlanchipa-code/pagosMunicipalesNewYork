/**
 * Reglas de los datos de una cuenta de usuario.
 * Son las mismas del formulario de registro (register.component.ts), para que una cuenta
 * creada por el Administrador cumpla lo mismo que una creada por el propio ciudadano.
 * Cada función devuelve el mensaje de error, o '' si el valor es válido.
 */

/** Letras (con tildes y ñ); permite espacio, apóstrofe o guion entre palabras: "María José", "O'Brien". */
const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?:[ '\-][A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*$/;
/** parte-local@dominio.extensión, solo caracteres habituales de un correo. */
const REGEX_CORREO = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

export function validarNombreCompleto(valor: string): string {
  const v = valor.trim();
  if (!v) {
    return 'El nombre es obligatorio.';
  }
  if (v.length < 2 || v.length > 60) {
    return 'El nombre debe tener entre 2 y 60 caracteres.';
  }
  if (!REGEX_NOMBRE.test(v)) {
    return 'El nombre solo puede tener letras (sin números ni símbolos).';
  }
  return '';
}

export function validarCorreo(valor: string): string {
  const v = valor.trim();
  if (!v) {
    return 'El correo es obligatorio.';
  }
  if (v.length > 100) {
    return 'El correo no puede superar los 100 caracteres.';
  }
  if (!REGEX_CORREO.test(v) || v.includes('..')) {
    return 'Ingresa un correo válido, por ejemplo: nombre@ejemplo.com.';
  }
  return '';
}

export function validarClave(valor: string): string {
  if (!valor) {
    return 'La contraseña es obligatoria.';
  }
  if (/\s/.test(valor)) {
    return 'La contraseña no puede tener espacios.';
  }
  if (valor.length < 8 || valor.length > 64) {
    return 'La contraseña debe tener entre 8 y 64 caracteres.';
  }
  if (!/[A-Za-z]/.test(valor) || !/\d/.test(valor)) {
    return 'La contraseña debe incluir al menos una letra y un número.';
  }
  return '';
}
