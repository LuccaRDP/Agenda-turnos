import { CheckCircle2, AlertCircle } from 'lucide-react'
import { useAvisos } from '../stores/useAvisos'

export default function Avisos() {
  const avisos = useAvisos((s) => s.avisos)
  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2">
      {avisos.map((a) => (
        <div
          key={a.id}
          className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${
            a.tipo === 'error' ? 'bg-red-600' : 'bg-tinta'
          }`}
        >
          {a.tipo === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} className="text-marca-400" />}
          {a.texto}
        </div>
      ))}
    </div>
  )
}
