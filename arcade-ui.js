// Navegación y cobro comunes de las maquinitas; nunca envían mensajes por su cuenta.
(() => {
  const parametros = new URLSearchParams(location.search)
  const urlMenu = new URL('index.html' + location.search, location.href)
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
  const lienzo = document.querySelector('#c')
  const caja = document.createElement('div')
  caja.className = 'arcade-cobro'
  caja.hidden = true
  const abrir = document.createElement('a')
  abrir.textContent = 'Cobrar en WhatsApp'
  abrir.target = '_blank'; abrir.rel = 'noopener noreferrer'
  const copia = document.createElement('button')
  copia.type = 'button'; copia.textContent = 'Copiar código'
  let codigoActual = ''
  copia.addEventListener('click', async () => {
    const dicho = codigoActual
    if (!dicho) return
    const ok = await copiar(dicho)
    if (codigoActual !== dicho) return
    if (!ok) return window.prompt('Copia este comando para pegarlo en Null:', comando + 'arcade cobrar ' + dicho)
    copia.textContent = '¡Copiado!'
    setTimeout(() => { copia.textContent = 'Copiar código' }, 1500)
  })
  caja.append(abrir, copia)
  if (lienzo) {
    document.body.append(caja)
    const ajustarCaja = () => {
      const r = lienzo.getBoundingClientRect()
      caja.style.setProperty('--juego-y', r.top + 'px')
      caja.style.setProperty('--juego-alto', r.height + 'px')
      caja.style.setProperty('--juego-ancho', r.width + 'px')
    }
    requestAnimationFrame(ajustarCaja)
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(ajustarCaja).observe(lienzo)
    addEventListener('resize', ajustarCaja)
  }
  window.NullArcade = {
    urlCobro, copiar,
    mostrar(codigo) {
      if (codigo === codigoActual) return
      codigoActual = codigo
      caja.hidden = !codigo
      if (codigo) abrir.href = urlCobro(codigo)
      else abrir.removeAttribute('href')
    }
  }
})()
