import { descifrar } from './cifra.js'
const $ = (s) => document.querySelector(s)
const CON_ENLACE = location.hash.length > 1   // se mira antes de que la página lo limpie
const modulo = (codigo) => URL.createObjectURL(new Blob([codigo], { type: 'text/javascript' }))

$('#entrar').addEventListener('submit', async (e) => {
  e.preventDefault()
  const boton = $('#entrar button'), fallo = $('#fallo')
  boton.disabled = true; boton.textContent = 'Abriendo…'; fallo.textContent = ''
  let v
  try {
    const r = await fetch('datos.bin', { cache: 'no-cache' })
    if (!r.ok) throw new Error('red')
    v = await descifrar(new Uint8Array(await r.arrayBuffer()), $('#clave').value)
  } catch (err) {
    fallo.textContent = err.name === 'OperationError' ? 'Esa contraseña no es.' : 'No se ha podido abrir. Prueba otra vez.'
    boton.disabled = false; boton.textContent = 'Entrar'
    return
  }
  // Solo se ejecuta código que venía dentro del fichero cifrado y autenticado
  const plan = modulo(v.plan), orden = modulo(v.orden.replaceAll("'./plan.js'", `'${plan}'`))
  window.VIAJE = { sitios: v.sitios, estado: v.estado, fotos: v.fotos }
  const estilo = document.createElement('style'); estilo.textContent = v.css; document.head.append(estilo)
  document.title = v.titulo; document.body.innerHTML = v.cuerpo; document.body.dataset.ver = 'lista'
  await import(modulo(v.app.replaceAll("'./plan.js'", `'${plan}'`).replaceAll("'./orden.js'", `'${orden}'`)))
  if (v.viaje) capaViaje(v.viaje)
})

// El viaje va en un marco por encima de la página de elegir sitios. Un enlace con votos abre directamente los sitios
function capaViaje(viaje) {
  window.VIAJE_DENTRO = viaje
  const marco = document.createElement('iframe'), volver = document.createElement('button')
  marco.src = 'viaje.html'; marco.title = 'El viaje'; marco.id = 'capa-viaje'; volver.id = 'volver-viaje'; volver.textContent = 'El viaje'
  const estilo = document.createElement('style')
  estilo.textContent = '#capa-viaje{position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99999;background:#fff}#volver-viaje{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9000;font:600 16px/1 system-ui;min-height:46px;padding:0 18px;border:0;border-radius:23px;background:#c8371f;color:#fff;box-shadow:0 2px 8px #0005}'
  const muestra = (si) => { marco.hidden = !si; marco.style.display = si ? '' : 'none'; document.documentElement.style.overflow = si ? 'hidden' : '' }
  window.verSitios = () => muestra(false); volver.onclick = () => muestra(true)
  document.head.append(estilo); document.body.append(volver, marco); muestra(!CON_ENLACE)
}
