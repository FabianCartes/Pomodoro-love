# Validación del rediseño cottagecore

Revisión del 27 de octubre de 2026 en `codex/pruebas`. Sin commits, merges ni publicación.

## Conservación funcional

La fuente de verdad sigue siendo `TimerProvider` y su reducer basado en fechas límite. Se compararon los hashes anteriores y posteriores al rediseño:

| Archivo | SHA-256 conservado |
| --- | --- |
| `src/context/TimerContext.jsx` | `38AFF90FCC9C468053BF1358EE1CC500B05E910EA7BFAF7EEFEE0A83AC2845C3` |
| `src/context/timerState.js` | `4581503A510960ACF8FED98A70683A96A34B9CC38187B2363B66B21589E31703` |

El inventario previo está en `../cottagecore-functional-baseline.md`. Los cambios locales que ya existían respecto a Git no se restauraron ni descartaron.

## Comprobaciones automatizadas

- `npm test`: 34 pruebas aprobadas, incluidas duraciones de estudio de 15, 25, 45, 60 y 180 minutos; hitos del jardín; pausa fraccional; reanudación; reinicio; ciclos finitos; segundo plano; preferencias de movimiento y contratos Rive.
- `npm run build`: compilación de producción correcta.
- `npm run lint`: sin errores; permanecen dos avisos previos de Fast Refresh por exportaciones compartidas en TimerContext y TimerDisplay.
- Las capas no crean otro reloj: una timeline GSAP pausada busca la posición normalizada del temporizador. `useGSAP` revierte efectos al desmontar o cambiar el movimiento ambiental.
- Se evita mantener la escena principal animándose detrás de la pantalla de descanso.

## Revisión en navegador

- Navegador integrado, controles Playwright/DOM y capturas reales. Sin errores ni advertencias de consola durante los recorridos.
- Dos ciclos reales de estudio de 1 minuto con descanso de 1 minuto: avance del jardín, transición a descanso, jardín completo, inicio automático del segundo ciclo, crecimiento reiniciado y parada final con ciclo 1 y reloj reiniciado en pausa.
- Pausa conservada en `00:50` y 16,67 % durante otras comprobaciones; editar y salir de un campo con el mismo valor no reinicia la sesión.
- Vista principal y modo mini muestran el mismo tiempo y porcentaje, incluidos valores intermedios (35 %).
- Cronómetro iniciado por Enter, centésimas visibles, pausa y reinicio a `00:00.00`; sin porcentaje ficticio ni barra de progreso ARIA.
- Temporizador independiente: cambio de modo, preset de 25 minutos, duración personalizada de 45 minutos y bloqueo de edición durante la ejecución comprobados. Preset de estudio 30/10 y ciclos 2/3/4/∞ revisados.
- Interruptor de movimiento: el estudio oculta la escena, mantiene tiempo/progreso y restaura la misma pose al reactivarlo.
- Pantallas de 320, 390, 768 y 1536 px: sin desbordamiento horizontal. Duración `180:00` completa a 320 px. Tema claro y nocturno revisados.
- Laboratorio visual: hitos 0/25/50/75/100 %, dos escenas sincronizadas, crecimiento intermedio por capas y opción de movimiento comprobados. Recorrido de 20 segundos finaliza en 100 % y cuatro grupos completos en ambas vistas.
- Foco de teclado visible, activación con Enter, Tab en campos personalizados, controles con nombres accesibles y contenido de fondo inerte durante los overlays.

## Comparación visual con el concepto

Se revisaron juntos `cottagecore-concept.png` y la captura final de escritorio con `view_image`, a un viewport de 1536 × 1024.

| Aspecto | Resultado y decisión |
| --- | --- |
| Composición | Cabecera contenida, titular a la izquierda, nota a la derecha y escena panorámica integrada con el reloj. Se conserva la jerarquía del concepto. |
| Geometría | El marco comienza aproximadamente a 285 px en ambos. Borde superior recto y esquina curva para una adaptación robusta a móvil, en lugar del borde ondulado del concepto. |
| Tipografía | Serif Cormorant Garamond en titular, reloj y notas; DM Sans en controles. Reloj semibold para recuperar el peso visual del concepto y mejorar lectura. |
| Paleta y material | Marfil, oliva, salvia y líneas cálidas; grano de papel estático discreto. Tema nocturno derivado del mismo sistema. |
| Ilustración | Paisaje, casa, gato, té y flores originales generados como recursos separados. Mantienen la dirección artística; no son recortes del mockup. |
| Crecimiento | El concepto presenta flores al 0 %. La implementación empieza sin flores abiertas y las incorpora según el progreso real: desviación intencionada y necesaria. |
| Controles | Configuración horizontal abierta y modos subrayados. Se conserva el botón mini en lugar del icono de ajustes aparente del mockup, campos personalizados y toda la información del ciclo. |
| Móvil | Reloj sobre el paisaje y configuración apilada; mantiene orden, legibilidad y acceso a todas las funciones. |

## Recursos, herramientas y límites

Skills consultadas: `frontend-app-builder`, `imagegen` y `playwright`. Se utilizó image_gen integrado para concepto e ilustraciones; GSAP/@gsap/react para el crecimiento y ambiente; Framer Motion para controles, cifras y overlays; navegador integrado para la revisión visual y funcional.

Se evaluó Rive/RML/Data Binding y se conserva su scaffold preparado, sin introducirlo en esta escena. Las capas raster con GSAP mantienen la textura ilustrada y evitan cargar un canvas/WebGL/WASM adicional.

WebP lossless: 6.309.024 bytes frente a 9.197.745 de los PNG originales (−31,41 %); mismas dimensiones y píxeles RGBA. Los PNG de trabajo se conservan en `source-assets/`, fuera de `public/`. Prompts y verificación en `public/assets/cottagecore/ASSETS.md`. Fuentes y licencias locales.

La vista mini dentro de la página sí se verificó visualmente. Se accionó el botón Document Picture-in-Picture, pero el navegador integrado no permite inspeccionar de forma fiable su ventana externa; queda pendiente esa revisión visual en Chrome/Edge compatible. No se cambió su implementación funcional.

`prefers-reduced-motion` se comprobó en código y pruebas de estados; el interruptor propio se ejercitó en navegador. No se emuló la preferencia del sistema. No se realizaron mediciones de rendimiento en un teléfono físico ni perfiles prolongados de memoria.

La sesión continúa siendo volátil: recargar la página reinicia tiempos y ajustes, como antes. La previsualización de 20 segundos es una ruta de desarrollo independiente, excluida de la entrada de producción.
