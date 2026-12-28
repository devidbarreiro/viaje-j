import { descifrar } from './cifra.js'
const $ = (s) => document.querySelector(s)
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
})
