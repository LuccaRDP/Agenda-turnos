// Muestra las horas libres de un día como botones. Lo usan "Reprogramar" y "Cargar turno".
import { useEffect, useState } from 'react'
import { api } from '../api'

export default function SelectorHoras({ fecha, duracion, excluir, valor, onElegir }) {
  const [horas, setHoras] = useState([])
  const [cargando, setCargando] = useState(false)

  useEffect(() => {
    if (!fecha) return
    setCargando(true)
    api(`/panel/turnos/horas?fecha=${fecha}&duracion=${duracion}&excluir=${excluir || 0}`)
      .then(setHoras)
      .catch(() => setHoras([]))
      .finally(() => setCargando(false))
  }, [fecha, duracion, excluir])

  if (cargando) return <p className="py-3 text-sm text-slate-400">Buscando horarios libres…</p>
  if (!horas.length) return <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">No hay horarios libres ese día (cerrado, feriado o completo).</p>

  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
      {horas.map((h) => (
        <button
          key={h}
          type="button"
          onClick={() => onElegir(h)}
          className={`numeros rounded-lg border py-2 text-sm font-semibold transition ${
            valor === h ? 'border-marca-500 bg-marca-500 text-white' : 'border-slate-200 hover:border-marca-400 hover:text-marca-600'
          }`}
        >
          {h}
        </button>
      ))}
    </div>
  )
}
