// Servicios de la peluquería (corte, barba, teñido...).
import { create } from 'zustand'
import { api } from '../api'

export const useServicios = create((set, get) => ({
  lista: [],

  cargar: async () => set({ lista: await api('/panel/servicios') }),

  // Si tiene id lo modifica, si no lo crea
  guardar: async (servicio) => {
    if (servicio.id) await api(`/panel/servicios/${servicio.id}`, { metodo: 'PUT', datos: servicio })
    else await api('/panel/servicios', { metodo: 'POST', datos: servicio })
    await get().cargar()
  },

  cambiarActivo: async (id, activo) => {
    await api(`/panel/servicios/${id}/activo`, { metodo: 'PATCH', datos: { activo } })
    await get().cargar()
  },

  borrar: async (id) => {
    await api(`/panel/servicios/${id}`, { metodo: 'DELETE' })
    await get().cargar()
  },
}))
