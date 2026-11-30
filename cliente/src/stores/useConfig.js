// Configuración del local: datos generales, horarios, feriados y promociones.
import { create } from 'zustand'
import { api } from '../api'

export const useConfig = create((set, get) => ({
  general: null,
  horarios: [],
  feriados: [],
  promociones: [],
  cargada: false,

  cargar: async () => {
    const datos = await api('/panel/config')
    set({ ...datos, cargada: true })
  },

  guardarGeneral: async (general) => {
    await api('/panel/config/general', { metodo: 'PUT', datos: general })
    await get().cargar()
  },

  guardarHorarios: async (horarios) => {
    await api('/panel/config/horarios', { metodo: 'PUT', datos: horarios })
    await get().cargar()
  },

  agregarFeriado: async (fecha, motivo) => {
    const r = await api('/panel/config/feriados', { metodo: 'POST', datos: { fecha, motivo } })
    await get().cargar()
    return r.turnosAfectados
  },

  borrarFeriado: async (id) => {
    await api(`/panel/config/feriados/${id}`, { metodo: 'DELETE' })
    await get().cargar()
  },

  guardarPromocion: async (promo) => {
    if (promo.id) await api(`/panel/config/promociones/${promo.id}`, { metodo: 'PUT', datos: promo })
    else await api('/panel/config/promociones', { metodo: 'POST', datos: promo })
    await get().cargar()
  },

  borrarPromocion: async (id) => {
    await api(`/panel/config/promociones/${id}`, { metodo: 'DELETE' })
    await get().cargar()
  },
}))
