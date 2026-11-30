// Arma el recordatorio y los links para abrir el chat de WhatsApp o Instagram.

const PLANTILLA_BASE =
  '¡Hola {nombre}! Te recordamos tu turno de HOY a las {hora} en {peluqueria} para {servicio}. Tu código es {codigo}. ¡Te esperamos!'

// Reemplaza {nombre}, {hora}, etc. por los datos del turno
export function armarRecordatorio(plantilla, turno, peluqueria) {
  return (plantilla || PLANTILLA_BASE)
    .replaceAll('{nombre}', turno.cliente_nombre.split(' ')[0])
    .replaceAll('{hora}', turno.hora)
    .replaceAll('{fecha}', turno.fecha.split('-').reverse().join('/'))
    .replaceAll('{servicio}', turno.servicio_nombre)
    .replaceAll('{codigo}', turno.codigo)
    .replaceAll('{peluqueria}', peluqueria || 'la peluquería')
}

// WhatsApp necesita el número con código de país: 549 + característica + número.
// Si escribieron "0381 15 5123456" o "381 5123456" lo dejamos como "5493815123456".
export function numeroWhatsapp(telefono) {
  let n = String(telefono || '').replace(/\D/g, '')
  if (n.startsWith('549')) return n
  if (n.startsWith('54')) return '549' + n.slice(2)
  n = n.replace(/^0/, '')
  n = n.replace(/^(\d{2,4})15(\d{6,8})$/, '$1$2') // saca el 15 del medio
  return '549' + n
}

export const linkWhatsapp = (telefono, texto = '') =>
  `https://wa.me/${numeroWhatsapp(telefono)}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`

// Instagram no deja escribir el mensaje por link: abrimos el chat y el texto queda copiado
export const linkInstagram = (usuario) => `https://ig.me/m/${String(usuario || '').replace('@', '')}`

// Link de la página de reservas para pasarle al cliente
export const linkReservas = () =>
  import.meta.env.VITE_DEMO ? `${import.meta.env.VITE_LINK_PUBLICO}#reservar` : `${window.location.origin}/reservar`
