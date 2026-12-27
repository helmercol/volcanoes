# Especificación técnica · Prototipo v0.1

## Entrega

Página web independiente con Three.js, HTML, CSS y JavaScript modular. Vite permite desarrollo y compilación local. El resultado compilado debe poder servirse como archivos estáticos. Preparar instrucciones compatibles con Windows y Node/npm, verificando los requisitos reales de las versiones instaladas.

El código aún no existe en este paquete. Los nombres de módulos y valores de este documento son una guía de implementación, no una API ya disponible.

## Separación de responsabilidades

| Parte | Responsabilidad |
| --- | --- |
| Entrada HTML | Contenedor, firma, ayuda, créditos y alternativa estática |
| Configuración | Paleta, cámara, densidad, interacción y niveles de calidad |
| Preparación offline | Leer el GeoTIFF y generar un recurso numérico ligero con metadatos |
| Terreno | Posiciones base, orientaciones y geometría auxiliar para interacción |
| Render | Puntos, segmentos de retícula y fragmentos periféricos |
| Interacción | Coordenadas del puntero, velocidad, impulsos y retorno |
| Ciclo de vida | Resize, pausa, movimiento reducido y liberación de recursos |

Una estructura pequeña y clara es suficiente. Evitar frameworks de interfaz y motores de física para esta versión.

## Del GeoTIFF a la escena

1. Leer tamaño, tipo numérico, georreferenciación y orientación del archivo incluido.
2. Tratarlo como alturas numéricas, sin convertirlo a una fotografía en 8 bits.
3. Generar un recurso para el navegador, por ejemplo una matriz Float32 binaria con un manifiesto JSON. Una herramienta de Node o Python puede hacer la conversión offline; el visitante no necesita ejecutarla.
4. Mantener el recurso GeoTIFF original y registrar operaciones y checksums.
5. Muestrear conservando la extensión real y sus proporciones. La latitud y la longitud no tienen la misma escala física.
6. Usar coordenadas locales en metros o unidades proporcionales, centradas cerca del terreno para mantener precisión.
7. Empezar con altura a escala y ajustar el encuadre. Si se exagera la escala vertical por motivos artísticos, registrar el factor y ofrecer restablecerlo a 1.

La capa elegida se llama `Elevacion4258_5`, pero el GeoTIFF recibido identifica EPSG:4326. Usar la georreferenciación real del archivo; no deducir el CRS del nombre de la capa. Para este recorte pequeño puede emplearse una aproximación métrica local documentada o una reproyección adecuada. No dibujar los grados como si fueran metros.

La conversión debe preservar la orientación norte/sur y evitar reflejar el cráter. La elevación cero del recorte no debe descartarse automáticamente: no hay un valor NoData explícito detectado en el archivo.

## Geometría y capas

- Mantener una posición base inmutable por punto y calcular desplazamientos relativos a ella.
- Base densa de puntos para el volumen principal, con tamaño aparente contenido y variación estable.
- Retícula mediante segmentos de vecinos locales. No unir todos los puntos entre sí ni crear conexiones a grandes distancias.
- Fragmentos periféricos derivados de zonas de transición o anclajes próximos al relieve. La nube debe seguir su forma y no llenar uniformemente la pantalla.
- Máscara de densidad o visibilidad suave en los límites del recorte para evitar un rectángulo evidente.
- Una geometría auxiliar simplificada puede servir para localizar la interacción sobre la superficie.

## Tremor y dispersión

La energía depende de la velocidad suavizada del puntero, con límite máximo. Calcularla por tiempo, no por número de eventos del ratón, para que el efecto no cambie según el dispositivo.

Localizar la interacción mediante raycasting sobre la superficie auxiliar o un método equivalente que respete la profundidad. Evitar arrastrar directamente las coordenadas del puntero sobre un plano que no coincida con el terreno.

El desplazamiento puede combinar ruido suave, ondas locales y una componente tangencial. Usar frecuencias y amplitudes contenidas, con una envolvente espacial suave y un decaimiento temporal. La distribución irregular debe tener una semilla fija para que el terreno no regenere su grano cada frame.

