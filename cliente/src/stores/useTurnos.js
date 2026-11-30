// Acciones sobre los turnos.
// "cambios" es un contador: cada vez que algo cambia lo subimos, y las páginas
// que lo escuchan (con useEffect) vuelven a pedir sus datos al servidor.
import { create } from 'zustand'
import { api } from '../api'

export const useTurnos = create((set) => ({
  cambios: 0,
  avisarCambio: () => set((s) => ({ cambios: s.cambios + 1 })),

  cambiarEstado: async (id, estado) => {
    await api(`/panel/turnos/${id}`, { metodo: 'PATCH', datos: { estado } })
    set((s) => ({ cambios: s.cambios + 1 }))
  },

  marcarRecordatorio: async (id) => {
    await api(`/panel/turnos/${id}`, { metodo: 'PATCH', datos: { recordatorio_enviado: true } })
    set((s) => ({ cambios: s.cambios + 1 }))
  },

  guardarNotas: async (id, notas) => {
    await api(`/panel/turnos/${id}`, { metodo: 'PATCH', datos: { notas } })
    set((s) => ({ cambios: s.cambios + 1 }))
  },

  reprogramar: async (id, fecha, hora) => {
    await api(`/panel/turnos/${id}/reprogramar`, { metodo: 'PUT', datos: { fecha, hora } })
    set((s) => ({ cambios: s.cambios + 1 }))
  },

  crear: async (turno) => {
    const r = await api('/panel/turnos', { metodo: 'POST', datos: turno })
    set((s) => ({ cambios: s.cambios + 1 }))
    return r.codigo
  },
}))
