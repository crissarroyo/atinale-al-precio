# Atínale al precio

Juego de adivinar precios para jugar en grupo y en persona: una pantalla para la tele y los celulares como control. Lleva las etapas de un programa de concursos, con foro y logo propios.

- Celulares: https://crissarroyo.github.io/atinale-al-precio/
- Tele o computadora: https://crissarroyo.github.io/atinale-al-precio/tele.html
- Lo que se sube a `main` se publica solo en GitHub Pages.

## Cómo se juega

1. **Lobby.** En la tele primero sale quién va a dirigir y, en cuanto alguien toma el control, el QR para que entren los demás. Cada quien escribe su nombre, escoge personaje y espera ahí.
2. **Atriles.** Puede entrar mucha gente al lobby, y de ahí suben de una en una, por sorteo o escogidas, hasta completar 4. Si son menos de 4 personas, juegan las que haya. Aparece un producto y cada una anota en su celular cuánto cree que cuesta. Pasa al foro quien se acerque más sin pasarse. Si las cuatro se pasan, vuelven a anotar.
3. **Juego de precios.** Quien ganó juega en el foro uno de los siete juegos, al azar. El del auto sale seguro en las primeras tres rondas. Cuando termina, otra persona del lobby toma su atril; si no queda nadie esperando, sigue la misma. Así los atriles siempre están llenos.
4. **Ruleta.** Después de tres rondas, los tres que pasaron al foro giran una o dos veces para acercarse a 100 sin pasarse. Cada quien acomoda la rueda en su celular y la lanza con el dedo: mientras más fuerte, más vueltas da. Gana uno.
5. Se repiten otras tres rondas y otra ruleta.
6. **Gran Paquete.** Los dos ganadores de la ruleta le ponen precio a un paquete de tres premios cada quien. Gana quien se acerque más sin pasarse. Con $1,000 de error o menos se lleva también el paquete del otro.

**Bonos por atinarle al peso** (`BONO` en `datos.js`): $10,000 en el atril, $100,000 por sumar 100 exactos en la ruleta y $100,000 en el Gran Paquete. Se suman a lo ganado y salen aparte en la lista. Los centavos no cuentan.

Los siete juegos: La Montaña Siniestra, Plinko, El Tiempo Es Oro, Contra Reloj, En la Zona Ganadora, Con Melón o con Sandía y El Hoyo Ganador.

**Dos maneras de entrar.** Quien juega entra con el código de 4 letras. Quien dirige organiza y también presenta: ve los precios, lee la chuleta y lleva la partida con un solo botón grande. Para dirigir hace falta la **clave** de 4 números que enseña la tele; cambia cada vez que se usa o que alguien falla cuatro veces. También se puede dirigir desde la misma computadora de la tele. Quien dirige puede pasarle el control a alguien más y recuperarlo.

**Sin celular.** Quien dirige agrega a la persona con su nombre y contesta por ella. Si alguien con celular no puede contestar, también toca su pantalla en chiquito y contesta.

**Contra el programa de la tele.** El orden es el mismo: cuatro en los atriles, gana quien se acerca más sin pasarse, tres juegos por ruleta, dos ruletas y dos finalistas en el Gran Paquete. La opción corta son tres juegos, una ruleta y el final.

## Productos

Van como foto real sin fondo sobre un foro 3D. El foro, los atriles, el telón y la ruleta se hacen una sola vez; ningún producto necesita render.