La dispersión se calcula respecto a la posición base. Tras el impulso, la fuerza disminuye y los puntos regresan; no acumular desplazamientos que deformen permanentemente el modelo. Mantener el centro legible incluso en la máxima intensidad.

No hace falta simular cada fragmento como un cuerpo físico independiente. Una formulación determinista en shader puede producir el comportamiento con menos coste y facilitar el retorno.

## Parámetros de laboratorio propuestos

Los rangos sirven para empezar a ajustar. Medir su efecto visual y modificarlos con criterio; no son requisitos de precisión geográfica ni valores ya probados.

| Parámetro | Punto de partida | Observación |
| --- | --- | --- |
| Escala vertical | 1 | Proporción real inicial |
| Ángulo oblicuo | 35–55 grados sobre el horizonte | Buscar lectura del cráter |
| Tremor máximo principal | 0,1–0,4 % del ancho visible del terreno | Comparar en la misma escala; mantenerlo sutil |
| Dispersión periférica | 0,5–2 % del ancho visible | Solo una parte pequeña de los elementos |
| Alcance local | 8–18 % del ancho visible | Envolvente sin bordes duros |
| Asentamiento | Aproximadamente 0,6–1,5 s | Evitar oscilaciones persistentes |
| Fragmentos periféricos | 2–5 % del número de puntos principales | Subordinados al relieve |
| Cámara ortográfica | Órbita alrededor del cráter | Inclinación de 28° a 76° y zoom de 0,8× a 1,6× |

Los parámetros de intensidad, dispersión y densidad se ajustan en el código. La vista pública prescinde del panel y de los botones.

## Escritorio, móvil y accesibilidad

- Escritorio. El arrastre de 6 píxeles CSS o más activa la órbita y suspende el tremor. La pulsación sin arrastre genera un impulso. La rueda conserva el desplazamiento de la página.
- Móvil. Se admite el arrastre horizontal y diagonal con predominio horizontal. El navegador gestiona el desplazamiento vertical y el gesto de pinza mediante `touch-action: pan-y pinch-zoom`.
- No depender de inclinación del teléfono ni solicitar sensores.
- Teclado. El lienzo admite foco, flechas, +, −, Inicio, Intro y Espacio.
- `prefers-reduced-motion`. Desactivar vibración, deriva, ondas e inercia. Los cambios de encuadre se aplican directamente. Atender cambios de preferencia en ejecución.
- Alternativa estática: generar una vista del mismo terreno al implementar y ofrecerla si WebGL no está disponible o se pierde el contexto sin recuperación.
- Mantener el texto real, con contraste suficiente, y describir brevemente la pieza para tecnologías de asistencia.

## Rendimiento y ciclo de vida

Objetivos orientativos para una primera versión: alrededor de 60 FPS en escritorio y 30 FPS estables en móvil de gama media. Informar las mediciones del entorno disponible; no afirmar cobertura de dispositivos que no se hayan probado.

- Probar niveles de aproximadamente 15 000, 35 000 y 60 000 puntos principales; elegir por lectura y medición, no por cantidad máxima.
- Limitar la resolución de render con un pixel ratio inicial de 1–1,5 según calidad.
- Reducir densidad, segmentos y resolución cuando el coste sostenido sea alto; evitar alternancias rápidas entre niveles.
- Reutilizar arrays y buffers. Reservar las actualizaciones CPU a cambios pequeños y evitar reconstruir geometría cada frame.
- Pausar cuando la pestaña esté oculta o el lienzo no esté visible. Reiniciar el reloj al reanudar y limitar el delta de tiempo.
- Gestionar resize sin deformar la cámara, la escena ni la interacción.
- Liberar geometrías, materiales, texturas, listeners y el bucle al desmontar.
- Evitar efectos de postproducción en v0.1 salvo que resulten necesarios y medidos.

El archivo GeoTIFF original sirve para preparación y trazabilidad. El navegador debe cargar el derivado optimizado, no un mosaico remoto ni el GeoTIFF completo en cada visita.

## Fuera de v0.1

Integración con Astro o WordPress, mapas navegables, backend, librería de volcanes, sonido, erupciones, lava animada y comparación simultánea de varios lenguajes visuales. Se puede explorar ASCII después de validar la materia inicial.
