// Cuadro con un número importante (ganancia, cortes...) y su comparación.
import { TrendingUp, TrendingDown } from 'lucide-react'

export default function TarjetaDato({ titulo, valor, detalle, icono: Icono, cambio, destacada = false }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl p-5 ${destacada
      ? 'bg-marca-500 text-white shadow-[0_16px_40px_-16px] shadow-marca-500/70'
      : 'tarjeta'}`}>
      {destacada && <div className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full bg-white/10" />}
      <div className="flex items-center justify-between">
        <p className={`text-sm font-medium ${destacada ? 'text-marca-100' : 'text-slate-500'}`}>{titulo}</p>
        {Icono && (
          <span className={`grid size-9 place-items-center rounded-xl ${destacada ? 'bg-white/15' : 'bg-marca-50 text-marca-600'}`}>
            <Icono size={18} />
          </span>
        )}
      </div>
      <p className={`numeros mt-3 text-[26px] font-extrabold tracking-tight ${destacada ? 'text-white' : 'text-slate-900'}`}>{valor}</p>
      <div className="mt-1 flex items-center gap-2 text-xs">
        {cambio !== null && cambio !== undefined && (
          <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-bold ${
            destacada ? 'bg-white/20 text-white' : cambio >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
          }`}>
            {cambio >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {cambio > 0 ? '+' : ''}{cambio}%
          </span>
        )}
        {detalle && <span className={destacada ? 'text-marca-100' : 'text-slate-400'}>{detalle}</span>}
      </div>
    </div>
  )
}
