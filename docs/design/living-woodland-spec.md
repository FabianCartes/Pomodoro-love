# Bosque vivo — 29 de octubre de 2026

Referencia: `living-woodland-concept.png`, generada con ImageGen integrado. Se conserva el bosque dibujado, la paleta pergamino #f7efd9 / tinta #344638 / salvia #61734b, Cormorant Garamond y DM Sans. La revisión mejora movimiento y composición, sin cambiar TimerContext ni timerState.

## Composición y controles

Cabecera ligera, titular existente, temporizador a la izquierda y diorama a la derecha. Gato y hongos Rive comparten un único sistema de coordenadas 700 × 500 con su tronco, sombras de contacto y musgo. Las plantas vivas enmarcan el diorama. Navegación, botones, ruta y configuración usan el mismo pergamino y bordes suaves. En móvil, controles antes del diorama; todos los ajustes siguen presentes.

Texto permitido: el de la versión anterior (marca, titular, tres modos, estados del temporizador, controles, ruta, configuración, resumen y pie). No se añaden áreas o métricas.

## Movimiento

- Se eliminan canopy/floor raster deformados por `object-fit: fill`, también de las transiciones.
- Fondo pintado sólo como profundidad distante. Primer plano vectorial articulado, extensión deliberada del dibujo nativo Rive para poder mover ramas, tallos, hojas y pétalos individualmente. Se rasterizan pequeños trazos en memoria y se componen en Canvas 2D por capa; así se evita actualizar miles de nodos SVG en cada fotograma.
- GSAP: viento con desfase por articulación, hojas con pivote en el pecíolo, helechos flexibles y flores con cabezas independientes. Sin mover todo el suelo como una placa.
- Progreso continuo normalizado: dibujo de tallos, despliegue escalonado y solapado de hojas, apertura de pétalos; interpolación visual entre muestras del temporizador. Pausa, reinicio y cambio de fase conservan el estado real.
- Rive conserva gestos, respiración, cola, orejas y descanso. Su vegetación también tendrá balanceo propio.
- Transición de 3,5 s con ramas vectoriales que entran desde los bordes, hojas con movimientos independientes y trazo botánico; sin estirar imágenes.
- Interruptor y preferencia de movimiento reducido desactivan bucles y mantienen el progreso correcto.

## Referencias consultadas

[React Bits Animated Content](https://reactbits.dev/animations/animated-content), [Cult UI](https://www.cult-ui.com/), [Skiper UI](https://skiper-ui.com/components), [Vengeance UI](https://www.vengenceui.com/components) y [GSAP MorphSVG](https://gsap.com/docs/v3/Plugins/MorphSVGPlugin/). Se adaptan entradas escalonadas, continuidad de estados y transformaciones orgánicas al dibujo existente; no se incorporan efectos de estética ajena.
