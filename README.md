# juego-bot-Null
Juegos de Null 

## Validar cambios

`node --test tests/arcade.test.cjs` prueba las rutas y la lógica con un navegador simulado.
Para la prueba táctil usa un servidor estático y abre `index.html`. El enlace de
`.arcade` añade el boleto necesario para cobrar. El botón de cobro prepara un
mensaje: la persona aún debe enviarlo en WhatsApp.

Antes de publicar esta revisión del arcade, el bot Null2 debe tener desplegado
el soporte de los códigos `F` (Frecuencia Cero) y `V` (Nave campaña). Los códigos
`N` anteriores y sus récords se conservan como Nave clásica.
