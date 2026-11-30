// Entrada al panel con la clave del dueño.
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Zap, Lock } from 'lucide-react'
import { useSesion } from '../../stores/useSesion'

export default function Login() {
  const { token, entrar } = useSesion()
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  if (token) return <Navigate to="/panel" replace />

  async function enviar(e) {
    e.preventDefault()
    setCargando(true)
    setError('')
    try {
      await entrar(clave)
    } catch (err) {
      setError(err.message || 'No se pudo entrar')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-tinta px-4">
      {/* Brillo azul de fondo */}
      <div className="pointer-events-none absolute -top-40 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-marca-500/30 blur-[120px]" />

      <form onSubmit={enviar} className="relative w-full max-w-sm rounded-3xl border border-white/10 bg-tinta-claro/80 p-8 shadow-2xl backdrop-blur">
        <div className="mx-auto mb-6 grid size-14 place-items-center rounded-2xl bg-marca-500 shadow-[0_0_40px] shadow-marca-500/60">
          <Zap size={28} className="fill-white text-white" />
        </div>
        <h1 className="text-center text-2xl font-extrabold text-white">Panel de la peluquería</h1>
        <p className="mt-1 text-center text-sm text-slate-400">Ingresá la clave para administrar tus turnos</p>

        <div className="relative mt-7">
          <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="password"
            autoFocus
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            placeholder="Clave"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-white outline-none placeholder:text-slate-500 focus:border-marca-500 focus:ring-4 focus:ring-marca-500/20"
          />
        </div>
        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
        <button disabled={cargando || !clave} className="boton-principal mt-5 w-full py-3">
          {cargando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
