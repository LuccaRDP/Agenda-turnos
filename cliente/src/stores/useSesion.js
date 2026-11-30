// Estado de la sesión del panel. "persist" lo guarda en el navegador para no pedir la clave cada vez.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useSesion = create(
  persist(
    (set) => ({
      token: null,

      entrar: async (clave) => {
        if (import.meta.env.VITE_DEMO) {
          const { servidorDemo } = await import('../demo/servidorDemo')
          const r = await servidorDemo('/auth/login', 'POST', { clave })
          return set({ token: r.token })
        }
        const respuesta = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clave }),
        })
        const json = await respuesta.json()
        if (!respuesta.ok) throw new Error(json.error)
        set({ token: json.token })
      },

      salir: () => set({ token: null }),
    }),
    { name: 'sesion-peluqueria' }
  )
)
