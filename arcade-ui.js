// Navegación y cobro comunes de las maquinitas; nunca envían mensajes por su cuenta.
(() => {
  const parametros = new URLSearchParams(location.search)
  const urlMenu = new URL('index.html' + location.search, document.baseURI || location.href)
  const destino = parametros.get('wa') || ''
  const numero = /^[1-9][0-9]{6,14}$/.test(destino) ? destino : ''
  const prefijo = parametros.get('p')
  const comando = prefijo && prefijo.length <= 4 && !/[\s\x00-\x1f]/.test(prefijo) ? prefijo : '.'
  const salir = document.querySelector('.arcade-salir')
  salir.href = urlMenu.href
  salir.addEventListener('click', e => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    location.replace(urlMenu.href)
  })
  function urlCobro(codigo) {
    return 'https://wa.me/' + numero + '?text=' + encodeURIComponent(comando + 'arcade cobrar ' + codigo)
  }
  async function copiar(codigo) {
    const txt = comando + 'arcade cobrar ' + codigo
    try { await navigator.clipboard.writeText(txt); return true } catch (_) {
      const campo = document.createElement('textarea')
      campo.value = txt
      campo.style.cssText = 'position:fixed;opacity:0;'
      document.body.append(campo); campo.select()
      try { return document.execCommand('copy') } catch (_) { return false } finally { campo.remove() }
    }
  }
  const crear = (tag, clase, texto) => {
    const nodo = document.createElement(tag)
    nodo.className = clase
    if (texto) nodo.textContent = texto
    return nodo
  }
  const panel = crear('section', 'arcade-resultado')
  panel.hidden = true
  panel.setAttribute('aria-label', 'Resultado de la partida')
  const recibo = crear('div', 'arcade-recibo')
  const nota = crear('div', 'arcade-nota', 'NULL / FIN DE PARTIDA')
  const titulo = crear('h2', 'arcade-titulo')
  const total = crear('div', 'arcade-total')
  const detalle = crear('p', 'arcade-detalle')
  const marca = crear('p', 'arcade-record')
  const acciones = crear('div', 'arcade-acciones')
  const retry = crear('button', 'arcade-retry', 'Reintentar')
  retry.type = 'button'
  const abrir = crear('a', 'arcade-whatsapp', 'Cobrar en WhatsApp')
  abrir.target = '_blank'; abrir.rel = 'noopener noreferrer'
  const copia = crear('button', 'arcade-copiar', 'Copiar código')
  copia.type = 'button'
  const aviso = crear('p', 'arcade-aviso')
  aviso.setAttribute('role', 'status')
  acciones.append(retry, abrir, copia)
  recibo.append(nota, titulo, total, detalle, marca, acciones, aviso)
  panel.append(recibo)
  document.body.append(panel)
  let actual = null, id = ''
  panel.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') e.stopPropagation() })
  retry.addEventListener('click', () => actual?.reiniciar())
  copia.addEventListener('click', async () => {
    const codigo = actual?.codigo
    if (!codigo) return
    const ok = await copiar(codigo)
    if (actual?.codigo === codigo) aviso.textContent = ok ? 'Comando copiado.' : comando + 'arcade cobrar ' + codigo
  })
  window.NullArcade = {
    urlCobro, copiar,
    ocultarResultado() {
      panel.hidden = true
      actual = null
      id = ''
    },
    resultado(datos) {
      const mostrar = panel.hidden
      actual = datos
      retry.disabled = !datos.listo
      const siguiente = JSON.stringify([datos.juego, datos.titulo, datos.puntos, datos.detalle, datos.record, datos.nuevo, datos.codigo])
      if (siguiente === id && !mostrar) return
      id = siguiente
      nota.textContent = (datos.juego || 'NULL') + ' / FIN DE PARTIDA'
      titulo.textContent = datos.titulo
      total.textContent = Math.floor(datos.puntos).toLocaleString('es-MX') + ' PTS'
      detalle.textContent = datos.detalle || ''
      marca.textContent = datos.nuevo ? 'NUEVO RÉCORD' : datos.record > 0 ? 'RÉCORD / ' + Math.floor(datos.record) : ''
      abrir.hidden = copia.hidden = !datos.codigo
      if (datos.codigo) abrir.href = urlCobro(datos.codigo)
      else abrir.removeAttribute('href')
      aviso.textContent = datos.codigo ? 'Se abre el chat con el mensaje preparado.' :
        parametros.get('t') ? 'Aún no hay puntos para cobrar.' : 'Para cobrar, entra con .arcade desde WhatsApp.'
      panel.hidden = false
      if (mostrar && datos.listo) retry.focus?.({preventScroll:true})
    }
  }
})()
