# Portal de Pagos Municipales – Municipalidad de New York

Sistema n.º 3 del Proyecto Semestral de **Tecnologías Web / Taller de Aplicaciones Web** (Ingeniería Civil en Computación e Informática, Universidad de Tarapacá). Es una SPA en Angular que permite a los ciudadanos consultar sus deudas municipales, simular el pago y obtener comprobantes, y al personal municipal administrar conceptos de cobro, tarifas y convenios.

> **Alcance:** frontend sin backend. Los datos son simulados en el cliente y la autenticación es de demostración. No debe usarse en producción.

## Tabla de contenidos

1. [Descripción del sistema](#1-descripción-del-sistema)
2. [Puesta en marcha](#2-puesta-en-marcha)
3. [Usuarios y datos de prueba](#3-usuarios-y-datos-de-prueba)
4. [Cumplimiento de requisitos mínimos](#4-cumplimiento-de-requisitos-mínimos)
5. [Rutas y control de acceso](#5-rutas-y-control-de-acceso)
6. [Arquitectura y estructura de carpetas](#6-arquitectura-y-estructura-de-carpetas)
7. [Decisiones técnicas](#7-decisiones-técnicas)
8. [Design System](#8-design-system)
9. [Convenciones de código](#9-convenciones-de-código)
10. [Flujo de trabajo con Git](#10-flujo-de-trabajo-con-git)
11. [Equipo y metodología](#11-equipo-y-metodología)
12. [Uso responsable de IA](#12-uso-responsable-de-ia)
13. [Estado actual y deuda técnica](#13-estado-actual-y-deuda-técnica)
14. [Guía para nuevos integrantes](#14-guía-para-nuevos-integrantes)

---

## 1. Descripción del sistema

**Problema.** Los residentes y empresas de Nueva York pagan contribuciones de bienes raíces, derechos de aseo, multas de tránsito, patentes y permisos. Sin un portal unificado deben consultar varias plataformas o acudir presencialmente, lo que genera confusión sobre deudas, vencimientos y medios de pago.

**Solución.** Un portal con dos perfiles:

| Perfil | Capacidades previstas por el enunciado |
|---|---|
| **Ciudadano** | Autenticarse; ver deudas agrupadas por concepto y estado (vigente, vencida, en convenio); seleccionar ítems; aplicar descuentos o convenios; confirmar el pago simulado; ver o descargar el comprobante; consultar el historial de pagos. |
| **Administrador** | Crear y gestionar conceptos, tarifas, recargos y descuentos; ver reportes de recaudación por período y tipo; aplicar condonaciones; registrar convenios; consultar el estado de cuenta de un ciudadano. |

**Características específicas exigidas:** carrito de conceptos a pagar, cálculo dinámico de montos, validaciones de selección, estados de pago con Enums, comprobantes, manejo claro de errores y confirmaciones, uso intensivo de servicios y Observables, binding bidireccional y componentes alineados al Design System.

Qué parte de esto está implementado hoy se detalla en la [sección 13](#13-estado-actual-y-deuda-técnica).

## 2. Puesta en marcha

Requisitos: Node.js 16.13+ o 18.10+ y npm.

```bash
git clone https://github.com/saoudahmedlanchipa-code/pagosMunicipalesNewYork.git
cd pagosMunicipalesNewYork
npm install
npm start
```

Abre `http://localhost:4200/`. La aplicación recarga sola al guardar.

| Comando | Descripción |
|---|---|
| `npm start` | Servidor de desarrollo (`ng serve`) |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run watch` | Compilación continua en desarrollo |
| `npm test` | Pruebas unitarias (Jasmine + Karma) |

**Stack:** Angular 15.2 · TypeScript 4.9 · RxJS 7.8 · Bootstrap Icons (por CDN en `index.html`).

## 3. Usuarios y datos de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Ciudadano | `ciudadano@nyc.gov` | `1234` |
| Administrador | `admin@nyc.gov` | `admin1234` |

- Se pueden crear cuentas de ciudadano en `/register`; se guardan en `localStorage`.
- **Pago rechazado:** una tarjeta cuyo número termine en `0000` es rechazada ("fondos insuficientes"). Cualquier otra se aprueba a los 2 segundos.

## 4. Cumplimiento de requisitos mínimos

Checklist contra el enunciado del proyecto.

### Vistas mínimas

| Requisito | Dónde | Estado |
|---|---|---|
| Login | `components/login` | Cumple |
| Landing / Home | `components/usuario-view` (noticias y eventos) | Cumple |
| Perfil de usuario | `components/perfil` | Cumple |
| Catálogo o listado principal | `components/deudas` | Cumple |
| Carrito / elementos seleccionados | `components/carrito` + `components/pago` | Cumple |
| Vistas diferenciadas Ciudadano / Administrador | `/usuario` y `/admin` con guards | Parcial. Estructura lista; las vistas del admin están vacías |

### Conceptos de Angular

| Concepto | Dónde se aplica |
|---|---|
| Interpolation, Property / Event Binding | Todas las plantillas |
| Two-way binding (`[(ngModel)]`) | Login, registro, filtros de deudas, formulario de pago |
| `*ngIf`, `*ngIf-else`, `*ngFor` | Listados, estados de carga y error, carrito |
| `@Input` / `@Output` | `PagoComponent` recibe `items` y `total` y emite `pagoExitoso` y `volver` |
| `@ViewChild` | `UsuarioViewComponent` controla `CarruselNoticiasComponent` |
| Template reference / local references | Formulario de pago (`NgForm`) |
| Services e inyección de dependencias | `services/` (todos `providedIn: 'root'`) |
| Observables | `PagoService`, `NoticiasService`, `PerfilService` (`BehaviorSubject`) |
| Guards | `guards/` (funcionales, `CanActivateFn`) |
| Enums, Interfaces, DTOs | `shared/models/` |
| Control de roles y casos no esperados | Guards, wildcard `**`, validación de formularios, manejo de errores de pago |

## 5. Rutas y control de acceso

| Ruta | Vista | Guards |
|---|---|---|
| `/` | Login | `publicoGuard` |
| `/register` | Crear cuenta | `publicoGuard` |
| `/usuario` | Inicio del ciudadano | `authGuard`, `ciudadanoGuard` |
| `/deudas` | Consulta de deudas | `authGuard`, `ciudadanoGuard` |
| `/carrito` | Carrito, pago y comprobante | `authGuard` |
| `/perfil` | Perfil | `authGuard` |
| `/portal` | Portal de pagos | `authGuard` |
| `/admin` y sus hijas `tarifas`, `convenios`, `estado-cuenta`, `reportes` | Panel administrador | `authGuard`, `adminGuard` |
| `**` | Redirige a `/` | — |

| Guard | Comportamiento |
|---|---|
| `publicoGuard` | Sin sesión deja pasar; con sesión redirige a `/admin` o `/usuario` según el rol. |
| `authGuard` | Exige sesión; si no, redirige al login. |
| `ciudadanoGuard` | Un administrador es enviado a `/admin`. |
| `adminGuard` | Un no administrador es enviado a `/usuario`. |

## 6. Arquitectura y estructura de carpetas

```
src/
├── index.html              Bootstrap Icons por CDN
├── styles.css              Tokens y estilos globales (Design System)
└── app/
    ├── app.module.ts       Módulo raíz (FormsModule, enrutamiento)
    ├── app-routing.module.ts
    ├── components/
    │   ├── login/ register/ perfil/
    │   ├── usuario-view/ carrusel-noticias/      Home del ciudadano
    │   ├── deudas/                               Catálogo principal
    │   ├── carrito/ pago/                        Carrito → pago → comprobante
    │   ├── portal-pagos/
    │   ├── admin-panel/                          Contenedor con rutas hijas
    │   ├── tarifas/ convenios/ estado-cuenta/ reportes/
    │   └── navbar/ navbaris/ footer/             Layout compartido
    ├── guards/             publico, auth, ciudadano, admin
    ├── services/
    │   ├── auth.service.ts        Sesión y usuarios (localStorage)
    │   ├── pago.service.ts        Pago simulado (Observable)
    │   ├── sconceptos.service.ts  Carrito en memoria
    │   ├── perfil.service.ts      Perfil sobre la sesión
    │   └── noticias.service.ts    Noticias y eventos
    └── shared/models/
        ├── enums/          EstadoPago, MetodoPago, RolUsuario, TipoConcepto
        ├── interfaces/     Concepto, Pago, ItemCarrito, Usuario, Noticia
        └── dtos/           CrearConceptoDto, RegistrarPagoDto
```

**Flujo del ciudadano:**

```
Login → Home → Deudas (filtrar y seleccionar) → Carrito → Pago → Comprobante
                                                   │          │
                                         SconceptosService  PagoService (Observable)
```

`CarritoComponent` orquesta tres pasos (`carrito` → `pago` → `comprobante`) y delega el formulario de pago en `PagoComponent` mediante `@Input`/`@Output`.

## 7. Decisiones técnicas

| Decisión | Motivo |
|---|---|
| **Guards funcionales** (`CanActivateFn` con `inject()`) en vez de clases | Es el estilo recomendado desde Angular 15 y evita código repetitivo. |
| **Pago como `Observable` con `setTimeout` y limpieza** | Simula la latencia del banco y cancela el temporizador si el componente se destruye (sin fugas). |
| **Lógica de pago en `PagoService`, no en el componente** | Separa presentación y negocio; el componente solo gestiona el formulario y el estado. |
| **`PagoComponent` desacoplado del carrito** | Se comunica solo por `@Input`/`@Output`, por lo que es reutilizable y probable. |
| **Enums con diccionarios de etiquetas** (`ETIQUETAS_TIPO_CONCEPTO`, `NOMBRE_METODO_PAGO`) | El código usa valores estables y la interfaz muestra textos legibles. |
| **Template-driven forms** (`FormsModule` + `ngModel`) | Es el enfoque visto en clases para formularios con validación simple. |
| **Sesión en `localStorage`** | No hay backend; permite sobrevivir a un F5. Ver advertencia de seguridad abajo. |
| **`NgModule` clásico** | Es el modelo con el que se generó el proyecto (Angular CLI 15). |

**Seguridad.** La autenticación es solo para demostración: las contraseñas se guardan **en texto plano** en `localStorage` y los roles se comprueban en el navegador. Un sistema real necesita un backend con hash de contraseñas, tokens y validación de permisos en el servidor.

## 8. Design System

El enunciado exige que las cinco aplicaciones compartan **exactamente** el mismo Design System: componentes, tipografía, paleta, espaciados, breakpoints, estados de interacción (hover, focus, disabled, loading, error) y layout base (header, navegación, contenido, footer).

### Tokens definidos en `src/styles.css`

| Categoría | Tokens |
|---|---|
| Color de marca | `--primary-blue` `#0f2c4b`, `--primary-blue-hover` `#173f65`, `--accent-blue` `#008ccb`, `--nyc-red` `#d9381e` |
| Superficies | `--bg-color` `#e8f4f8`, `--card-bg` `#ffffff`, `--bg-item` `#d2ebef`, `--surface-muted`, `--surface-neutral` |
| Texto y bordes | `--text-dark`, `--text-gray`, `--border-color` |
| Estados | `--success-color`, `--success-bg`, `--error-color`, `--error-bg`, `--error-border` |
| Tipografía | `--font-body` (Segoe UI, Roboto, Helvetica, Arial, sans-serif), `--font-heading` (Georgia, serif) |
| Forma y layout | `--radius-sm` `4px`, `--content-max-width` `1100px` |

### Layout base

Header y navegación (`navbar`, `navbaris`), contenido principal y `footer` son componentes compartidos. Los íconos vienen de Bootstrap Icons.

### Cómo usar el Design System

1. Usa siempre `var(--token)`; **nunca** un color en hexadecimal ni una fuente escrita a mano.
2. Si falta un token, agrégalo en `styles.css` y no en el CSS del componente.
3. Todo botón, input, tarjeta y tabla debe tener estados `hover`, `focus`, `disabled` y `error`.
4. Mantén el ancho de contenido en `var(--content-max-width)`.

### Estado de adherencia (revisión honesta)

El Design System **no está aplicado de forma uniforme**. Esto es lo que se detectó en el código:

- Varios componentes definen **variables propias** que no existen en `styles.css`: `--navy`, `--fondo-suave`, `--borde`, `--rojo`, `--tx2`, `--fuente-texto`, `--fuente-titulo`.
- Hay **colores escritos a mano** que duplican o contradicen la paleta: `#112F4E`, `#0d314f`, `#e0033e`, `#00BDE3`, `#bfe3ee`, entre otros.
- Hay fuentes genéricas (`sans-serif`, `serif`) en lugar de los tokens de tipografía.
- Faltan tokens de **espaciado** y **breakpoints**.
- En `styles.css` hay reglas para selectores que no existen en este proyecto (`app-userhome`, `app-adminhome`), restos de otra base compartida.
- Bootstrap no está instalado; solo se usa su fuente de íconos.

La unificación está en la [sección 13](#13-estado-actual-y-deuda-técnica).

## 9. Convenciones de código

- **Idioma:** nombres de dominio en español (`deudas`, `carrito`, `procesarPago`), coherente con el enunciado. Los términos técnicos de Angular quedan en inglés.
- **Nombres:** `PascalCase` para clases, enums e interfaces; `camelCase` para variables y métodos; `UPPER_SNAKE_CASE` para valores de enum.
- **Archivos:** uno por clase, en minúsculas con guiones (`pago.service.ts`, `estado-pago.enum.ts`).
- **Tipado:** evitar `any`. Usar las interfaces de `shared/models/`.
- **Lógica:** la de negocio va en servicios; los componentes solo coordinan la vista.
- **Estados:** usar los Enums (`EstadoPago`, `MetodoPago`, `TipoConcepto`, `RolUsuario`) en vez de strings sueltos.
- **Suscripciones:** cancelar en `ngOnDestroy` (por ejemplo con `Subscription`) o usar el pipe `async`.
- **Comentarios:** explican el porqué, no el qué.
- **Estilos:** solo tokens del Design System (sección 8).

## 10. Flujo de trabajo con Git

Ramas: `main` (estable), `develop` (integración), `feature/*`, `hotfix/*` y `refactor/*`. Las ramas existentes en el repositorio incluyen `feature/barra-busqueda`, `hotfix/app_module`, `hotfix/perfil_view` y `refactor/home_view`.

1. Crear la rama desde `develop`: `git checkout -b feature/nombre-corto`.
2. Hacer commits pequeños y atómicos.
3. Abrir un **Pull Request** hacia `develop` con revisión de al menos un compañero.
4. Resolver los conflictos en la rama de trabajo antes de integrar.
5. `main` solo recibe cambios desde `develop` al cerrar un hito.

**Commits** (Conventional Commits): `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `style:`, `chore:`.
Ejemplo: `feat: agregar validación de tarjeta vencida en el pago`.

## 11. Equipo y metodología

> **COMPLETAR por el equipo.** El enunciado exige un líder (con hasta 2 coordinadores) y todos los integrantes son desarrolladores frontend Angular.

| Rol | Nombre |
|---|---|
| Líder del proyecto | _por completar_ |
| Coordinador 1 | _por completar_ |
| Coordinador 2 | _por completar_ |
| Integrantes | _por completar_ |

**Metodología y planificación** _(por completar)_: herramienta de tablero (GitHub Projects, Trello, Jira), duración de los sprints, fechas de entregables y retrospectivas.

**Distribución de responsabilidades** _(por completar)_: quién trabajó en cada módulo (autenticación, deudas, carrito/pago, panel admin, Design System).

## 12. Uso responsable de IA

> **COMPLETAR por el equipo.** La rúbrica evalúa que el equipo domine y pueda explicar y defender su código.

Se recomienda registrar aquí:

- Para qué se usó IA (por ejemplo: explicar errores, revisar código, redactar documentación).
- Qué partes se generaron o corrigieron con IA y cómo se revisaron.
- Que cada integrante comprende y puede defender el código que entrega.

## 13. Estado actual y deuda técnica

### Funcionalidad

| Área | Estado |
|---|---|
| Autenticación, registro, guards y perfil | Completo (simulado) |
| Consulta de deudas con filtros y agrupación | Completo (datos fijos dentro del componente) |
| Carrito, pago simulado y comprobante | Completo |
| Descuentos y convenios aplicados al pago | Pendiente (`totalPagar` solo suma precios) |
| Historial de pagos del ciudadano | Pendiente (`obtenerPagos()` guarda en memoria, falta la vista) |
| Admin: conceptos, tarifas, recargos y descuentos | Pendiente (`TarifasComponent` vacío) |
| Admin: convenios y condonaciones | Pendiente (`ConveniosComponent` vacío) |
| Admin: estado de cuenta de un ciudadano | Pendiente (`EstadoCuentaComponent` vacío) |
| Admin: reportes de recaudación | Pendiente (`ReportesComponent` vacío) |

### Deuda técnica

1. **Design System sin unificar** (ver sección 8): variables y colores duplicados, faltan tokens de espaciado y breakpoints.
2. **Enums sin usar de punta a punta:** deudas y carrito usan strings (`'vigente'`, `'vencida'`) en vez de `EstadoPago`.
3. **Tipado débil:** `SconceptosService` y `CarritoComponent` usan `any[]`; debería usarse `ItemCarrito`.
4. **Datos de deudas fijos en el componente:** falta un `DeudasService` con Observables que compartan ciudadano y administrador.
5. **Duplicados:** dos `AuthService` (`app/auth.service.ts` y `app/services/auth.service.ts`) y dos modelos de usuario (`usuario.interface.ts` y `usuario2.ts`).
6. **Inconsistencia de roles:** el enum `RolUsuario` usa `'CIUDADANO'`, pero la sesión guarda `'Ciudadano'`; los guards y el login comparan strings.
7. **Carrito sin validaciones:** se puede agregar la misma deuda varias veces; se usa `alert()` como confirmación.
8. **Dos componentes de pago:** `portal-pagos` es una vista con datos fijos (el contador del carrito marca `2` fijo) y no está conectada al flujo real de `carrito` + `pago`.
9. **Pruebas:** faltan `.spec.ts` en `pago`, `perfil` y `carrusel-noticias`.
10. **Seguridad:** contraseñas en texto plano (ver sección 7).

## 14. Guía para nuevos integrantes

1. Clona el repositorio e instala con `npm install`.
2. Ejecuta `npm start` e ingresa con los [usuarios de prueba](#3-usuarios-y-datos-de-prueba).
3. Recorre el flujo ciudadano: Deudas → Carrito → Pago → Comprobante. Prueba también una tarjeta terminada en `0000`.
4. Lee `shared/models/` (modelos y enums) y `services/` (lógica) antes de tocar los componentes.
5. Lee la [sección 8](#8-design-system) antes de escribir cualquier CSS.
6. Elige una tarea de la [sección 13](#13-estado-actual-y-deuda-técnica), crea tu rama `feature/*` desde `develop` y abre un Pull Request.

### Checklist antes de abrir un Pull Request

- [ ] Compila sin errores: `npm run build`.
- [ ] Sin `any` nuevos ni strings sueltos donde exista un Enum.
- [ ] Estilos con tokens del Design System, sin colores a mano.
- [ ] Formularios validados y errores mostrados al usuario.
- [ ] Rutas protegidas con el guard que corresponda.
- [ ] Suscripciones canceladas.
- [ ] Commits con formato `tipo: descripción`.
