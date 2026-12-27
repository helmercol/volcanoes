# Plan de trabajo · Primera versión funcional

## Estado inicial

El paquete incluye la documentación y el GeoTIFF fuente. El código de la experiencia web y la preparación optimizada del relieve están pendientes.

El primer encargo de Codex comprende las fases 0 a 4. Se completa dentro del proyecto aislado y se entrega para revisión visual de HGR. Las decisiones rutinarias de implementación no requieren confirmaciones intermedias.

## Fase 0 · Preparar el proyecto y el dato

- Inspeccionar los archivos y comprobar la integridad del GeoTIFF.
- Crear un entorno sencillo con HTML, CSS, JavaScript, Three.js y Vite.
- Crear una preparación reproducible de alturas que conserve el archivo original.
- Generar un recurso optimizado con metadatos de dimensiones, ejes, extensión y unidades.
- Dejar comandos reales de instalación, desarrollo, preparación de datos y compilación.

**Comprobación:** recurso de alturas legible, valores plausibles, sin inversión de ejes ni deformación por tratar grados como metros. La app arranca desde esta carpeta sin depender del proyecto Astro.

## Fase 1 · Construir una escena estática con fuerza

- Levantar el relieve real y dirigir la cámara hacia La Corona.
- Probar y elegir un encuadre oblicuo donde el cráter se lea.
- Añadir base de puntos y segmentos de retícula contenidos.
- Definir fondo, contraste y firma GALVIS ROJAS.
- Disolver los bordes del terreno para integrar la pieza en el fondo.

**Comprobación:** con la animación detenida se reconoce el volumen, el cráter tiene presencia y el conjunto transmite materia mineral. Ajustar cámara y contraste antes de añadir nuevos efectos.

## Fase 2 · Añadir la interacción mineral

- Localizar el punto de interacción sobre el terreno.
- Añadir un tremor pequeño y localizado, asociado al movimiento del cursor.
- Separar una pequeña parte de los fragmentos periféricos.
- Implementar el retorno suave a sus posiciones base.
- Añadir un impulso de pulsación y una ayuda breve.
- Incluir controles de laboratorio discretos y fáciles de ocultar.

**Comprobación:** el movimiento es agradable y repetible, la escena conserva su forma y la cámara permanece estable durante el tremor. Al dejar de actuar, la materia recupera la calma. La periferia se percibe como polvo mineral con profundidad.

## Fase 3 · Adaptar y contener el coste

- Ajustar cámara y escala a móvil y escritorio.
- Permitir interacción táctil sin bloquear el desplazamiento de la página.
- Implementar movimiento reducido y alternativa estática del mismo relieve.
- Pausar el render fuera de pantalla y con la pestaña oculta.
- Ajustar niveles de calidad, resolución y densidad con mediciones cuando sea posible.
- Gestionar resize, pérdida de contexto y liberación de recursos.

**Comprobación:** la pieza mantiene su composición en horizontal y vertical. El modo estable comunica la misma idea. No afirmar que funciona en móviles reales si solo se ha utilizado emulación.

## Fase 4 · Verificar y entregar

- Ejecutar preparación de datos y build desde los comandos documentados.
- Revisar carga de recursos, errores de consola y uso de rutas en subcarpeta.
- Comprobar que la interacción afecta a la zona correcta y que no deja desplazamientos acumulados.
- Probar pausa, retorno, teclado, cambio de tamaño y movimiento reducido.
- Verificar la órbita, los límites del zoom y la inclinación, la separación entre arrastre y pulsación, y la posición del impacto tras cambiar la vista.
- Registrar qué se ha verificado realmente y qué queda pendiente en el entorno disponible.
- Crear `docs/ESTADO.md` con resumen, comandos, fuentes, decisiones ajustadas y limitaciones.
- Facilitar una vista o instrucciones concretas para que HGR pueda revisar el resultado.

**Comprobación:** existe un prototipo ejecutable y revisable. La entrega explica cómo abrirlo y distingue los objetivos de las mediciones observadas.

## Criterios de aceptación de v0.1

- [ ] Usa el relieve real incluido de La Corona y conserva su procedencia.
- [ ] La escena estática ya tiene una composición interesante.
- [ ] El terreno parece mineral y conserva la lectura del cráter.
- [ ] El tremor es leve, localizado y reversible.
- [ ] La retícula se dispersa con contención y vuelve a su origen.
- [ ] La referencia a una galaxia queda en la densidad y la profundidad sutil.
- [ ] GALVIS ROJAS funciona como firma y no tapa el paisaje.
- [ ] Móvil permite tocar la pieza y continuar bajando por la página.
- [ ] Hay movimiento reducido y alternativa estática.
- [ ] Se puede instalar, ejecutar y compilar con los pasos documentados.
- [ ] Se informan los límites de las pruebas realizadas.
- [ ] La web actual de Galvis Editorial permanece fuera del trabajo realizado.

## Después de la primera entrega

HGR revisará principalmente encuadre, peso mineral, intensidad del tremor, dispersión y color. La siguiente pasada debe ajustar esos aspectos sobre la misma base, antes de introducir otros lenguajes gráficos.

La integración en Astro, un tratamiento ASCII o el estudio del Volcán del Cuervo son posibles trabajos posteriores. No son tareas de esta primera versión.
