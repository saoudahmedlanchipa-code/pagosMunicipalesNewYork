# Portal de Pagos Municipales – Municipalidad de New York

Sistema n.º 3 del Proyecto Semestral de **Tecnología Web** (Ingeniería Civil en Computación e Informática, Universidad de Tarapacá). Es una SPA en Angular que permite a los ciudadanos consultar sus deudas municipales, simular el pago y obtener comprobantes, y al personal municipal administrar cuentas, conceptos de cobro, tarifas, convenios y condonaciones.

> **Alcance:** frontend sin backend. Los datos son simulados en el cliente y se guardan en `localStorage`; la autenticación es de demostración. No debe usarse en producción.

_Última revisión de este documento: 4 de diciembre de 2026._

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

| Perfil | Capacidades |
|---|---|
| **Ciudadano** | Autenticarse; ver sus deudas agrupadas por concepto y estado (vigente, vencida, en convenio); buscar y filtrar; consultar el detalle de una deuda; seleccionar ítems en un carrito; aplicar un código de descuento; confirmar el pago simulado; ver o imprimir el comprobante; consultar su historial de deudas pagadas. |
| **Administrador** | Administrar cuentas; crear y gestionar conceptos, tarifas, recargos y descuentos; asignar deudas a ciudadanos; generar códigos de descuento; registrar convenios de pago en cuotas y aplicar condonaciones; revisar la cobranza de deudas vencidas; consultar el estado de cuenta de un ciudadano; ver reportes de recaudación por período y tipo de concepto. |

**Características específicas exigidas por el enunciado:** carrito de conceptos a pagar, cálculo dinámico de montos, validaciones de selección, estados de pago con Enums, comprobantes, manejo claro de errores y confirmaciones, uso intensivo de servicios y Observables, binding bidireccional y componentes alineados al Design System.

