// Si no hay sesión, manda al login. Si hay, muestra lo que tiene adentro.
import { Navigate } from 'react-router-dom'
import { useSesion } from '../stores/useSesion'

export default function RutaProtegida({ children }) {
  const token = useSesion((s) => s.token)
  if (!token) return <Navigate to="/panel/login" replace />
  return children
}
