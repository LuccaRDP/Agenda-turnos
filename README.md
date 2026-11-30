# Sistema de turnos para peluquerías y barberías

Sistema para que una peluquería o barbería maneje sus turnos sin anotador ni planillas.
El cliente reserva solo desde un link, y el dueño ve todo en un panel: calendario, recordatorios, precios y ganancias.

**Demo online:** https://claude.ai/artifact/ALDQaBiqxwAAKi9tbLxheG (clave del panel: `peluqueria123`)

## Qué hace

**Página de reservas (cliente)** — `/reservar`
- El cliente elige **servicio → día → hora** y deja sus datos. Solo ve los horarios libres.
- Respeta horarios del local (también horario partido), feriados, días cerrados y promociones.
- Al confirmar recibe un **código único** de turno (ej: `T-7F3K2A`).

**Panel de la peluquería** — `/panel`
- **Inicio:** turnos de hoy con botón de recordatorio por WhatsApp o Instagram, ganancia del mes y turnos sin cerrar.
- **Calendario:** el mes con la cantidad de turnos por día y la agenda de cada día.
- **Turnos:** lista por rango y buscador por código, nombre o teléfono. Reprogramar, marcar como hecho, no vino o cancelado.
- **Servicios y precios:** alta, baja y edición de precio y duración.
- **Ganancias:** gráficos de 12 meses, día por día, por servicio y comparación entre meses.
- **Configuración:** datos del local, mensaje de recordatorio, horarios, feriados y promociones.

## Tecnologías

| Parte | Herramientas |
|---|---|
| Cliente | React + Vite, Tailwind CSS, React Router, Zustand, Recharts |
| Servidor | Node.js + Express |
| Base de datos | MySQL |

## Cómo correrlo

Los pasos completos están en [GUIA.md](GUIA.md). Resumen:

1. En `servidor`: copiar `.env.example` como `.env` y completar los datos de MySQL.
2. En `servidor`: `npm install` y `npm run instalar` (crea la base con 6 meses de datos de ejemplo).
3. Dos terminales: `npm run dev` en `servidor` y `npm run dev` en `cliente`.
4. Abrir http://localhost:5173/panel (clave `peluqueria123`) y http://localhost:5173/reservar.

## Capturas

![Inicio del panel](imagenes-muestra/inicio-panel.png)
![Calendario](imagenes-muestra/calendario.png)
![Ganancias](imagenes-muestra/ganancias.png)
![Página de reservas](imagenes-muestra/reservar.png)
![Turnos](imagenes-muestra/turnos.png)

---
Desarrollado por Lucca Ritorto