Qué está implementado y qué falta se detalla en la [sección 13](#13-estado-actual-y-deuda-técnica).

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

**Restablecer los datos de prueba.** Todo lo que se crea en la aplicación vive en el `localStorage` del navegador. Para volver al estado inicial, abre las herramientas de desarrollo (F12) → *Application* → *Local Storage* → *Clear*, o ejecuta `localStorage.clear()` en la consola y recarga.

## 3. Usuarios y datos de prueba

| Rol | Nombre | Correo | Contraseña |
|---|---|---|---|
| Ciudadano | Juan Vecino | `ciudadano@nyc.gov` | `1234` |
| Ciudadano | María González | `maria@nyc.gov` | `1234` |
| Administrador | Lisset Municipal | `admin@nyc.gov` | `admin1234` |

- **Cuentas nuevas:** los ciudadanos pueden crearla en `/register`; el administrador crea, edita y elimina cuentas de ciudadanos y administradores en `/admin/cuentas`.
- **Deudas de ejemplo:** Juan tiene 6 y María tiene 4, tomadas del catálogo inicial de 8 conceptos. El estado de cada deuda **sale de su fecha de vencimiento** (vigente si falta, vencida si ya pasó), así que con el paso del tiempo más deudas de ejemplo aparecen como vencidas.
- **Pago rechazado:** una tarjeta cuyo número termine en `0000` es rechazada ("fondos insuficientes"). Cualquier otra se aprueba a los 2 segundos.
- **Códigos de descuento:** los genera el administrador en `/admin/codigo-descuento` (para un ciudadano o para todos) y el ciudadano los aplica en el paso de pago.

### Datos guardados en `localStorage`

| Clave | Contenido | Servicio |
|---|---|---|
| `usuarioActual` | Sesión iniciada | `AuthService` |
| `cuentasUsuarios` | Todas las cuentas (de prueba, registradas y administradas) | `AuthService` |
| `usuariosRegistrados` | Clave anterior de cuentas registradas; solo se lee una vez para no perderlas | `AuthService` |
| `conceptosCatalogo` | Catálogo de conceptos y tarifas | `ConceptosService` |
| `deudasAsignadas` | Deudas de todos los ciudadanos | `DeudasService` |
| `conveniosRegistrados` | Convenios de pago | `ConveniosService` |
| `condonacionesRegistradas` | Condonaciones con su motivo | `ConveniosService` |
| `pagosRealizados` | Pagos aprobados (alimentan el historial y los reportes) | `PagoService` |
| `codigosDescuento` | Códigos generados y su uso | `CodigoDescuentoService` |

## 4. Cumplimiento de requisitos mínimos

Checklist contra el enunciado del proyecto.

### Vistas mínimas

| Requisito | Dónde | Estado |
|---|---|---|
| Login | `components/login` | Cumple |
| Landing / Home | `components/usuario-view` (noticias y eventos) y `components/admin-inicio` | Cumple |
| Perfil de usuario | `components/perfil` | Cumple |
| Catálogo o listado principal | `components/deudas` (con barra de búsqueda y filtros) | Cumple |
| Carrito / elementos seleccionados | `components/carrito` + `components/pago` | Cumple |
| Historial de pagos | `components/historial-deudas` | Cumple |
| Vistas diferenciadas Ciudadano / Administrador | `/usuario` y `/admin` con guards | Cumple |

### Requisitos funcionales del Ciudadano

| Requisito del enunciado | Dónde |
|---|---|
| Autenticarse | `login`, `register`, `AuthService` |
| Resumen de deudas por concepto y estado | `deudas` (agrupa por concepto; filtra por estado) |
| Seleccionar uno o varios ítems | `deudas` → `carrito` (una deuda no se agrega dos veces) |
| Aplicar descuentos o convenios | Código de descuento en `pago`; las cuotas de un convenio se pagan desde el carrito |
| Confirmar el pago (simulado) | `pago` + `PagoService` |
| Descargar o visualizar el comprobante | Paso `comprobante` del carrito (imprimir o guardar como PDF) |
| Historial completo de pagos | `historial-deudas` (`/historial`) |

### Requisitos funcionales del Administrador

| Requisito del enunciado | Dónde |
|---|---|
| Crear y gestionar conceptos, tarifas, recargos y descuentos | `tarifas` + `ConceptosService` |
| Reportes de recaudación por período y tipo de concepto | `reportes` + `recaudacion.ts` |
| Aplicar condonaciones | `convenios` (pestaña de condonaciones) + `ConveniosService` |
| Registrar convenios de pago | `convenios` + `ConveniosService` |
| Consultar el estado de cuenta de un ciudadano | `estado-cuenta` |
| _Extras que sostienen el flujo_ | `cuentas`, `asignar-deudas`, `codigo-descuento`, `cobranza` |

### Características específicas

| Característica | Cómo se cumple |
|---|---|
| Carrito de conceptos a pagar | `SconceptosService` + `CarritoComponent` |
| Cálculo dinámico de montos | El precio de una deuda depende de su estado (vigente: monto base menos descuento; vencida: monto base más recargo) y el pago aplica el código de descuento en vivo |
| Validaciones de selección | Carrito sin deudas repetidas; el convenio valida la selección, el pie y las cuotas antes de habilitar el botón |
| Estados de pago con Enums | `EstadoPago`, `EstadoConvenio`, `TipoCondonacion`, `MetodoPago`, `TipoConcepto` |
| Comprobantes | Paso `comprobante` con número de transacción, fecha, método e ítems |
| Manejo claro de errores y confirmaciones | Pago rechazado, errores de los servicios mostrados en pantalla y confirmaciones en línea (sin `alert()` ni `confirm()`) |
| Servicios y Observables | `DeudasService`, `ConceptosService`, `ConveniosService`, `PagoService`, `NoticiasService`, `PerfilService` (`BehaviorSubject`) |
| Binding bidireccional | `[(ngModel)]` en login, registro, filtros, formularios del administrador y pago |
| Componentes alineados al Design System | Parcial (ver [sección 8](#8-design-system)) |

### Conceptos de Angular

| Concepto | Dónde se aplica |
|---|---|
| Interpolation, Property / Event Binding | Todas las plantillas |
| Two-way binding (`[(ngModel)]`) | Login, registro, filtros, formularios del administrador, pago |
| `*ngIf`, `*ngIf-else`, `*ngFor`, `trackBy` | Listados, estados vacíos, carrito, cobranza, estado de cuenta |
| `@Input` / `@Output` | `PagoComponent` recibe `items` y `total` y emite `pagoExitoso` y `volver`; `CarruselNoticiasComponent` recibe `noticias` e `intervaloMs` |
| `@ViewChild` | `UsuarioViewComponent` controla `CarruselNoticiasComponent` |
| Template reference / local references | Formulario de pago (`NgForm`) |
| Services e inyección de dependencias | `services/` (todos `providedIn: 'root'`); `DeudasService` depende de `ConceptosService` y `ConveniosService` de `DeudasService` |
| Observables | `BehaviorSubject` en las deudas, el catálogo, los convenios, los pagos y el perfil |
| Pipe propio | `MontoPipe` (`shared/pipes/monto.pipe.ts`): formatea `1200` como `$1,200` |
| Parámetros de ruta (`ActivatedRoute`) | `convenios` y `estado-cuenta` reciben `?usuario=` (y `deuda`, `accion`) desde Cobranza |
| Guards | `guards/` (funcionales, `CanActivateFn`) |
| Enums, Interfaces, DTOs | `shared/models/` |
| Control de roles y casos no esperados | Guards, wildcard `**`, validación de formularios, errores de pago y de negocio |

## 5. Rutas y control de acceso

| Ruta | Vista | Guards |
|---|---|---|
| `/` | Login | `publicoGuard` |
| `/register` | Crear cuenta | `publicoGuard` |
| `/usuario` | Inicio del ciudadano | `authGuard`, `ciudadanoGuard` |
| `/deudas` | Consulta de deudas (búsqueda, filtros, detalle) | `authGuard`, `ciudadanoGuard` |
| `/historial` | Historial de deudas pagadas | `authGuard`, `ciudadanoGuard` |
| `/carrito` | Carrito, pago y comprobante | `authGuard` |
| `/perfil` | Perfil | `authGuard` |
| `/portal` | Portal de pagos (vista estática, ver deuda técnica) | `authGuard` |
| `/admin` | Inicio del administrador | `authGuard`, `adminGuard` |
| `/admin/cuentas` | Administrar cuentas | `authGuard`, `adminGuard` |
| `/admin/asignar-deudas` | Asignar deudas a ciudadanos | `authGuard`, `adminGuard` |
| `/admin/codigo-descuento` | Generar códigos de descuento | `authGuard`, `adminGuard` |
| `/admin/tarifas` | Conceptos, tarifas, recargos y descuentos | `authGuard`, `adminGuard` |
| `/admin/convenios` | Convenios y condonaciones | `authGuard`, `adminGuard` |
| `/admin/cobranza` | Deudas vencidas de todos los ciudadanos | `authGuard`, `adminGuard` |
| `/admin/estado-cuenta` | Estado de cuenta de los ciudadanos | `authGuard`, `adminGuard` |
| `/admin/reportes` | Reportes de recaudación | `authGuard`, `adminGuard` |
| `**` | Redirige a `/` | — |

Las rutas hijas de `/admin` heredan los guards del padre. Cobranza enlaza a Convenios con `?usuario=<id>&deuda=<id>&accion=convenio|condonar`, y Estado de cuenta muestra el detalle de un ciudadano con `?usuario=<id>`.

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
├── styles.css              Tokens y estilos globales (Design System); importa admin.css
└── app/
    ├── app.module.ts       Módulo raíz (FormsModule, enrutamiento)
    ├── app-routing.module.ts
    ├── components/
    │   ├── login/ register/ perfil/
    │   ├── usuario-view/ carrusel-noticias/      Home del ciudadano
    │   ├── deudas/ historial-deudas/             Deudas por pagar y ya pagadas
    │   ├── carrito/ pago/                        Carrito → pago → comprobante
    │   ├── portal-pagos/                         Vista estática (pendiente de integrar)
    │   ├── admin-panel/ admin-inicio/            Contenedor con rutas hijas e inicio
    │   ├── cuentas/ asignar-deudas/ codigo-descuento/
    │   ├── tarifas/ convenios/ cobranza/ estado-cuenta/ reportes/
    │   └── navbar/ navbaris/ footer/             Layout compartido
    ├── guards/             publico, auth, ciudadano, admin
    ├── services/
    │   ├── auth.service.ts              Sesión y cuentas (localStorage)
    │   ├── conceptos.service.ts         Catálogo de conceptos y cálculo de precios
    │   ├── deudas.service.ts            Deudas de todos los ciudadanos
    │   ├── convenios.service.ts         Convenios y condonaciones
    │   ├── pago.service.ts              Pago simulado (Observable) y pagos guardados
    │   ├── codigo-descuento.service.ts  Códigos de descuento
    │   ├── sconceptos.service.ts        Carrito en memoria
    │   ├── perfil.service.ts            Perfil sobre la sesión
    │   └── noticias.service.ts          Noticias y eventos
    └── shared/
        ├── models/
        │   ├── enums/          EstadoPago, EstadoConvenio, MetodoPago, RolUsuario,
        │   │                   TipoConcepto, TipoCondonacion
        │   ├── interfaces/     Concepto, Deuda, Convenio, Condonacion, Pago, ItemCarrito,
        │   │                   CodigoDescto, Usuario, Usuario2, Noticia
        │   └── dtos/           CrearConcepto, AsignarDeuda, CrearConvenio, CondonarDeuda,
        │                       GuardarCuenta, RegistrarPago
        ├── pipes/              MontoPipe
        ├── utils/              fechas.ts, validar-cuenta.ts
        └── styles/             admin.css (estilos comunes de las vistas del administrador)
```

**Flujo del ciudadano:**

```
Login → Home → Deudas (buscar, filtrar, ver detalle) → Carrito → Pago → Comprobante
                                                          │         │          │
                                                SconceptosService  PagoService  DeudasService.marcarPagadas
                                                                                      │
                                                                                      ▼
                                                                   Historial (pagos guardados en PagoService)
```

`CarritoComponent` orquesta tres pasos (`carrito` → `pago` → `comprobante`) y delega el formulario de pago en `PagoComponent` mediante `@Input`/`@Output`. Al aprobarse el pago, las deudas pasan a `PAGADO` y dejan de aparecer en `/deudas`.

**Flujo del administrador:**

```
Tarifas (catálogo) → Asignar deudas → el ciudadano la ve en /deudas
                                  │
                                  ├─ vence sin pagarse → Cobranza → Convenios (cuotas) o Condonación
                                  │
                                  └─ Estado de cuenta (deudas, pagos, convenios, condonaciones)
Pagos aprobados (PagoService) → Reportes de recaudación
```

**Dependencias entre servicios:**

```
ConceptosService ◄── DeudasService ◄── ConveniosService
PagoService ──► (pagos aprobados) ──► ReportesComponent / HistorialDeudasComponent
CodigoDescuentoService ──► PagoComponent
```

## 7. Decisiones técnicas

| Decisión | Motivo |
|---|---|
| **Guards funcionales** (`CanActivateFn` con `inject()`) en vez de clases | Es el estilo recomendado desde Angular 15 y evita código repetitivo. |
| **Pago como `Observable` con `setTimeout` y limpieza** | Simula la latencia del banco. El `Observable` incluye la función que cancela el temporizador, pero `PagoComponent` aún no cancela su suscripción (ver deuda técnica). |
| **Lógica de negocio en servicios, no en componentes** | Separa presentación y negocio; los componentes solo gestionan el formulario y el estado de la vista. |
| **`PagoComponent` desacoplado del carrito** | Se comunica solo por `@Input`/`@Output`, por lo que es reutilizable y fácil de probar. |
| **Servicios con `BehaviorSubject` y `localStorage`** | Los componentes se mantienen sincronizados (el ciudadano ve al instante una deuda recién asignada) y los datos sobreviven a un F5. Todo acceso a `localStorage` va en `try/catch` y el servicio sigue funcionando en memoria si falla. |
| **La deuda copia la tarifa del concepto** | Editar una tarifa no cambia las deudas ya emitidas. |
| **El estado de una deuda se deduce de su fecha de vencimiento** | Una deuda vigente cuya fecha ya pasó queda vencida al cargarse y se le aplica el recargo. |
| **Un concepto inactivo no se borra** | Hay deudas que lo usan; solo deja de ofrecerse para nuevas asignaciones. |
| **Las cuotas de un convenio son deudas normales** | El ciudadano las paga desde el carrito igual que cualquier otra; al pagar la última, las deudas originales pasan a pagadas. |
| **Un convenio solo se anula si no tiene cuotas pagadas** | Evita inconsistencias entre lo pagado y las deudas que se reactivan. |
| **El historial reparte el descuento del código** | El pago registra el total ya descontado; cada fila del historial muestra su parte proporcional para que la suma cuadre con lo cobrado. |
| **Confirmaciones en línea, sin `alert()` ni `confirm()`** | Se muestran dentro de la página y se pueden probar y estilizar con el Design System. |
| **Estilos comunes del administrador en `shared/styles/admin.css`** | Las vistas del administrador comparten tarjetas, tablas, KPIs y estados sin repetir CSS. |
| **Enums con diccionarios de etiquetas** (`ETIQUETAS_ESTADO_PAGO`, `ETIQUETAS_TIPO_CONCEPTO`, `NOMBRE_METODO_PAGO`) | El código usa valores estables y la interfaz muestra textos legibles. |
| **Template-driven forms** (`FormsModule` + `ngModel`) | Es el enfoque visto en clases para formularios con validación simple. |
| **Sesión y datos en `localStorage`** | No hay backend. Ver advertencia de seguridad abajo. |
| **`NgModule` clásico** | Es el modelo con el que se generó el proyecto (Angular CLI 15). |

**Seguridad.** La autenticación es solo para demostración: las contraseñas se guardan **en texto plano** en `localStorage`, los roles y los códigos de descuento se validan en el navegador, y cualquier usuario puede editar los datos desde las herramientas de desarrollo. Un sistema real necesita un backend con hash de contraseñas, tokens y validación de permisos y de montos en el servidor.

## 8. Design System

El enunciado exige que las cinco aplicaciones compartan **exactamente** el mismo Design System: componentes, tipografía, paleta, espaciados, breakpoints, estados de interacción (hover, focus, disabled, loading, error) y layout base (header, navegación, contenido, footer).

### Tokens definidos en `src/styles.css`

| Categoría | Tokens |
|---|---|
| Color de marca | `--primary-blue` `#0f2c4b`, `--primary-blue-hover` `#173f65`, `--accent-blue` `#008ccb`, `--nyc-red` `#d9381e` |
| Superficies | `--bg-color` `#e8f4f8`, `--card-bg` `#ffffff`, `--bg-item` `#d2ebef`, `--surface-muted`, `--surface-neutral` |
| Texto y bordes | `--text-dark`, `--text-gray`, `--border-color` |
| Estados | `--success-color`, `--success-bg`, `--error-color`, `--error-bg`, `--error-border`, `--warning-color`, `--warning-bg` |
| Notificaciones | `--notif-exito-texto`, `--notif-exito-borde`, `--notif-exito-fondo`, `--notif-error-texto`, `--notif-error-borde`, `--notif-error-fondo` |
| Tipografía | `--font-body` (Segoe UI, Roboto, Helvetica, Arial, sans-serif), `--font-heading` (Georgia, serif) |
| Forma y layout | `--radius-sm` `4px`, `--content-max-width` `1100px` |

### Layout base

Header y navegación (`navbar`, `navbaris`), contenido principal y `footer` son componentes compartidos. Los mensajes de éxito y error usan el componente `<app-notificacion>` (HU-06). Los íconos vienen de Bootstrap Icons. Las vistas del administrador comparten además `shared/styles/admin.css` (tarjetas, KPIs, tablas, campos de formulario y clases de estado `.estado--*`), que se importa desde `styles.css`.

### Cómo usar el Design System

1. Usa siempre `var(--token)`; **nunca** un color en hexadecimal ni una fuente escrita a mano.
2. Si falta un token, agrégalo en `styles.css` y no en el CSS del componente.
3. Todo botón, input, tarjeta y tabla debe tener estados `hover`, `focus`, `disabled` y `error`.
4. Mantén el ancho de contenido en `var(--content-max-width)`.
5. Para una vista del administrador, parte de las clases de `admin.css` antes de escribir CSS propio.

### Estado de adherencia (revisión honesta)

Las vistas del administrador ya se apoyan en `admin.css` y en los tokens, y se agregaron los tokens de advertencia. Pero el Design System **sigue sin estar aplicado de forma uniforme**, sobre todo en las vistas del ciudadano:

- **Variables que no existen en `styles.css`:** `--navy` (la más usada, más de 40 veces), `--cian`, `--fuente-texto`, `--fondo-pagina`, `--rojo`, `--fondo-suave`, `--celeste` y `--borde`. Aparecen en 14 archivos CSS (entre ellos `deudas`, `historial-deudas`, `carrito`, `pago`, `navbar`, `usuario-view`, `perfil` y varias vistas del administrador). Muchas llevan un valor de respaldo (`var(--navy, #112F4E)`), por lo que se ven bien, pero no son tokens.
- **Colores escritos a mano en hexadecimal:** las líneas más afectadas son `carrito` (69), `deudas` (62), `historial-deudas` (36), `login` (21), `register` (18), `usuario-view` (16) y `navbar` (15).
- **Fuentes escritas a mano** (`sans-serif`, `Arial`) en lugar de `--font-body` / `--font-heading`.
- **Sin tokens de espaciado.**
- **Breakpoints inconsistentes:** hay 9 anchos distintos en las `@media` (480, 576, 600, 640, 700, 760, 800, 860 y 900 px) y ninguno es un valor compartido.
- **Restos de otra base:** `styles.css` mantiene reglas para `app-userhome` y `app-adminhome`, selectores que no existen en este proyecto.
- **Bootstrap no está instalado;** solo se usa su fuente de íconos.

La unificación está en la [sección 13](#13-estado-actual-y-deuda-técnica).

## 9. Convenciones de código

- **Idioma:** nombres de dominio en español (`deudas`, `carrito`, `procesarPago`), coherente con el enunciado. Los términos técnicos de Angular quedan en inglés.
- **Nombres:** `PascalCase` para clases, enums e interfaces; `camelCase` para variables y métodos; `UPPER_SNAKE_CASE` para valores de enum y constantes.
- **Interfaces:** sin la letra `I` inicial (`Deuda`, no `IDeuda`).
- **Archivos:** uno por clase, en minúsculas con guiones y el patrón característica + tipo (`pago.service.ts`, `estado-pago.enum.ts`).
- **Tipado:** evitar `any`. Usar las interfaces de `shared/models/`.
- **Lógica:** la de negocio va en servicios; los componentes solo coordinan la vista. Los servicios que guardan datos exponen un `Observable` y no la lista mutable.
- **Estados:** usar los Enums (`EstadoPago`, `EstadoConvenio`, `MetodoPago`, `TipoConcepto`, `TipoCondonacion`) en vez de strings sueltos.
- **Inmutabilidad:** actualizar listas con spread (`[...lista, nuevo]`, `lista.map(...)`) y no con `push`.
- **Persistencia:** todo acceso a `localStorage` va dentro de `try/catch`.
- **Errores y confirmaciones:** mostrarlos en la página; no usar `alert()` ni `confirm()`.
- **Montos:** en las vistas del administrador, usar `MontoPipe`.
- **Suscripciones:** cancelar en `ngOnDestroy` (por ejemplo con `Subscription`) o usar el pipe `async`.
- **Comentarios:** explican el porqué, no el qué.
- **Estilos:** solo tokens del Design System (sección 8).

## 10. Flujo de trabajo con Git

Convención de ramas: `main` (estable), `develop` (integración), `feature/*`, `hotfix/*` y `refactor/*`. El repositorio se trabaja con Pull Requests numerados; el último integrado al elaborar este documento es el #49 (`feature/notificaciones`). Para ver las ramas disponibles: `git branch -a`.

1. Crear la rama desde `develop` actualizado: `git checkout develop && git pull`, luego `git checkout -b feature/nombre-corto`.
2. Hacer commits pequeños y atómicos.
3. Abrir un **Pull Request** hacia `develop` con revisión de al menos un compañero.
4. Resolver los conflictos en la rama de trabajo antes de integrar.
5. `main` solo recibe cambios desde `develop` al cerrar un hito.

**Commits** (Conventional Commits): `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `style:`, `chore:`.
Ejemplo: `feat: agregar validación de tarjeta vencida en el pago`.

## 11. Equipo y metodología

| Rol | Nombre |
|---|---|
| Líder del proyecto | Saoud Ahmed |
| Cólider 1 | Felipe Díaz |
| Cólider 2 | Bryan Palacios |
| Integrantes | Marcos Caldas, Bastián Hernández, Enzo Llancabure y José Yampara |

**Metodología y planificación:** El equipo trabajó utilizando la metodología ágil Scrum, organizando el desarrollo mediante épicas e historias de usuario. Las épicas permitieron agrupar las funcionalidades principales del sistema, mientras que las historias de usuario ayudaron a definir los requerimientos y las tareas específicas desde la perspectiva de los usuarios.
La planificación y organización del trabajo se realizaron considerando las funcionalidades del proyecto, procurando mantener un desarrollo ordenado y facilitar el seguimiento de las tareas y los avances del equipo.

**Distribución de responsabilidades:** El desarrollo del proyecto se organizó mediante la distribución de funcionalidades en distintas ramas del repositorio GitHub. Cada rama permitió trabajar de forma independiente en determinadas características del sistema, facilitando la organización del código y la integración de los avances.
Las responsabilidades se distribuyeron en las siguientes áreas: autenticación y gestión de usuarios, consulta y administración de deudas, carrito de compras y procesamiento de pagos, administración de tarifas y conceptos municipales, convenios y condonaciones, cobranza, estado de cuenta, reportes de recaudación y códigos de descuento. También se consideraron tareas relacionadas con el diseño y la mejora de las interfaces de usuario.

## 12. Uso responsable de IA

Durante el desarrollo del proyecto se utilizaron herramientas de inteligencia artificial como apoyo en distintas etapas del trabajo. Estas herramientas facilitaron la resolución de dudas técnicas, la comprensión de conceptos relacionados con Angular y TypeScript, la detección y corrección de errores y la búsqueda de posibles soluciones durante la implementación de funcionalidades.

También se utilizaron como apoyo para mejorar la redacción de documentación y organizar algunas ideas relacionadas con los requerimientos del sistema.

El uso de estas herramientas no reemplazó el trabajo de los integrantes ni la toma de decisiones del equipo. Las sugerencias y respuestas generadas fueron revisadas y evaluadas antes de ser aplicadas, verificando que fueran adecuadas para las necesidades del proyecto.

Finalmente, el equipo mantuvo la responsabilidad sobre el código implementado, las funcionalidades desarrolladas y los resultados obtenidos, procurando utilizar la inteligencia artificial de manera ética y complementaria al aprendizaje y al trabajo realizado.

## 13. Estado actual y deuda técnica

### Funcionalidad

| Área | Estado |
|---|---|
| Autenticación, registro, guards y perfil | Implementado (simulado) |
| Consulta de deudas: búsqueda por texto, filtros por concepto y estado, agrupación y detalle | Implementado; los datos salen de `DeudasService` |
| Carrito (sin deudas repetidas y con opción de quitar), pago simulado y comprobante | Implementado |
| Código de descuento aplicado al pago | Implementado |
| Convenios aplicados al pago (cuotas pagables desde el carrito) | Implementado |
| Historial de deudas pagadas del ciudadano | Implementado (`/historial`) |
| Admin: cuentas de ciudadanos y administradores | Implementado |
| Admin: asignar deudas | Implementado |
| Admin: conceptos, tarifas, recargos y descuentos | Implementado |
| Admin: convenios y condonaciones | Implementado |
| Admin: cobranza de deudas vencidas | Implementado |
| Admin: estado de cuenta de un ciudadano | Implementado |
| Admin: reportes de recaudación | Implementado |
| Admin: códigos de descuento | Implementado |
| Notificaciones de éxito y error (HU-06) | Implementado |
| Portal de pagos (`/portal`) | Vista estática, sin conectar al carrito (ver deuda técnica) |

### Deuda técnica

1. **Design System sin unificar** (ver sección 8): variables inexistentes, colores a mano, fuentes sueltas, breakpoints distintos y sin tokens de espaciado.
2. **Enums a medias:** `Deuda` ya usa `EstadoPago` y `TipoConcepto`, pero `ItemCarrito.estado` sigue siendo `string`, y el rol de la sesión es un string (`'Ciudadano'`, `'Administrador'`) que los guards y el login comparan a mano, mientras el enum `RolUsuario` (`'CIUDADANO'`) solo lo usan el perfil y su servicio.
3. **Tipado débil en el carrito:** `SconceptosService` y `CarritoComponent` usan `any[]`, `Comprobante.items` es `any[]` y `DeudasComponent.agregar()` recibe `any`; debería usarse `ItemCarrito` o `Deuda`.
4. **Duplicados:**
   - `app/auth.service.ts` (26 líneas) quedó sin usar junto a `app/services/auth.service.ts`: se puede borrar.
   - Hay dos modelos de usuario: `usuario.interface.ts` (lo usa el perfil) y `usuario2.ts` (lo usa la sesión).
5. **`/portal` desconectado:** `portal-pagos` tiene datos fijos (el contador del carrito marca `2`) y no usa el flujo real de `carrito` + `pago`. Hay que integrarlo o retirarlo.
6. **Pruebas insuficientes:**
   - Con pruebas reales: `deudas`, `carrito`, `reportes`, `cuentas`, `estado-cuenta`, `notificacion`, `AuthService`, `ConveniosService` y `SconceptosService`.
   - Solo la prueba generada por el CLI (`should create`): `login`, `register`, `navbar`, `navbaris`, `footer`, `usuario-view`, `portal-pagos`, `admin-panel`, `tarifas`, `convenios`, `codigo-descuento` y `CodigoDescuentoService`.
   - Sin archivo `.spec.ts`: `pago`, `perfil`, `carrusel-noticias`, `admin-inicio`, `asignar-deudas`, `cobranza`, `historial-deudas`, `PagoService`, `DeudasService`, `ConceptosService`, `PerfilService` y `NoticiasService`.
7. **Seguridad:** contraseñas en texto plano, permisos, montos y códigos de descuento validados solo en el navegador (ver sección 7).
8. **Suscripción del pago sin cancelar:** `PagoComponent` no guarda ni cancela la suscripción a `procesarPago()`. Si el usuario sale de la vista antes de los 2 segundos, el pago se completa igual. Falta cancelarla en `ngOnDestroy` o usar `take(1)`.
9. **Código de descuento y reportes:** el pago guarda el total ya descontado y los ítems con su precio original; el historial reparte el descuento en proporción, y cualquier otra vista que sume ítems debe hacer lo mismo.

### Resuelto desde la versión anterior

- Historial de pagos, descuentos y convenios aplicados al pago, y las siete vistas del administrador (antes vacías).
- Carrito sin deudas repetidas y confirmaciones en línea en lugar de `alert()`.
- `DeudasService` con Observables que comparten ciudadano y administrador (las deudas ya no están fijas en el componente).
- Pagos guardados en `localStorage`, para que el historial y los reportes sobrevivan a un F5.
- Se arreglaron los tests que fallaban y el límite de CSS que hacía fallar `npm run build`.
- Notificaciones de éxito y error reutilizables (`<app-notificacion>`, HU-06).
- El carrito permite quitar deudas.

## 14. Guía para nuevos integrantes

1. Clona el repositorio e instala con `npm install`.
2. Ejecuta `npm start` e ingresa con los [usuarios de prueba](#3-usuarios-y-datos-de-prueba).
3. Recorre el flujo del ciudadano: Deudas → Carrito → Pago → Comprobante → Historial. Prueba también una tarjeta terminada en `0000`.
4. Recorre el flujo del administrador: Tarifas → Asignar deudas → Cobranza → Convenios → Estado de cuenta → Reportes. Después entra como ciudadano y comprueba que ve los cambios.
5. Lee `shared/models/` (modelos y enums) y `services/` (lógica) antes de tocar los componentes.
6. Lee la [sección 8](#8-design-system) antes de escribir cualquier CSS.
7. Si algo se ve raro, restablece los datos (ver [sección 2](#2-puesta-en-marcha)).
8. Elige una tarea de la [sección 13](#13-estado-actual-y-deuda-técnica), crea tu rama `feature/*` desde `develop` y abre un Pull Request.

### Checklist antes de abrir un Pull Request

- [ ] Compila sin errores: `npm run build`.
- [ ] Sin `any` nuevos ni strings sueltos donde exista un Enum.
- [ ] Estilos con tokens del Design System, sin colores a mano.
- [ ] Formularios validados y errores mostrados al usuario, sin `alert()`.
- [ ] Rutas protegidas con el guard que corresponda.
- [ ] Suscripciones canceladas.
- [ ] Acceso a `localStorage` dentro de `try/catch`.
- [ ] Prueba unitaria para la lógica nueva.
- [ ] Commits con formato `tipo: descripción`.
