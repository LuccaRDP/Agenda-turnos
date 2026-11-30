// Una sola función para hablar con el servidor. Agrega el token del panel si hay sesión.
import { useSesion } from './stores/useSesion'

// En la versión demo (npm run build:demo) no hay servidor: todo pasa adentro del navegador
export const ES_DEMO = Boolean(import.meta.env.VITE_DEMO)

export async function api(ruta, { metodo = 'GET', datos } = {}) {
  const token = useSesion.getState().token
  if (ES_DEMO) {
    const { servidorDemo } = await import('./demo/servidorDemo')
    try {
      return await servidorDemo(ruta, metodo, datos, token)
    } catch (e) {
      if (e.status === 401 && ruta.startsWith('/panel')) useSesion.getState().salir()
      throw e
    }
  }
  const respuesta = await fetch('/api' + ruta, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: datos ? JSON.stringify(datos) : undefined,
  })
  const json = await respuesta.json().catch(() => ({}))

  // Si el servidor dice que la sesión no sirve, cerramos sesión
  if (respuesta.status === 401 && ruta.startsWith('/panel')) useSesion.getState().salir()
  if (!respuesta.ok) throw new Error(json.error || 'No se pudo conectar con el servidor')
  return json
}
