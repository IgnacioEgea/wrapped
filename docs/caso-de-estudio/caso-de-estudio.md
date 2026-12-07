# wrapped. — Tu año en 7 pantallas, sin entregar tus datos

**Caso de estudio · Ignacio Egea**
Diseño interactivo · Visualización de datos · Desarrollo front-end

[Ver la web](https://wrapped-three-rho.vercel.app) · [Código en GitHub](https://github.com/IgnacioEgea/wrapped)

![wrapped.: tu año en 7 pantallas](img/og.png)

| | |
|---|---|
| **Rol** | Concepto, diseño de producto y visual, desarrollo front-end |
| **Tipo** | Proyecto personal de portfolio (3 de 7) |
| **Plataformas** | Web responsive (móvil y escritorio) |
| **Stack** | Vite, JavaScript sin framework, html-to-image, fflate |
| **Idiomas** | Español e inglés |

---

## 1. El problema

Cada diciembre, millones de personas comparten su Spotify Wrapped. Funciona porque convierte datos fríos (horas, reproducciones) en algo personal, visual y fácil de compartir.

Pero tiene tres límites:

- **Llega una vez al año** y cuando la plataforma decide.
- **Solo existe para algunas plataformas.** Netflix no tiene nada parecido.
- **Lo cuenta la plataforma.** Tú no eliges el periodo ni qué se mide.

Mientras tanto, gracias al RGPD, cualquiera puede pedir su historial completo a Spotify o Netflix. El problema es que llega como un .zip con archivos JSON y CSV que casi nadie sabe leer.

> **¿Cómo podría alguien sin conocimientos técnicos convertir su propio historial en una historia visual para compartir, cuando quiera y sin confiar sus datos a nadie más?**

## 2. Objetivos

1. **Hacer comprensibles los datos en bruto.** Subir el archivo tal cual y obtener 7 pantallas claras, sin configurar nada.
2. **Que se quiera compartir.** Cada pantalla debe funcionar sola, fuera de la web, en un feed de LinkedIn o Instagram.
3. **Privacidad real, no prometida.** Ningún dato puede salir del dispositivo, y debe poder comprobarse.
4. **Publicar pronto.** Una v1 acotada y pulida antes que una v1 grande y a medias.

## 3. Alcance: decidir qué no hacer

Para la v1 tomé estas decisiones:

| Decisión | Por qué |
|---|---|
| **Spotify + Netflix**, y después **YouTube** | Música, series y vídeo cubren los hábitos más compartidos, y sus exportaciones son fiables. |
| **Sin Twitch, Steam ni consolas** | Los estudié: Steam solo da horas totales por juego, sin fechas; PlayStation y Twitch se piden por carta y tardan semanas o meses, con formatos sin documentar; Xbox y Nintendo no exportan historial. Sin fechas no hay racha ni «último año». |
| **7 pantallas fijas** | Es un arco narrativo completo (inicio, datos fuertes, curiosidad, cierre) sin cansar. |
| **Último año por defecto**, con selector de años y de todo el historial | El último año es lo que la gente espera de un *Wrapped*; el resto es para curiosos. |
| **Sin cuentas, sin amigos, sin backend** | Cada una de esas funciones obligaría a guardar datos personales en un servidor. |

## 4. Proceso

### 4.1 Entender los datos antes de diseñar

Antes de dibujar nada estudié qué entrega cada plataforma, porque eso marca qué historias se pueden contar:

- **Spotify, historial ampliado:** cada escucha, con la marca de tiempo, los milisegundos reproducidos, el artista, el álbum y si se saltó. Es muy rico, pero tarda días en llegar.
- **Spotify, datos de cuenta:** solo el último año y con menos detalle.
- **Netflix, ViewingActivity.csv:** hora de inicio, duración, perfil y título. Incluye tráileres y avances que hay que filtrar.
- **Netflix, historial rápido:** solo el título y la fecha. **No tiene hora ni duración.**
- **YouTube (Google Takeout):** cada vídeo abierto, con canal y hora exacta, pero **sin cuánto se vio**. Además, Takeout lo exporta por defecto en HTML.

Ese último caso fue clave. En lugar de rechazar el archivo, la web **estima** la duración (45 minutos por episodio y 105 por película), **lo dice en la propia tarjeta** y oculta la gráfica de horas, porque ese dato no existe.

Como aún no tenía mis exportaciones reales, construí un **generador de datos realistas** con semilla fija. Simula hábitos creíbles: picos de escucha por la mañana y por la noche, un artista que gana peso a lo largo del año, vacaciones sin escuchar y maratones de series en fin de semana. Ese generador alimenta también el **modo demo**, de modo que cualquiera puede probar la web sin tener sus datos.

### 4.2 La narrativa en 7 pantallas

Cada pantalla responde a una pregunta y tiene un único dato protagonista:

1. **Portada.** ¿De qué periodo hablamos? Incluye el aviso de privacidad.
2. **Horas totales.** ¿Cuánto? La cifra se traduce a equivalencias tangibles, como vuelos Madrid–Nueva York o maratones de *El Señor de los Anillos*.
3. **Top 5.** ¿Qué? Artistas o canciones, con una pestaña para cambiar. En Netflix, series y películas.
4. **Momento favorito.** ¿Cuándo? El día de la semana y la hora.
5. **Racha más larga.** ¿Con qué constancia? Se muestra un calendario con la racha resaltada.
6. **Dato curioso.** ¿Qué no sabías? Por ejemplo, la canción que repetiste 25 veces un mismo día.
7. **Resumen.** Todo en una sola imagen para compartir.

El **dato curioso** no es aleatorio. Calculo varios candidatos (repeticiones, maratones, ave nocturna, día récord, fidelidad a un artista, canciones saltadas…) y les doy una **puntuación de sorpresa**, de modo que el más llamativo aparece primero. El botón «Otro dato» permite recorrer el resto.

![Las pantallas de la historia](img/screens.png)

## 5. Decisiones de diseño

### Pensado para el feed

- **Formato 4:5 (1080×1350).** Es el formato vertical que más espacio ocupa en el feed de LinkedIn e Instagram. Elegí la proporción de la tarjeta a partir del formato de exportación, no al revés.
- **Lo que ves es lo que descargas.** Las tarjetas usan unidades de *container query* (`cqw`). Toda la composición escala de forma proporcional, desde un móvil de 320 px hasta la imagen de 1080 px, sin rehacer el diseño.
- **Cada imagen se explica sola.** El pie de cada tarjeta lleva la marca, la plataforma y el periodo, para que tenga sentido aunque circule sin contexto.

### Sistema visual

- **Un mundo de color por pantalla:** violeta, lima, coral, azul noche, amarillo, rosa y negro. Así, cada pantalla compartida es distinta y reconocible, y se mantiene un contraste alto para que se lea bien.
- **Tipografía:** *Bricolage Grotesque* para las cifras y los titulares, con carácter y muy compacta en tamaños grandes. *Inter* para los textos de apoyo.
- **Jerarquía radical:** un número gigante por pantalla y todo lo demás al servicio de ese número.
- **Movimiento con intención:** las cifras se cuentan hasta su valor, las barras crecen y la racha aparece día a día en el calendario. Se respeta `prefers-reduced-motion`.

![La historia en escritorio](img/story.jpg)

### Pensado para el móvil

En el móvil se toca el lado de la tarjeta o se desliza para avanzar, como en las historias de Instagram. El botón de descarga abre directamente el menú nativo de compartir.

![Versión móvil](img/mobile.jpg)

### El paso que nadie diseña: conseguir los datos

El mayor punto de abandono no está en la web, sino antes: pedir los datos. Por eso diseñé una **guía paso a paso** para cada plataforma. Incluye los enlaces directos, cuánto tarda en llegar cada exportación y qué archivo hay que subir. También hay una alternativa rápida para quien tiene prisa.

![Guía para pedir los datos](img/guia.jpg)

## 6. Privacidad por diseño, y comprobable

Decir «no guardamos tus datos» es fácil. Quería que se pudiera **verificar**:

1. **No hay servidor.** Es una web estática. Los archivos, incluido el .zip, se abren y se procesan dentro del navegador.
2. **El navegador lo impide.** Una política de seguridad (`Content-Security-Policy`) solo permite conexiones a la propia web y al contador de visitas. Aunque hubiera un error en el código, el navegador no dejaría salir los datos a ningún otro sitio.
3. **Casi nada de terceros.** Las fuentes van alojadas en la propia web y no hay cookies. Lo único externo es un contador anónimo (Umami, sin cookies) para saber qué pantallas y funciones se usan; nunca recibe el contenido de los archivos y respeta la opción «no rastrear» del navegador.
4. **La prueba del modo avión.** Abres la web, desconectas internet y sigue funcionando.

La privacidad tampoco se esconde en un pie de página. Está en la portada, en el área de subida y en la primera pantalla de cada historia.

![Bloque de privacidad en la portada](img/privacidad.jpg)

## 7. Retos técnicos

- **Detectar el formato automáticamente.** Se puede soltar un .zip, varios JSON o un CSV, y la web identifica la plataforma y la variante por su estructura, no por el nombre del archivo. Además elimina duplicados si se sube dos veces lo mismo.
- **Las fechas de Netflix.** El historial rápido usa el formato de fecha del país de la cuenta (`31/12/24` o `12/31/24`). El orden día/mes se deduce analizando el archivo entero.
- **Series frente a películas.** Netflix solo da un título del tipo «Serie: Temporada 1: Episodio 3». Una heurística, que funciona en varios idiomas, separa serie y episodio sin confundir películas con dos puntos en el título, como *Glass Onion: Un misterio de Knives Out*.
- **YouTube sin duraciones.** La cifra protagonista pasa a ser «vídeos vistos» y las horas se muestran como estimación. Se filtran anuncios, búsquedas y vídeos eliminados, y se limpia el «Has visto…» del título en varios idiomas. Si alguien sube el historial en HTML, la web lo detecta y explica cómo pedirlo en JSON.
- **Contar como cuenta Spotify.** Las escuchas de menos de 30 segundos no suman al top de canciones.
- **Exportación fiel.** Cada tarjeta se renderiza aparte a 1080×1350, sin animaciones, con los colores incrustados para que la imagen sea idéntica a la pantalla.
- **Ligera.** Unos 33 kB de JavaScript comprimido, sin framework.

## 8. Resultado

- Una web publicada que convierte cinco formatos de exportación distintos, de tres plataformas, en una historia de 7 pantallas.
- Imágenes listas para LinkedIn, que se descargan una a una o todas en un .zip.
- Español e inglés, modo demo y archivos de ejemplo para probarla sin datos propios.
- Privacidad que no depende de confiar en mí: la impone el navegador.

![Portada de la web](img/home.jpg)

## 9. Qué aprendí y qué viene después

**Aprendizajes**
- **Diseñar desde los datos reales**, no desde el ideal. Las limitaciones del formato de Netflix acabaron mejorando el producto, porque obligaron a ser honesto con las estimaciones.
- **El formato de salida es parte del diseño.** Fijar el 4:5 desde el principio simplificó todas las decisiones de composición.
- **La privacidad también es una experiencia.** Contarla y hacerla comprobable genera más confianza que cualquier política de privacidad.

**Próximos pasos (v2)**
- Comparar periodos («este año frente al anterior»).
- Más tipos de datos curiosos y equivalencias.

---

*Proyecto personal. No está afiliado a Spotify ni a Netflix. Las capturas usan datos de demostración generados por la propia web.*
