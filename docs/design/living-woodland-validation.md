# Revisión del bosque vivo — 29 de octubre de 2026

Trabajo local en `codex/pruebas`. Sin commits, push, merge ni despliegue. No se han instalado nuevas dependencias: se aprovechan Rive, GSAP, @gsap/react y MorphSVG de la instalación existente.

## Resultado

Se han sustituido las imágenes comprimidas de vegetación por una escena articulada. El fondo pintado se reserva para el bosque distante. El dosel, helechos, hojas y flores se dibujan por piezas con pivotes propios y viento desfasado. El crecimiento revela tallos mediante subdivisión de curvas, despliega hojas y abre pétalos a lo largo de 22 intervalos solapados. No hay saltos de etapa visual al 25/50/75 %: esos hitos son sólo rótulos.

Se probó inicialmente con SVG articulado y se detectó un coste excesivo de repintado: 7.140 elementos DOM en la vista doble y fotogramas de cientos de milisegundos. Se sustituyó ese render por Canvas 2D con pequeños trazos vectoriales cacheados. La vista doble pasó a 192 elementos. GSAP interpola el progreso y proporciona el ticker; el movimiento de cada tallo, articulación, hoja y cabeza floral se compone individualmente. El fondo decorativo se repinta a 30 Hz; crecimiento y personajes mantienen el ritmo de fotogramas del navegador.

En la muestra final de la página completa a 1536 × 1024: **120 intervalos, 60,17 fps de media, mediana 16,7 ms, máximo 19,7 ms**. Es una medición breve del equipo de pruebas, no una garantía para todos los dispositivos. Datos en `living-performance.json`.

## Rive real

`scene.rml` añade 30 articulaciones en hojas, flores y brotes a los cuatro estados existentes. El archivo compilado tiene 4.224 objetos resueltos, cuatro animaciones, ocho conversores y pesa 60.301 bytes. Verificación y exportación sin errores ni advertencias; también se inspeccionó la captura del renderizador nativo.

Gato, hongos, tronco y sombras comparten un diorama de proporción 700 × 500. Se ajustaron el tamaño y la altura de la raíz Rive; los personajes tienen contacto con el musgo y no dependen de la posición de un tronco dibujado en un fondo externo. Los cinco pósteres transparentes se volvieron a capturar del canvas Rive real.

Las transiciones conservan los 3,5 segundos del motor. Ahora usan ramas articuladas y una semilla que se transforma en hoja con MorphSVG. Se eliminaron los `object-fit: fill` de las escenas y transiciones activas.

## Verificación funcional y visual

- **34/34 pruebas existentes**, compilación de producción y `git diff --check` correctos. Lint sin errores; conserva las dos advertencias anteriores de Fast Refresh de TimerContext y TimerDisplay.
- **7/7 comprobaciones de animación**: cinco porcentajes exactos, crecimiento continuo entre muestras, pausa, viento en reposo, preferencia de movimiento reducido en directo, transición a descanso y vuelta a estudio. `living-preview-checks.json`.
- **10/10 comprobaciones de interfaz**: ausencia de desbordamiento y alineación tronco/personajes a 1536, 390 y 768 px, rendimiento, cronómetro y centésimas, reinicio, bloqueo de duraciones mientras corre, pausa, mini sincronizado y 180:00 a 320 px. `living-main-checks.json`.
- Ciclo real de **1 min de estudio + 1 min de descanso**: entró en descanso con progreso 1, conservó el bosque completo y volvió automáticamente a estudio, ciclo 2 de 2, progreso 0. `living-real-cycle.json`. Se pausó al verificarlo y se restauraron los valores por defecto recargando la página.
- Se revisaron capturas de escritorio, móvil, noche/tablet, descanso y transición real. La preferencia de movimiento reducido deja idénticos tanto el canvas de vegetación como el de Rive entre capturas.

El navegador integrado se utilizó primero para cargar e inspeccionar la composición. Playwright CLI permitió después muestrear `requestAnimationFrame`, exportar los canvas transparentes y guardar capturas locales; esas operaciones no están expuestas por la evaluación DOM de IAB. No se añadieron pruebas Playwright al proyecto. Los scripts temporales de revisión se retiraron.

## Comparación del concepto con la implementación

Concepto `living-woodland-concept.png`, ImageGen integrado, 1536 × 1024. Captura final `output/playwright/living-desktop.png` a las mismas dimensiones. Ambos se abrieron con `view_image` en la misma revisión, junto con las versiones móvil y nocturna.

| Punto | Concepto y resultado revisado | Corrección / decisión |
|---|---|---|
| Composición | Reloj a la izquierda, bosque a la derecha, ajustes y resumen abajo | Se compactó el contenido para que la pantalla completa entre en 1024 px de alto. |
| Tipografía | Cormorant en título, cifras y frase; DM Sans en controles | Escala y espaciado coherentes; cifras largas verificadas a 320 px. |
| Paleta | Pergamino #f7efd9, tinta #344638, salvia #61734b | Se conserva el fondo crema real y el contraste de controles. |
| Contacto | Gato y setas sobre tronco con musgo | Se unificaron coordenadas, se bajaron los personajes y se añadieron sombras. |
| Vegetación | Hojas y flores dibujadas alrededor del tronco | Primer plano articulado de trazos vectoriales, decisión intencional para animarlo; fondo gouache separado. |
| Progreso | Bosque que se llena de flores | Se reemplazó la aparición de grupos por tallos, hojas y pétalos continuos. Los extremos tienen margen transparente. |
| Contenedores | Espacio abierto y una banda inferior de pergamino | Se retiró el bloque opaco de la ruta y se pulieron botones y ajustes. |
| Móvil | Temporizador legible antes del bosque | Se despejaron ramas del titular, se mantuvo el diorama proporcionado y se verificó ausencia de desbordamiento. |

Se contrastó la implementación con la dirección visual del concepto. Las diferencias intencionales son la navegación segmentada para señalar el modo activo y el arte vectorial articulado del primer plano, en lugar de pintar esos elementos dentro del fondo. El dibujo nativo mantiene el estilo de personajes existente. El bosque inicial contiene vegetación estable; las flores nuevas crecen durante la sesión.

El cotejo de texto de la pantalla principal mantiene los textos y funciones anteriores: marca, titular, tres modos, estados del reloj, controles, progreso, ajustes, resumen y pie. Sólo la vista de desarrollo añade los dos botones para inspeccionar transiciones. No se añadieron secciones, métricas ni navegación de producto.

## Recursos y límites

Fondo nuevo: `public/assets/woodland/living-backplate.webp` (1.712.784 bytes), empaquetado lossless desde `docs/design/woodland-sources/living-backplate.png`. Prompt en el archivo adyacente `.prompt.txt`. Concepto y fondo se crearon con la herramienta integrada ImageGen; no se retocaron las referencias del usuario ni se incorporaron a la web.

La comprobación de modo mini se hizo dentro de la página. La ventana externa Document PiP sigue requiriendo revisión visual específica en un navegador compatible. No se hizo una prueba prolongada de memoria ni de rendimiento en un teléfono físico.