- Son 171: 58 de menos de $260 para los juegos de súper, 48 de casa y regalos hasta $4,000, y los demás premios grandes, autos y viajes. Dan para unas cinco partidas largas casi sin repetir artículos. Cada partida usa 6 en los atriles, unos 15 en los juegos y 6 en el Gran Paquete.
- Cada uno lleva foto, nombre, presentación, precio, tienda y mes. El precio es el normal, no el de oferta. Al revelarlo salen también la tienda y el mes.
- Cada uno lleva su tamaño aproximado, para que un refrigerador no salga igual de grande que una botella.
- Los viajes no se recortan: van en la pantalla grande del foro. Son fotos reales de Unsplash, de uso libre, con el nombre del lugar; autores en `taller/viajes/fotos.txt` y se arman con `taller/viajes/postal.py`. Las que pasan mientras habla el presentador (`foro/viajes/`) son de Wikimedia Commons; sus autores van en `creditos.html`, y hay que agregar ahí cualquier foto nueva. El precio publicado es por persona; en el juego van dos.
- Los autos son diez modelos reales en foto, con 26 combinaciones de color, versión y precio de lista. Cada uno gira con la vuelta completa de fotos que publica la marca. La foto es la de la versión más equipada: entre versiones no cambian rines ni molduras. En March, Corolla y Tacoma, los colores que no publica la marca se hicieron cambiando solo la pintura.
- Las fotos de los autos son de Nissan, Toyota y Chevrolet (de sus páginas para armar el auto) y las de los artículos son de la tienda. Este juego es para la familia, sin ganar dinero; para otra cosa habría que pedir permiso.
- Las fotos de tienda ya vienen con fondo liso. Se toman en grande y se recortan reconociendo el objeto, no por color; las que el programa no entiende se corrigen a mano.
- La tele y quien presenta cargan los precios. El celular de los participantes no, para que nadie los vea antes.
- Cada cierto tiempo se revisan los precios en la misma tienda. Las fotos se quedan y los cambios se aprueban antes de publicarse.

## Lo que ya está listo

- `config.js`: conexión a Firebase, en `window.PRECIO`.
- `database.rules.json`: reglas de la base, ya publicadas en el proyecto `atinale-al-precio`. Realtime Database en Estados Unidos, plan gratuito.
- Entrada anónima encendida: nadie necesita cuenta.
- `qr.js`: dibuja códigos QR.
- `sonido.js` y `sonidos/`: efectos, fanfarrias, seis pistas de música y el grito de «¡un auto!». La música es original; se compone y se graba con `taller/sonido/musica.py`. El grito es una toma hecha con ElevenLabs que eligió Criss; va a su velocidad original y sin efectos (acelerarla o comprimirla la hacía sonar robótica), y sale directo a la bocina. Antes suena un redoble y después la fanfarria (`taller/sonido/redoble.py`, `musica.py`), más bajos que la voz. El mismo locutor da la bienvenida cuando se enciende la tele y dice el nombre de cada juego, la ruleta, el Gran Paquete, «¡un viaje!» y «¡precio exacto!»; los efectos de objetos (caja registradora, ficha, rueda, bolita, chicharra, fruta y caída) suenan una vez en su momento. Salen de ElevenLabs y se preparan con `taller/sonido/anuncios.py`.
- `fuentes/`: Montserrat 700 y 900.
- El juego completo: lobby, atriles, los siete juegos del foro, las dos ruletas y el Gran Paquete.
- `tele.html`: la pantalla de la tele. Hace la partida, enseña el QR y dibuja el foro, los atriles y a los participantes. `pantalla.html` es la misma para un Chromecast.
- `index.html`: los celulares. Se entra a jugar o a dirigir.
- `bot.html?n=4#CÓDIGO`: mete de 1 a 4 bots al lobby de una partida, para probar sin gente o para completar los atriles. Contestan solos en todos los juegos mientras esa página siga abierta. `bots.js` es lo que piensan: parten del precio de la tienda y le ponen un error al azar.
- `premios.html`: la presentación de cada auto y cada viaje, para verlas sin jugar. No usa la base.
- `sonidos.html`: los anuncios y los efectos, para oírlos uno por uno. No usa la base.

## El foro

