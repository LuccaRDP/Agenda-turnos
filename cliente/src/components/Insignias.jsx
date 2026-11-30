// Etiquetitas de colores para el estado del turno y el canal por donde llegó el cliente.
import { MessageCircle, Camera } from 'lucide-react'

const ESTADOS = {
  confirmado: { texto: 'Confirmado', clases: 'bg-marca-50 text-marca-700 ring-marca-200' },
  completado: { texto: 'Completado', clases: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  cancelado: { texto: 'Cancelado', clases: 'bg-slate-100 text-slate-500 ring-slate-200' },
  ausente: { texto: 'No vino', clases: 'bg-amber-50 text-amber-700 ring-amber-200' },
}

export function EstadoBadge({ estado }) {
  const e = ESTADOS[estado] || ESTADOS.confirmado
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${e.clases}`}>{e.texto}</span>
}

export function CanalBadge({ canal }) {
  const esWp = canal === 'whatsapp'
  const Icono = esWp ? MessageCircle : Camera
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        esWp ? 'bg-green-50 text-green-700 ring-green-200' : 'bg-pink-50 text-pink-700 ring-pink-200'
      }`}
    >
      <Icono size={12} /> {esWp ? 'WhatsApp' : 'Instagram'}
    </span>
  )
}
