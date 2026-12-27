# La Corona · Estado de v0.1

Fases 0 a 4 implementadas en el proyecto independiente. Three.js 0.180.0, Vite 7.3.1 y archivo de bloqueo. Se verificaron la instalación, la conversión, el servidor de desarrollo y la compilación con vista previa en Windows.

```powershell
npm.cmd ci --cache .npm-cache
npm.cmd run prepare:terrain
npm.cmd run build
npm.cmd run preview -- --port 4333
```

Para trabajar con recarga automática usa `npm.cmd run dev -- --port 4333` en lugar de la vista previa.

## Relieve y procedencia

El original de IGN / SCNE procede de la cobertura Elevacion4258_5 del WCS de IDEE. La descarga consta el 26/12/2026 y la fecha de captura sigue sin identificar. El JSON original conserva la petición y la licencia CC BY 4.0. El SHA-256 del TIFF coincide con el registrado antes y después de la preparación. El manifiesto `public/terrain/corona.json` incluye los dos hashes, la extensión y las estadísticas. [Catálogo](https://www.idee.es/csw-codsi-idee/srv/api/records/spaignwcs_mdt) · [Licencia](https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf)

La preparación lee las bandas de filas del TIFF sin comprimir, valida las etiquetas y toma el píxel central de cada bloque de 3 × 3. Conserva toda la extensión de −13,515 a −13,475° de longitud y de 29,160 a 29,205° de latitud. El archivo declara EPSG:4326 y PixelIsArea. Las columnas avanzan al este y las filas al sur. El muestreo conserva la orientación y los ceros válidos. No hay etiqueta NoData.

| Medida | TIFF | corona.bin |
| --- | ---: | ---: |
| Columnas × filas | 888 × 999 | 296 × 333 |
| Alturas en metros | 0–604 | 0–603 |
| Ceros | 79 087 | 8 799 |
| Máximo, índice desde cero | 657, 476 | 218, 158 |
| Bytes | 1 776 642 | 197 136 |

El máximo del derivado corresponde a la columna 655 y la fila 475 del original. El binario contiene enteros con signo de 16 bits en orden little-endian. La aproximación métrica local aplica los radios de curvatura de WGS 84 en la latitud media del recorte. Cada paso mide 13,144 m al este y 14,978 m al sur. La escena usa X hacia el este, Y en altura y Z hacia el sur, con origen en la columna 233, fila 151 y cota 500 m. Escala vertical 1:1.

## Composición e interacción

Se compararon el oblicuo cercano, el oblicuo con contexto y la vista de 77° sobre el horizonte. Se eligió el cercano y se ajustó la elevación de 43° a 48° para mostrar el interior del cráter. La cámara ortográfica mira desde el sureste, a 32° del sur hacia el este. El ancho de referencia es de 1790 m en horizontal y 1250 m en vertical. La iluminación lateral y la atenuación de los bordes concentran el contraste en la ladera.

La base triangulada oculta el grano situado detrás del terreno. La posición de los puntos y los segmentos vecinos se genera con semilla fija. El polvo se ancla fuera de los 470 m centrales y se eleva hasta 71 m sobre el grano. La interacción usa rayos sobre una malla auxiliar de 99 × 111. El shader aplica un temblor de hasta 5 m y una dispersión de referencia de 31 m a una fracción de los fragmentos, dentro de un radio de 300 m. La energía decae con una constante de 0,24 s y el impulso dura 1,15 s. La posición inicial se conserva en cada fotograma.

Los niveles de 15 000, 35 000 y 60 000 granos limitan la relación de píxeles a 1, 1,25 y 1,5. Los dos niveles inferiores usan una triangulación más ligera. Se inicia con 35 000 por debajo de 720 px y 60 000 en el resto. Si el coste de la interacción se mantiene alto, se reduce un nivel. En reposo se dibuja el polvo a un máximo de 8 veces por segundo.

Las vistas WebP se capturaron desde el lienzo con movimiento reducido y 60 000 granos, a 1800 × 1200 y 780 × 1688. Se almacenan junto a los datos. El comando de preparación regenera el binario y el manifiesto. Para actualizar las imágenes tras un cambio artístico hay que repetir las capturas del lienzo.

## Exploración del cráter · 27/12/2026

La vista inicial conserva la composición original. La cámara gira alrededor del origen local con una inclinación limitada a 28–76° sobre el horizonte. Su radio de 4200 m deja la cámara al menos 1971 m por encima de la cota de referencia de 500 m. El zoom ortográfico modifica el campo visible entre 0,8× y 1,6× en pasos de 0,2×. La flecha circular recupera la vista inicial por el recorrido angular más corto.

El arrastre se activa a partir de 6 píxeles CSS. La cámara sigue el gesto con amortiguación exponencial de 65 ms y termina de asentarse al soltar. Una nueva pulsación detiene ese movimiento en la vista actual. Durante el arrastre se anulan la energía del tremor y el impulso. El raycast usa la proyección y la matriz actualizadas de la cámara. En pausa y con movimiento reducido la cámara responde directamente, sin inercia. Los ajustes se encuentran en `src/profiles/la-corona.js` y la gestión de gestos en `src/orbit.js`.

Se verificó la compilación y la vista previa. En Edge con Playwright a 900 × 600, un arrastre cambió el azimut de 32° a −16° y la inclinación de 48° a 58° sin activar tremor ni impulso. Tras acercar a 1,2×, el centro del tremor se proyectó en el píxel 380, 290 y el impulso en 410, 340, coincidiendo con el puntero. La rueda desplazó la página 74 px. Se comprobaron los límites de inclinación y zoom, los botones, el restablecimiento y la navegación por teclado con movimiento reducido.

En emulación táctil a 390 × 844, el arrastre horizontal giró el relieve y el vertical desplazó la página 106 px sin girar la cámara. Un toque posterior activó el impulso. Se revisó la separación entre el título y los controles en varias anchuras. Falta probar los gestos en dispositivos físicos.

## Presentación sin controles visibles · 27/12/2026

El rótulo «Lanzarote La Corona» y las coordenadas se sitúan en los extremos inferiores en Space Grotesk Regular, a 12 px en escritorio y 11 px en móvil. La fuente se sirve localmente con Fontsource. Las coordenadas corresponden al centro del píxel 233, 151 del derivado en EPSG:4326, redondeadas a cuatro decimales. Identifican el centro de interés aproximado de la cámara.

Se retiraron la pausa, el panel, la ayuda visible y los botones de cámara. Se conservan los gestos y la navegación por teclado. La compilación y la vista previa se verificaron a 1036 × 711 y 390 × 844, con la fuente cargada y sin errores de consola. Se comprobó el giro, el zoom por teclado y el restablecimiento de la vista.

## Comprobaciones y límites de la primera entrega

- El servidor de desarrollo y la vista previa compilada cargaron sin errores de consola. La ruta simulada /galvis/ resolvió los recursos desde dist. Edge headless devolvió ERR_NETWORK_ACCESS_DENIED al acceder directamente a localhost, por lo que las pruebas de subcarpeta usaron la interceptación de peticiones de Playwright.
- Se revisaron las vistas de 1200 × 800 y 390 × 844. La pulsación táctil produjo una respuesta local y el gesto vertical desplazó la página 106 px. Se verificaron el impulso por teclado, la pausa, el restablecimiento, Escape, el cambio de tamaño y el cambio de preferencia de movimiento reducido.
- Se comprobó el arranque sin WebGL y la pérdida y recuperación del contexto. Se observaron cero dibujos fuera de pantalla y con la visibilidad de la pestaña simulada como oculta. Al volver a pantalla se reanudó el dibujo.
- En el navegador conectado, con 1036 × 655 píxeles CSS y un lienzo de 1276 × 818, se midieron unas 61 llamadas de animación por segundo durante 35 fotogramas de movimiento simulado. En una comparación de píxeles, 17 036 cambiaron más de 12 niveles en el canal rojo durante el gesto y 243 seguían cambiados tras 1,9 s, con el polvo en movimiento.
- Edge headless con SwiftShader a 1200 × 800 registró aproximadamente 9, 10 y 12 dibujos por segundo durante un impulso breve con 60 000, 35 000 y 15 000 granos, respectivamente. Son muestras de alrededor de un segundo. La fluidez en ese entorno quedó por debajo del objetivo.

Queda pendiente la revisión artística de HGR y la medición en teléfonos físicos. Antes de publicar se deberá confirmar la atribución completa del producto y su fecha de captura.

## Refactorización de perfiles

La rama `refactor/perfiles` parte de `62b4fc2`. El motor recibe el perfil seleccionado y la órbita recibe su configuración de cámara. La Corona conserva el paso 3 y el desplazamiento 1. Sobre 296 × 333 muestras se obtienen 99 × 111 vértices de impacto.

Con Node 24.13.0 se compararon los atributos e índices con el commit original. Coincidieron los 98 568 vértices del relieve, los 10 989 de impactos, los 60 000 granos, los 22 000 extremos de segmentos y las 1 989 partículas de polvo.

La compilación pasó. En Edge headless con SwiftShader y Playwright, se sirvió dist mediante interceptación bajo /g/. Las capturas del lienzo a 900 × 600 con movimiento reducido coincidieron para el perfil predeterminado, el explícito y uno desconocido. Una captura posterior quedó bloqueada. Se verificaron por matrices y valores WebGL el giro, el zoom, Inicio, el arrastre, el tremor, la pulsación y el retorno. Sin WebGL se cargaron las vistas horizontal y vertical a 900 × 600 y 390 × 844.

Quedan pendientes los movimientos automáticos y otros terrenos. Esta revisión no incluyó mediciones de rendimiento ni pruebas en dispositivos físicos.
