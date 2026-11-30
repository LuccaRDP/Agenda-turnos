# Modelo Peluquería — Sistema de turnos

Modelo de muestra de SolvUp para ofrecer a dueños de peluquerías y barberías.

Tiene **dos interfaces**:

| Interfaz | Dirección | Quién la usa |
| --- | --- | --- |
| **Panel de la peluquería** | `/panel` | El dueño o quien toma los turnos (pide clave) |
| **Página de reservas** | `/reservar` | El cliente, desde el link que le mandan por WhatsApp o Instagram |

**Herramientas:** React + Vite + React Router + Zustand + Tailwind (pantalla) · Node.js + Express 5 (servidor) · MySQL (datos) · Recharts (gráficos).

---

## 1. Cómo funciona el circuito

1. El cliente escribe por **WhatsApp Business** o **Instagram** pidiendo turno.
2. El peluquero le contesta con una **respuesta rápida** que tiene el link de `/reservar`.
3. El cliente elige **servicio → día → hora**, pone sus datos y dice por dónde escribió.
4. El turno queda **confirmado** con un **ID único** (ej: `T-7F3K2A`) y aparece solo en el **calendario** del panel.
5. El día del turno, el peluquero toca **Enviar recordatorio**: se abre el chat del cliente (WhatsApp con el mensaje ya escrito; en Instagram el mensaje queda copiado para pegarlo).
6. Después del corte lo marca como **Hecho** → suma en **Ganancias**.

---

## 2. Instalarlo en tu computadora (una sola vez)

Necesitás **Node.js** y **MySQL** (los mismos que usás para la Bitácora).

**Paso 1 — Archivo de configuración.**
Dentro de `servidor`, copiá `.env.example` y renombrá la copia a `.env`. Completá tu usuario y contraseña de MySQL (`DB_USER`, `DB_PASSWORD`). Ahí también está la clave del panel (`ADMIN_CLAVE`, por defecto `peluqueria123`).

**Paso 2 — Instalar el servidor.** Abrí una terminal en la carpeta `servidor`:

```
npm install
```
Descarga las librerías del servidor (Express, mysql2, etc.) en `node_modules`.

**Paso 3 — Crear la base de datos con datos de ejemplo.**

```
npm run instalar
```
Crea la base `peluqueria`, sus tablas, y carga 6 meses de turnos inventados para que los gráficos se vean llenos en la demo.

**Paso 4 — Abrirlo.** Doble click en `iniciar-peluqueria.bat`. La primera vez instala y construye la pantalla (tarda un poco). Después se abre solo en `http://localhost:3005/panel`.

---

## 3. Para programar (modo desarrollo)

Usás **dos terminales** a la vez:

| Terminal | Carpeta | Comando | Qué hace |
| --- | --- | --- | --- |
| 1 | `servidor` | `npm run dev` | Prende el servidor en el puerto 3005 y se reinicia solo al guardar |
| 2 | `cliente` | `npm run dev` | Prende la pantalla en `http://localhost:5173` y se actualiza sola al guardar |

Cuando terminás de hacer cambios en la pantalla: en `cliente`, `npm run build`. Eso actualiza lo que abre el `.bat`.

Otros comandos (en `servidor`):

- `npm run reiniciar-demo` → **borra todo** y vuelve a cargar los datos de ejemplo. Útil antes de mostrarle la demo a un cliente.

---

## 4. Qué hay en cada pantalla del panel

| Pantalla | Para qué sirve |
| --- | --- |
| **Inicio** | Turnos de hoy con botón de recordatorio, ganancia y cortes del mes, turnos pasados "sin cerrar" y la respuesta rápida para copiar |
| **Calendario** | El mes con la cantidad de turnos por día. Tocás un día y ves su agenda. Feriados en rojo, días cerrados en gris |
| **Turnos** | Lista por rango (hoy, mañana, 7 días…) y buscador por **ID**, nombre o teléfono |
| **Servicios y precios** | Agregar, editar precio y duración, **dar de baja** o volver a dar de alta. Cambiar un precio no toca los turnos ya tomados |
| **Ganancias** | Gráfico de los últimos 12 meses, día por día, por servicio, comparación entre dos meses y registro de cortes por día |
| **Configuración** | Datos del local, mensaje de recordatorio, días y horarios (con horario partido), feriados/días cerrados y promociones |

