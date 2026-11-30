// Mensajitos que aparecen abajo a la derecha ("Turno reprogramado", "Error...").
import { create } from 'zustand'

export const useAvisos = create((set) => ({
  avisos: [],
  avisar: (texto, tipo = 'ok') => {
    const id = Date.now() + Math.random()
    set((s) => ({ avisos: [...s.avisos, { id, texto, tipo }] }))
    setTimeout(() => set((s) => ({ avisos: s.avisos.filter((a) => a.id !== id) })), 3500)
  },
}))

// Atajo para usar fuera de componentes
export const avisar = (texto, tipo) => useAvisos.getState().avisar(texto, tipo)
