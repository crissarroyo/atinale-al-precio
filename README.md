# Atínale al precio

Juego de adivinar precios para jugar en grupo y en persona: una pantalla para la tele y los celulares como control. Lleva las etapas de un programa de concursos, con foro y logo propios.

- Celulares: https://crissarroyo.github.io/atinale-al-precio/
- Tele o computadora: https://crissarroyo.github.io/atinale-al-precio/tele.html
- Lo que se sube a `main` se publica solo en GitHub Pages.

## Cómo se juega

1. **Lobby.** En la tele sale un código QR para entrar a la partida. Es el único QR: no va el del Wi-Fi. Cada quien escribe su nombre y espera ahí.
2. **Atriles.** Puede entrar mucha gente al lobby, y de ahí suben de una en una, por sorteo o escogidas, hasta completar 4. Aparece un producto y cada una anota en su celular cuánto cree que cuesta. Pasa al foro quien se acerque más sin pasarse. Si las cuatro se pasan, vuelven a anotar.
3. **Juego de precios.** Quien ganó juega en el foro uno de los seis juegos, al azar. Mientras, otra persona del lobby toma su atril.
4. **Ruleta.** Después de tres rondas, los tres que pasaron al foro giran una o dos veces para acercarse a 100 sin pasarse. Gana uno.
5. Se repiten otras tres rondas y otra ruleta.
6. **Gran Paquete.** Los dos ganadores de la ruleta le ponen precio a un paquete de tres premios cada quien. Gana quien se acerque más sin pasarse. Con $100 de error o menos se lleva también el paquete del otro.

Los seis juegos: La Montaña Siniestra, Plinko, El Tiempo Es Oro, Contra Reloj, En la Zona Ganadora y Con Melón o con Sandía.

**Con celular o con alguien que presente solo.** Con celular, cada quien anota su precio. Si alguien presenta solo, los demás le dicen el precio en voz alta y él los escribe. También se puede mezclar: el presentador agrega a quien no trae celular y anota por esa persona.

## Productos

Van como foto real sin fondo sobre un foro 3D. El foro, los atriles, el telón y la ruleta se hacen una sola vez; ningún producto necesita render.

- Unos 100 para empezar, que dan para 3 o 4 partidas sin repetir: 52 de súper, 24 de casa y electrónica, y 24 premios grandes. Cada partida usa 6 en los atriles, unos 15 en los juegos y 6 en el Gran Paquete.
- Cada uno lleva foto, nombre, presentación, precio, tienda y mes. El precio es el normal, no el de oferta. Al revelarlo salen también la tienda y el mes.
- Cada uno lleva su tamaño aproximado, para que un refrigerador no salga igual de grande que una botella.
- Los viajes no se recortan: van como foto en la pantalla grande del foro.
- Las fotos de Chedraui ya vienen con fondo blanco. En una prueba, una foto recortada en WebP con transparencia pesó 25 KB; la orilla sale un poco mordida y hay que afinarla.
- La tele y quien presenta cargan los precios. El celular de los participantes no, para que nadie los vea antes.
- Cada cierto tiempo se revisan los precios en la misma tienda. Las fotos se quedan y los cambios se aprueban antes de publicarse.

## Lo que ya está listo

- `config.js`: conexión a Firebase, en `window.PRECIO`.
- `database.rules.json`: reglas de la base, ya publicadas en el proyecto `atinale-al-precio`. Realtime Database en Estados Unidos, plan gratuito.
- Entrada anónima encendida: nadie necesita cuenta.
- `qr.js`: dibuja códigos QR.
- `sonido.js` y `sonidos/`: efectos y música de fondo.
- `fuentes/`: Montserrat 700 y 900.
- El lobby y los cuatro atriles, de principio a fin. Faltan los seis juegos del foro, la ruleta y el Gran Paquete: por ahora, a quien gana en los atriles solo se le anota que pasó al foro.
- `tele.html`: la pantalla de la tele. Hace la partida, enseña el QR y dibuja el foro, los atriles y a los participantes. `pantalla.html` es la misma para un Chromecast.
- `index.html`: los celulares. Se entra como organizador, presentador o participante.
- `muestra.html`: el foro con un solo producto, para aprobar cómo se ve. Se abre el telón, entra el producto y se revela el precio. No usa la base.

## El foro

