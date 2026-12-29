// Pinta el viaje con lo que la página principal ya ha descifrado. Abierta suelta, no enseña nada.
const v = parent !== window && parent.VIAJE_DENTRO
if (v) {
  const modulo = (codigo) => URL.createObjectURL(new Blob([codigo], { type: 'text/javascript' }))
  const estilo = document.createElement('style'); estilo.textContent = v.css; document.head.append(estilo)
  document.body.innerHTML = v.cuerpo
  await import(modulo(v.app.replace("'./viaje-datos.js'", `'${modulo(v.datos)}'`)))
}