- `foro3d.js`: el escenario, el telón, el producto, la etiqueta del precio y los papelitos. Se usa con `creaForo(lienzo)`, luego `pone(producto, imagen)`, `tamano(...)` y `pinta(estado, segundos)` en cada cuadro.
- `foro/`: las figuras y su luz ya calculada. El aparato no calcula luces, solo las muestra. Los `tele-*.webp` son para los aparatos sin 3D.
- `productos.js`: la lista de productos. Son 171: 138 artículos con su precio normal de diciembre de 2026 (88 de Chedraui, 44 de El Palacio de Hierro y 6 de farmacias y Del Sol), 26 autos (diez modelos en varias pinturas y versiones) y siete viajes. `liga` dice de dónde salió cada precio; en los de El Palacio de Hierro, `cod` es la clave del producto con la que se encuentra en su buscador.
- `fichas.js`: los detalles de cada producto (marca, modelo, tamaño, contenido, motor…), leídos en la página de la tienda o de la marca y en su empaque. Va aparte de `productos.js` y **nunca lleva precios**, porque también la cargan los celulares de los participantes. `Ficha.corta` escoge los datos que salen en la tele y en las tarjetas; `Ficha.habla`, lo que lee quien dirige. Un producto nuevo necesita aquí su renglón.
- `foro/autos/`: la vuelta de cada auto. Por pintura, tres hojas de doce vistas (`modelo-color-0..2.webp`); por modelo, una hoja con el movimiento entre vista y vista (`modelo.webp`), que la tarjeta de video usa para que el giro no brinque; `autos.json` trae las medidas. Cada auto pesa unos 2 MB y se baja solo cuando va a salir. En un aparato sin 3D sale su foto.
- `taller/`: con qué se hizo. Solo se usa si cambia el foro o entra un producto nuevo; la página no lo carga.
  - `recorta.py` quitaba el fondo (método anterior) de una foto y afina la orilla. En `taller/productos/` va lo que se marcó a mano, como las partes de vidrio.
  - `ensayo.html` junta en una página la tele, quien dirige, una persona que juega y los bots, para ensayar una partida completa con la base real.
  - `recorte/` es el recorte actual de las fotos: `seg.py` reconoce el objeto, `arregla.py` guarda las correcciones a mano, `final.py` afina la orilla, `hoja.py` las enseña en fondo oscuro, rojo y claro, y `exporta.py` las deja listas con su apoyo en el pedestal. Los 50 artículos nuevos tienen lo suyo en `recorte/nuevos/`: `tabla.py` es la lista con precios, `arregla2.py` y `post.py` las correcciones a mano y `mete.py` los pone en `productos.js`.
  - `fotos.py` agranda y enfoca las fotos ya recortadas, y empareja su luz.
  - `logo.py` dibuja el logo: el signo de pesos con volumen, el letrero (`foro/logo.webp`), el ícono y las monedas que giran.
  - `foro.py` arma el foro en Blender y calcula su luz; `luz.py` y `mundo.py` la pasan a imágenes ligeras.
  - `juegos.py` dibuja en Blender los escenarios de los juegos, la ruleta y el Gran Paquete (`foro/sala-*.webp`) y anota dónde va cada foquito (`foro/sala-*.json`); la página los prende y los hace correr.
  - `autos/` arma las vueltas: `fuentes.json` dice de dónde sale cada foto, `pliego.html` y `pintura.html` las ponen en hojas para capturarlas, `arma_vistas.py` las separa, `march.py` recorta el March, `hace.py` centra y calcula el movimiento (con RIFE 4.6), `pinta.py` cambia la pintura y `empaca.py` deja todo en `foro/autos/`.
  - `pagina/autos.src.js` es la presentación de autos y viajes en el foro.
  - `pagina/salas.html` enseña cada momento de esos escenarios con personas inventadas, para revisarlos sin jugar una partida.
  - `pagina/celular.html` abre la página real del celular con una base de mentira, en el momento que se le pida, y `pagina/celulares.html` pone varios lado a lado.
  - `pagina/foro3d.src.js` es el código del escenario antes de empaquetarse (three.js 0.188 y esbuild).

## El lobby y los atriles

