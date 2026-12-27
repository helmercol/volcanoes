# Instrucciones para Codex

## Objetivo y prioridad

Construir un prototipo aislado de «Lanzarote, materia digital» para Galvis Editorial. El sujeto es el volcán de La Corona. La prioridad es una experiencia mineral e interactiva que invite a explorar.

Lee `README.md` y los cuatro documentos de `docs/` antes de implementar. Las nuevas instrucciones de HGR tienen prioridad sobre estas decisiones iniciales. Usa el relieve real incluido y conserva su procedencia.

## Alcance autorizado

- Trabaja dentro de este proyecto independiente.
- Puedes crear el código, preparar recursos derivados del GeoTIFF, instalar las dependencias necesarias y verificar el prototipo localmente.
- Completa las fases 0 a 4 del plan sin pedir confirmación por decisiones técnicas rutinarias.
- La web existente de Galvis Editorial, su repositorio, WordPress y sus despliegues quedan fuera del alcance de este encargo.
- La integración posterior en Astro requiere un encargo específico y no forma parte de v0.1.

## Decisiones artísticas que debes preservar

- Relieve reconocible y asimétrico; materia mineral, porosa, seca y pesada.
- Puntos y fragmentos de retícula como lenguaje principal.
- Temblor leve y localizado al mover el cursor; retorno amortiguado a la forma original.
- Dispersión periférica escasa y próxima al terreno, con profundidad sutil.
- Negro volcánico y blanco calima; verde cactus como acento contenido.
- Paisaje protagonista; GALVIS ROJAS como firma.
- La metáfora de galaxia se refiere a distribución espacial y densidad. Evita estrellas, planetas, nebulosas, destellos, luces de discoteca y órbitas cósmicas.
- Mantén estable la cámara durante el tremor. El efecto se expresa en la materia, con un movimiento de perspectiva muy pequeño y opcional.

## Método de trabajo

1. Inspecciona la carpeta y los metadatos del terreno.
2. Prepara el relieve y una escena estática legible antes de añadir movimiento.
3. Añade tremor, dispersión, retorno y pulsación en ese orden.
4. Adapta a móvil, movimiento reducido y ausencia de WebGL.
5. Ejecuta las comprobaciones pertinentes y deja instrucciones reproducibles.

Si una fuente o dato falla, registra el problema exacto. Los datos incluidos permiten arrancar sin una nueva descarga. Un terreno procedural puede servir como herramienta de diagnóstico si se etiqueta como tal; no sustituye al relieve real en el entregable principal.

## Arquitectura y mantenimiento

- HTML, CSS y JavaScript modular; Three.js para WebGL y Vite como servidor/build sencillo.
- Usa versiones explícitas compatibles y archivo de bloqueo. Consulta la documentación oficial al decidir APIs o resolver incompatibilidades.
- Mantén los parámetros artísticos agrupados y legibles en un módulo de configuración.
- Reutiliza buffers y materiales; aplica el movimiento masivo de partículas en GPU cuando resulte adecuado.
- Conserva `assets/terrain/la-corona-source.tif` sin sobrescribirlo.
- Haz reproducible la preparación de datos y documenta ejes, escalas, orientación y NoData.
- Usa rutas relativas o una base configurable para poder abrir la compilación en una subcarpeta.
- Añade solo dependencias necesarias. El prototipo se sirve como contenido estático y no necesita backend, cuentas ni claves de mapas.

## Experiencia y accesibilidad

- Deja operativo el desplazamiento vertical de la página en móvil.
- Mantén firma, ayuda y controles como HTML accesible.
- Respeta `prefers-reduced-motion` y ofrece una vista estable con el relieve visible.
- Incluye una alternativa estática del mismo relieve si WebGL falla.
- Pausa el trabajo gráfico cuando la pestaña esté oculta o la pieza quede fuera de pantalla.
- El sonido queda fuera de esta versión.

## Verificación y comunicación

- Comprueba la preparación de datos, la carga, el build y los comportamientos que cambies.
- Usa comprobaciones numéricas significativas para orientación, dimensiones y alturas. Revisa visualmente la forma y la interacción.
- No añadas una batería de tests que replique el código de dibujo. Amplía pruebas solo para riesgos concretos.
- Mide rendimiento cuando sea posible; indica dispositivo o entorno, resolución y condiciones. Los objetivos del documento técnico no son resultados medidos.
- Explica en español qué funciona, cómo ejecutarlo y qué queda pendiente.
- Actualiza README con los comandos reales y añade `docs/ESTADO.md` al terminar la implementación, con hechos comprobados y limitaciones.
