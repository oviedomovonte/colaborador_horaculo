# Horáculo · Mockup del rol Colaborador

Prototipo navegable de la pantalla de acceso y del tablero del **rol 4 · Colaborador**. HTML, CSS y JS planos. Sin build, sin dependencias, sin backend.

Esto es material de diseño para implementación, no código de producción.

## Correr

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000`. Con servidor, no con `file://`: el `mask` del isotipo y las fuentes se comportan mejor.

Entra con **cualquier correo y cualquier contraseña**. También se puede ir directo al tablero: `colaborador.html?u=ana.ruiz@empresa.mx`

## Estructura

```
index.html         Pantalla de acceso. Es la puerta del repo.
acceso.css
acceso.js
colaborador.html   Tablero del Colaborador
colaborador.css
colaborador.js
img/               isotipo + logos de SSO
```

El flujo lo imponen los enlaces, no un router: `index.html` → `colaborador.html?u=<correo>`.

## Las tres secciones

**Mi reloj** — Reloj en vivo. Entrada, pausa, reanudar, salida. Oficina o remoto, que se bloquea al iniciar la jornada. La cabecera de la card cambia de color según el estado: gris en reposo, verde en jornada, ámbar en pausa, violeta al cerrar. Contador del día, acumulado de la semana y línea de tiempo de los registros de hoy.

**Mis solicitudes** — Saldo de vacaciones (total, en trámite, disponible), filtros y el menú *Nueva solicitud* con los tres formularios. Las pendientes se pueden cancelar.

**Mi historial** — Últimas diez jornadas hábiles, con la de hoy en vivo mientras el reloj corre.

## Para quien lo implemente

### Nada de esto es real

El login **no autentica**. El parámetro `?u=` sólo sirve para saludar por nombre y armar las iniciales. Cualquiera puede abrir `colaborador.html` directo: no hay sesión ni protección, y en un mockup estático no puede haberla.

Todo el estado vive en memoria y se reinicia al recargar. No hay `localStorage`.

### Datos de ejemplo, a reemplazar

- Las diez jornadas previas del historial, generadas en `colaborador.js` → `historial`
- Las tres solicitudes iniciales, en `base()` → `solicitudes`
- Los 8 días de vacaciones del año, en `base()` → `diasVacaciones`
- El supervisor "Luis Mendoza", escrito a mano en varios puntos
- La zona "Monterrey · GMT-6" y el horario "9:00–18:00", en el HTML

### Lógica que sí está resuelta y vale la pena conservar

- **Cálculo de días hábiles** entre dos fechas (`diasHabiles`), excluyendo sábados y domingos. No contempla días festivos: eso necesita un calendario del lado del servidor.
- **Validación de saldo**: una solicitud de vacaciones se rechaza si pide más días de los disponibles, contando los que ya están en trámite.
- **Acumulado semanal** desde el lunes (`lunesDe`), sumando el historial más lo que lleve el día en curso.
- **Máquina de estados del reloj**: `fuera → trabajando ⇄ pausa → terminada`, con el tiempo de pausa descontado del total.

### Lo que haría falta del lado del servidor

| Acción en la UI | Qué necesita |
|---|---|
| Registrar entrada / salida / pausa | Marca con **hora del servidor**, no del cliente. La UI ya dice "hora verificada por el servidor"; hoy es mentira, usa `Date.now()` del navegador |
| Cargar el tablero | Jornada del día en curso, acumulado de la semana, saldo de vacaciones |
| Enviar solicitud | Crear y enrutar al supervisor que corresponda |
| Cancelar solicitud | Sólo si sigue pendiente |
| Mi historial | Jornadas paginadas del propio usuario, y nada más que las suyas |

El rol Colaborador **no ve datos de nadie más**. Es la regla que define este rol en la matriz de permisos.

### Detalles de implementación que quizá quieras conservar

- Los mismos tokens de color y tipografía en ambas pantallas, declarados como variables CSS en `:root`.
- El isotipo se pinta como `mask` con `currentColor`, no como `<img>`, para que se tiña según el fondo.
- El selector de tipo de permiso son radios nativos ocultos con labels en forma de control segmentado: funciona con flechas del teclado y `FormData` sigue leyendo el valor.
- El menú *Nueva solicitud* cierra con Esc, con clic fuera y al elegir una opción; se navega con ↑↓ y devuelve el foco al botón.
- Los botones **no dependen del evento `submit`** del formulario. Dentro de un iframe en sandbox sin `allow-forms` ese evento nunca se dispara.
- Hay `@media (prefers-reduced-motion: reduce)`.

## Referencia de diseño

Frame **06 Colaborador** del documento de roles. La matriz de permisos completa de los cuatro roles está en ese mismo documento.
