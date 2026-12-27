# Lanzarote, materia digital · Galvis Editorial

Prototipo v0.1 de La Corona. El relieve del IGN se representa con granos, fragmentos de retícula y polvo mineral. La cámara orbita alrededor del cráter y conserva el encuadre original como vista inicial. El movimiento del puntero perturba la materia y una pulsación envía un impulso por la ladera.

## Ejecución local

Desde la raíz del proyecto en PowerShell, con Node.js 24.13.0 y npm 11.19.1 probados en Windows.

```powershell
npm.cmd ci --cache .npm-cache
npm.cmd run dev -- --port 4333
```

Abre [http://localhost:4333/](http://localhost:4333/). Detén el servidor con Ctrl+C antes de reinstalar las dependencias. El derivado y las vistas estáticas están incluidos. Para regenerar las alturas, compilar y revisar el resultado, ejecuta lo siguiente.

```powershell
npm.cmd run prepare:terrain
npm.cmd run build
npm.cmd run preview -- --port 4333
```

El directorio `dist/` contiene la pieza completa. Sírvelo por HTTP desde la raíz o una subcarpeta con la barra final. Vite usa rutas relativas. El navegador carga los datos locales mediante fetch.

## Perfiles

La Corona se abre por defecto. Puedes elegirla con `?perfil=la-corona`. Si el identificador es desconocido, se usa La Corona. El selector funciona al cargar la página y conserva la interfaz sin controles visibles.

Para incorporar otro perfil, registra su identificador y objeto en `src/profiles/index.js`. Usa como referencia `src/profiles/la-corona.js`. El perfil contiene los ajustes artísticos, los textos, los nombres del manifiesto, el binario y las vistas WebP en `public/terrain/`. El motor espera alturas Int16 little-endian en metros, con columnas hacia el este y filas hacia el sur.

La malla de impactos toma muestras desde el índice `offset` en ambos ejes, cada `stride` celdas. Usa un desplazamiento entero no negativo y un paso entero positivo que deje al menos dos muestras por eje. El motor calcula las dimensiones a partir del manifiesto.

## Revisión

- Mueve el cursor sobre la ladera clara a la izquierda del cráter y detente. Observa el temblor, los fragmentos que se separan y el retorno.
- Arrastra para girar e inclinar la vista. Durante el arrastre se suspende el tremor. Haz clic o toca sin arrastrar para lanzar un impulso en ese punto.
- La rueda desplaza la página. Las coordenadas de la esquina inferior derecha indican el centro de la órbita.
- Con Tab, enfoca el relieve. Las flechas giran e inclinan la vista, + y − ajustan el zoom e Inicio restablece el encuadre. Intro o Espacio lanzan un impulso central cuando la animación está activa.
- En móvil, arrastra horizontalmente para girar o en diagonal para inclinar. Desliza verticalmente para llegar a los créditos.
- Con movimiento reducido puedes explorar con respuesta directa, sin inercia ni animación mineral.
- Si WebGL 2 falla, se muestra una imagen del mismo terreno.

## Material y documentación

El GeoTIFF y la petición original están en `assets/terrain/`. El script de preparación comprueba el SHA-256 antes de leer el archivo. Los datos derivados y los créditos se encuentran en `public/terrain/`. El ajuste artístico está en `src/profiles/la-corona.js`.

- [Dirección artística](docs/01_DIRECCION_ARTISTICA.md)
- [Especificación técnica](docs/02_ESPECIFICACION_TECNICA.md)
- [Datos y referencias](docs/03_DATOS_Y_REFERENCIAS.md)
- [Plan de trabajo](docs/04_PLAN_DE_TRABAJO.md)
- [Estado, decisiones y pruebas de v0.1](docs/ESTADO.md)