- `datos.js`: lo que comparten la tele y los celulares: la conexión, las reglas del juego (`Q` lee el estado y `W` calcula el siguiente paso) y los tiempos de cada paso (`TMP`).
- `tele.js` maneja la partida, los botones y la transmisión. `escena.js` convierte el estado en cámara, telón, atriles, personas, letreros y sonido.
- `app.js`: el celular. `productos.js` se carga solo en el aparato que dirige. `guion.js` es la chuleta: qué decir en voz alta en cada momento y la tarjeta con el precio que solo ve quien dirige.
- `fiesta.js`: papelitos y monedas. Nivel 1 para un premio chico, 2 para uno grande y 3 para el mayor.
- `monitos.src.js` (en `taller/pagina/`) dibuja a los participantes: 10 personajes por 10 colores de playera, según el avatar de 0 a 99. `foro/monitos.webp` trae los mismos cien para los celulares.
- Los pasos: lobby, `sube` (una persona a la vez al primer atril libre), `prod` (el producto y los precios), `ofre` (se enseñan los precios), `gana` o `pasados`, `j` (el juego del foro), `rul` (la ruleta), `paq` (el Gran Paquete) y `fin`.
- Una de cada doce veces que alguien baja a su atril se tropieza en la escalera (`tz`) y sigue su camino.
- Si dos personas dicen lo mismo, gana quien lo mandó primero. Si todos se pasan, vuelven a escribir por debajo del precio más bajo que dijeron. Quien pasa al foro deja libre su atril, y `Q.faltan` dice quién puede ocuparlo.
- Quien dirige puede escribir el precio de cualquiera, agregar a quien no trae celular, bajar a alguien de su atril y cambiar el producto.
- La clave: la tele hace la partida y se queda como organizador. Quien quiere dirigir escribe `#1234` como nombre en su lugar de `gente`; la tele lo compara con su clave, borra ese renglón y, si coincide, le pasa `org`. Nadie más puede tomarlo, porque las reglas solo dejan cambiar `org` a quien ya lo tiene. `cfg/s` lleva `aqui: 1` cuando se dirige desde la computadora de la tele.

## Los juegos, la ruleta y el Gran Paquete

- `juegos.js`: las reglas. `G.arma` escoge los artículos de cada juego, `G.boton` dice qué botón le toca a quien dirige, `G.sigue` lo cumple y `G.auto` avanza solo cuando contesta quien juega o se acaba el tiempo. Todo lo que cambia en un juego vive en `m`, dentro de `juego/s`.
- `mesa.js`: lo que se ve en los celulares durante los juegos. `salas.js` y `salas.css`: lo que se ve en la tele. Cada escenario es una imagen de 1920 x 1080 y encima se mueven fotos, precios, monitos, la ficha y la rueda, así que se ven igual en un aparato sin 3D.
- **Uno por uno.** En Plinko, El Tiempo Es Oro, Contra Reloj y El Hoyo Ganador, y en los dos paquetes del final, los premios se presentan de uno en uno antes de jugar: es el momento `sale`, con `m.vi` como el que toca (`G.sale`). Quien dirige toca el botón para pasar al siguiente.
- **Tocar un producto** abre su ficha completa, en cualquier juego: todo lo que se puede tocar lleva `data-fi`. En el celular es una hoja (`HO.ficha` en `app.js`) que se cierra sola cuando a esa persona le toca contestar; en la tele se toca con el mouse (`detalle` en `escena.js`).
- El aparato que dirige revisa las respuestas, porque es el único que conoce los precios. Si se cierra a media partida, el juego espera a que regrese.
- Qué artículo sale depende de su precio: menos de $260 cuenta como súper, de $260 a $4,000 es cosa de la casa y de $2,700 para arriba puede ser premio grande. Un auto sale siempre en El Hoyo Ganador, uno en cada paquete y de vez en cuando en los otros juegos con premio grande. Primero salen los que no han salido y luego los que salieron hace más tiempo.
- **La Montaña Siniestra.** Tres artículos del súper. Un peso de diferencia es un paso; aguanta 25.
- **Plinko.** Una ficha de regalo y hasta cuatro más por atinarle a cuatro precios. Las casillas dan 100, 500, 1,000, 0 y 10,000 al centro.
- **El Tiempo Es Oro.** Dos premios y 60 segundos.
- **El Hoyo Ganador.** Se ordenan cinco artículos del súper, del más barato al más caro. Los aciertos seguidos acercan la bolita, y hay dos tiros para meterla y ganar el auto. `LINEA` y `TINO` dicen desde dónde se tira y qué tan derecho hay que pegarle.
- **Contra Reloj.** Cuatro precios revueltos y 45 segundos. Al final se lleva los que quedaron bien.
- **En la Zona Ganadora.** Una sola oportunidad; la ventana tarda 24 segundos en subir. El celular manda la altura según el reloj de la base, para que la señal lenta no perjudique a nadie.
- **Con Melón o con Sandía.** Un premio y dos precios.
- **Ruleta.** Cada tres juegos. Gira primero quien lleva menos ganado. Si empatan, un giro más cada quien. Sumar 100 exactos da $100,000. La respuesta es `p12.3` mientras se acomoda y `g12.3,25` al soltarla (desde dónde y con qué fuerza); `G.giro` dice cómo se ve la rueda en cada instante y `rueda.js` la dibuja y la mueve con el dedo.
- **Gran Paquete.** Lo que trae cambia de una partida a otra y no se repite la última combinación: auto con dos artículos, viaje con dos artículos, auto y viaje, dos viajes o tres artículos. Los dos paquetes traen siempre lo mismo. Escoge primero quien lleva más ganado. Si la misma persona gana las dos ruletas, entra también quien más lleve. Con un solo finalista, gana si no se pasa y queda a menos de 20%.
- Quien dirige ve en chiquito la pantalla de quien está jugando (`celu` en `mesa.js`) y las de los cuatro atriles.
- La partida completa son seis juegos y la corta son tres con una sola ruleta. Atinarle exacto al precio en el atril da $1,000 más.