- `foro3d.js`: el escenario, el telón, el producto, la etiqueta del precio y los papelitos. Se usa con `creaForo(lienzo)`, luego `pone(producto, imagen)`, `tamano(...)` y `pinta(estado, segundos)` en cada cuadro.
- `foro/`: las figuras y su luz ya calculada. El aparato no calcula luces, solo las muestra. Los `plano-*.webp` son para los aparatos sin 3D.
- `productos.js`: la lista de productos. Por ahora trae doce, de Chedraui, con su precio normal de diciembre de 2026.
- `taller/`: con qué se hizo. Solo se usa si cambia el foro o entra un producto nuevo; la página no lo carga.
  - `recorta.py` quita el fondo de una foto y afina la orilla. En `taller/productos/` va lo que se marcó a mano, como las partes de vidrio.
  - `foro.py` arma el foro en Blender y calcula su luz; `luz.py` y `mundo.py` la pasan a imágenes ligeras.
  - `pagina/foro3d.src.js` es el código del escenario antes de empaquetarse (three.js 0.188 y esbuild).

## El lobby y los atriles

- `datos.js`: lo que comparten la tele y los celulares: la conexión, las reglas del juego (`Q` lee el estado y `W` calcula el siguiente paso) y los tiempos de cada paso (`TMP`).
- `tele.js` maneja la partida, los botones y la transmisión. `escena.js` convierte el estado en cámara, telón, atriles, personas, letreros y sonido.
- `app.js`: el celular. `productos.js` se carga solo en el aparato que dirige.
- `monitos.src.js` (en `taller/pagina/`) dibuja a los participantes: 10 colores por 10 caras, según el avatar de 0 a 99. `foro/monitos.webp` trae los mismos cien para los celulares.
- Los pasos: lobby, `sube` (una persona a la vez al primer atril libre), `prod` (el producto y los precios), `ofre` (se enseñan los precios), `gana` o `pasados`, y `fin`.
- Si dos personas dicen lo mismo, gana quien lo mandó primero. Si todos se pasan, vuelven a escribir por debajo del precio más bajo que dijeron. Quien pasa al foro deja libre su atril.
- El organizador o el presentador puede escribir el precio de cualquiera, agregar a quien no trae celular, bajar a alguien de su atril y cambiar el producto.
- Una sola computadora puede ser la tele y dirigir: botón «Dirigir desde esta computadora».

## La base de datos

Cada partida vive en `juegos/CÓDIGO`, con un código de 4 letras mayúsculas (sin vocales, para que no formen palabras). Se lee solo con su código y a los 3 días sin uso ya nadie puede verla.

| Ruta | Qué guarda | Quién escribe |
| --- | --- | --- |
| `t` | Hora del último movimiento, siempre `{'.sv':'timestamp'}` | Cualquiera que entró |
| `tv` | Identificador de la pantalla que hizo la partida | La tele, al crearla |
| `org` | Identificador del organizador | El primero que toma el lugar; la tele puede liberarlo |
| `pres` | Identificador del presentador | El organizador |
| `cfg/s` | Ajustes, en texto JSON de hasta 4,000 letras | El organizador |
| `cfg/cer` | `true` si la entrada está cerrada | El organizador |
| `gente/ID` | `n` nombre (hasta 18 letras), `u` su identificador, `t` hora, `a` avatar de 0 a 99, `r: 'pres'` si pide presentar | Cada quien el suyo |
| `gente/_XXXXXXXX` | Alguien sin celular: `n` y `t` | Organizador o presentador |
| `juego` | `x` paso, `t` hora, `s` estado en texto JSON de hasta 20,000 letras | Organizador o presentador |
| `resp/ID` | Lo que contesta cada quien: `x` paso, `v` número o texto de hasta 200 letras, `t` hora | Cada quien el suyo; por alguien sin celular, el organizador o el presentador |
| `hist/CLAVE` | Resultados, en texto JSON de hasta 1,000 letras | Organizador o presentador |

- `juego/x` sube de uno en uno. Así, un toque repetido o dos personas a la vez nunca cumplen dos pasos.
- Para avanzar se manda un solo cambio con `juego/x`, `juego/t`, `juego/s` y `resp: null`.
- Una respuesta solo entra si su `x` es el del paso actual.
- El organizador puede escribir en toda su partida.
- Para presentar solo, la misma computadora puede quedar en `tv` y en `org`.
- El estado del juego es libre dentro de `juego/s`, así que casi ningún cambio al juego necesita tocar las reglas. Si cambian, hay que publicarlas en la consola de Firebase.

## Cuidados

- Los nombres de los invitados van solo en la base del juego, nunca en este repositorio.
- Nada de esto tiene costo; no se cambia el plan de Firebase ni se activa algo de paga.
- Con cada versión nueva conviene subir el número en `version.txt` y en los `?v=` de los archivos, para que la tele y los celulares se actualicen.
