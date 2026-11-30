// Ventana que aparece encima de la pantalla.
import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({ titulo, subtitulo, onCerrar, children, ancho = 'max-w-lg' }) {
  // Cerrar con la tecla Escape
  useEffect(() => {
    const alApretar = (e) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', alApretar)
    return () => window.removeEventListener('keydown', alApretar)
  }, [onCerrar])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-tinta/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onCerrar}>
      <div className={`tarjeta max-h-[92vh] w-full ${ancho} overflow-y-auto rounded-b-none p-6 sm:rounded-2xl`} onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{titulo}</h2>
            {subtitulo && <p className="mt-0.5 text-sm text-slate-500">{subtitulo}</p>}
          </div>
          <button onClick={onCerrar} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