Cada **turno** muestra: ID único, cliente, teléfono/Instagram, por dónde se comunicó, servicio, precio y botones: **Enviar recordatorio · Reprogramar · Hecho · No vino · Cancelar · Nota**.

**Reprogramar** solo te deja elegir horarios libres (no pisa otros turnos) y después te ofrece avisarle al cliente el nuevo horario.

---

## 5. Cómo está ordenado el código

```
peluqueria-modelo/
├── iniciar-peluqueria.bat     ← abre todo con doble click
├── servidor/
│   ├── index.js               ← arranca Express y conecta las rutas
│   ├── db.js                  ← conexión a MySQL
│   ├── instalar.js            ← crea tablas y datos de ejemplo
│   ├── logica/
│   │   ├── disponibilidad.js  ← calcula horas libres y promociones (lo más importante)
│   │   ├── fechas.js          ← ayudas para fechas y horas
│   │   ├── codigo.js          ← genera el ID único del turno
│   │   └── auth.js            ← clave del panel
│   └── rutas/
│       ├── publico.js         ← lo que usa la página de reservas (sin clave)
│       ├── turnos.js          ← turnos del panel (reprogramar, estados...)
│       ├── servicios.js
│       ├── configuracion.js
│       └── estadisticas.js    ← números de Inicio y Ganancias
└── cliente/src/
    ├── App.jsx                ← mapa de pantallas (React Router)
    ├── api.js                 ← función única para hablar con el servidor
    ├── index.css              ← COLORES DE LA MARCA
    ├── stores/                ← estado global con Zustand
    ├── components/            ← piezas reutilizables (TarjetaTurno, Modal...)
    ├── pages/panel/           ← pantallas del peluquero
    ├── pages/publico/         ← Reservar y Confirmación (cliente)
    └── utils/                 ← fechas, plata y links de WhatsApp/Instagram
```

Una buena forma de estudiarlo: seguí **un turno** de punta a punta.
`Reservar.jsx` → `api.js` → `rutas/publico.js` (POST /turnos) → `logica/disponibilidad.js` → tabla `turnos` → `Calendario.jsx`.

---

## 6. Adaptarlo a cada peluquería

1. **Colores:** en `cliente/src/index.css`, bloque `@theme`. Cambiás la escala `--color-marca-…` por el color de la peluquería (generala en uicolors.app) y `--color-tinta` para el fondo oscuro. Todo el sistema cambia solo.
2. **Nombre, dirección, redes, horarios, servicios y promociones:** desde **Configuración** y **Servicios** en el panel. No hace falta tocar código.
3. **Logo:** el ícono del rayo está en `PanelLayout.jsx`, `Login.jsx` y `Reservar.jsx` (componente `Zap`). Se puede reemplazar por una imagen `<img src="/logo.png">` puesta en `cliente/public`.
4. **Clave del panel:** `ADMIN_CLAVE` en `servidor/.env`.

---

## 7. Para cuando sea un cliente real (pendiente)

- **Publicarlo en internet** (hoy corre en tu computadora): un hosting para Node + MySQL (por ejemplo Railway o un VPS) y un dominio. Sin esto, el link de reservas solo funciona en tu red.
- **Usuarios:** hoy hay una sola clave. Si el local tiene varios peluqueros, se agregan usuarios y que cada turno tenga su peluquero.
- **Recordatorios automáticos:** hoy el peluquero toca el botón (gratis). Automatizarlo requiere la API oficial de WhatsApp Business (de pago por mensaje).
- **Seña con Mercado Pago** para bajar los "no vino".

---

## 8. Versión demo (sin servidor)

Para mostrarle el sistema a un cliente con un link, sin instalar nada:

```
cd cliente
npm run build:demo
```
Arma la carpeta `cliente/dist-demo`: la misma pantalla, pero en vez de hablar con Express usa `src/demo/servidorDemo.js`, que hace lo mismo dentro del navegador y guarda los datos en el propio navegador. Las rutas llevan `#` (ej: `#/panel`) porque es una sola página.

Publicada en: https://claude.ai/artifact/ALDQaBiqxwAAKi9tbLxheG