## La base de datos

Cada partida vive en `juegos/CÓDIGO`, con un código de 4 letras mayúsculas (sin vocales, para que no formen palabras). Se lee solo con su código y a los 3 días sin uso ya nadie puede verla.

| Ruta | Qué guarda | Quién escribe |
| --- | --- | --- |
| `t` | Hora del último movimiento, siempre `{'.sv':'timestamp'}` | Cualquiera que entró |
| `tv` | Identificador de la pantalla que hizo la partida | La tele, al crearla |
| `org` | Identificador del organizador | La tele, al crearla, y luego quien dio la clave |
| `pres` | Identificador del presentador | El organizador |
| `cfg/s` | Ajustes, en texto JSON de hasta 4,000 letras | El organizador |
| `cfg/cer` | `true` si la entrada está cerrada | El organizador |
| `gente/ID` | `n` nombre (hasta 18 letras), `u` su identificador, `t` hora, `a` avatar de 0 a 99 | Cada quien el suyo |
| `gente/_XXXXXXXX` | Alguien sin celular: `n` y `t` | Organizador o presentador |
| `juego` | `x` paso, `t` hora, `s` estado en texto JSON de hasta 20,000 letras | Organizador o presentador |
| `resp/ID` | Lo que contesta cada quien: `x` paso, `v` número o texto de hasta 200 letras, `t` hora | Cada quien el suyo; por alguien sin celular, el organizador o el presentador |
| `hist/CLAVE` | Resultados, en texto JSON de hasta 1,000 letras | Organizador o presentador |

- `juego/x` sube de uno en uno. Así, un toque repetido o dos personas a la vez nunca cumplen dos pasos.
- Para avanzar se manda un solo cambio con `juego/x`, `juego/t`, `juego/s` y `resp: null`.
- Una respuesta solo entra si su `x` es el del paso actual.
- El organizador puede escribir en toda su partida.
- El estado del juego es libre dentro de `juego/s`, así que casi ningún cambio al juego necesita tocar las reglas. Si cambian, hay que publicarlas en la consola de Firebase.

## Cuidados

- Los nombres de los invitados van solo en la base del juego, nunca en este repositorio.
- Nada de esto tiene costo; no se cambia el plan de Firebase ni se activa algo de paga.
- Con cada versión nueva conviene subir el número en `version.txt` y en los `?v=` de los archivos, para que la tele y los celulares se actualicen.
- `voces.js` y `sonidos/gp/`: lo que cuenta el presentador de cada premio del Gran Paquete. Trae el audio, en qué segundo empieza cada frase y qué foto y qué dato salen con ella; `Voz.de` da los tiempos de cada presentación. Nunca lleva precios: los celulares también lo cargan. En el Gran Paquete solo salen los premios que están aquí. Para agregar uno: grabar con la misma voz, subirle el volumen sin comprimirla, poner el archivo en `sonidos/gp/` y su renglón en `voces.js`.
- Entre ronda y ronda hay un paso propio, `regresa` (en `datos.js`): todos vuelven a los atriles, quien jugó se va al público, se llama a la persona nueva y hasta entonces sale el producto. La persona baja corriendo por la escalera (`gradas` en `salas.js`, hojas de correr en `foro/corre/`, hechas con `taller/pagina/hoja-corre.mjs`) y llega corriendo a su atril en el foro 3D (`escena.js`).
