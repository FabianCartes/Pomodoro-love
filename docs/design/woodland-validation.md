# Revisión del bosque ilustrado

Validación del 29 de octubre de 2026 en `codex/pruebas`. Se continúa el rediseño
solicitado a partir de referencias dibujadas del usuario. Sin commits, merges
ni publicación.

## Lo que cambió

La imagen panorámica realista se sustituyó por un bosque dibujado de página
completa. La base, el dosel y el suelo son recursos originales independientes.
El gato, las setas y las plantas se dibujan y animan con Rive; GSAP mueve hojas,
ramas, mariposas, luz y luciérnagas. La ruta de progreso es una rama con hitos
botánicos. Tema nocturno, descanso y mini pertenecen al mismo mundo ilustrado.

Skills aplicadas: `frontend-app-builder`, `imagegen` y `playwright`. Se usó
image_gen integrado para concepto y fondos. Rive CLI 1.8.0 para RML y exportación,
Rive React WebGL2 para el render, GSAP/@gsap/react para ambiente y Framer Motion
para la interfaz. Se intentó primero la revisión IAB; las capturas y operaciones
CDP resultaron intermitentes, por lo que se completó con Playwright CLI local.

## Evidencia de Rive real

- `public/animations/study-companion.riv`: 49.505 bytes, arte vectorial y cuatro
  animaciones declarativas. Sin scripts ni publicación en una cuenta.
- Artboard `StudyCompanion`, state machine `StudySession`, view model
  `StudySessionState/Default`. Sus siete campos se validan antes de actualizar.
- Rive CLI: compilación/inspección sin errores ni advertencias; 2.784 objetos
  resueltos, cuatro animaciones y ocho conversores de rango para el crecimiento.
- La página mostró `data-rive-status="ready"` y un canvas real. Se exportaron
  píxeles directamente del canvas, no de una imagen estática.
- Dos capturas del canvas separadas por 900 ms son diferentes en reposo, y son
  idénticas con movimiento desactivado. Ver `woodland-rive-checks.json`.
- Hitos 0/25/50/75/100: ambas instancias muestran la misma posición normalizada,
  estado ready y cambios visibles de vegetación. Los cinco PNG transparentes
  derivados se utilizan como fallback por etapa.

El avance principal procede del porcentaje del reloj. Los conversores de Rive
despliegan cuatro grupos por intervalos; el ambiente tiene su propio movimiento,
pero no puede avanzar ni cambiar la fase temporal. La pausa conserva la pose,
el descanso utiliza progreso 1 y un ciclo nuevo empieza de nuevo. El cronómetro
usa una composición en reposo y no obtiene una meta ficticia.

## Conservación y pruebas

- `npm test`: 34/34 aprobadas. Duraciones de 15, 25, 45, 60 y 180 min; precisión,
  pausa, reanudación, reinicio, segundo plano, ciclos y contrato de animación.
- `npm run build`: compilación final correcta, con Rive en un módulo diferido.
  `npm run lint`: sin errores; sólo los dos avisos previos de Fast Refresh en
  TimerContext y TimerDisplay. `git diff --check`: correcto.
- Los hashes SHA-256 del motor siguen idénticos al baseline anterior:
  TimerContext `38AFF90FCC9C468053BF1358EE1CC500B05E910EA7BFAF7EEFEE0A83AC2845C3`;
  timerState `4581503A510960ACF8FED98A70683A96A34B9CC38187B2363B66B21589E31703`.
- Playwright: principal y mini con dos canvas Rive, mismo tiempo y progreso;
  edición bloqueada al correr; pausa desde mini; cronómetro con centésimas y
  reinicio; activación con Enter; campos personalizados con Tab.
- 320 px: `180:00` completo. 320/390/768 px sin desbordamiento horizontal.
  Se revisaron teléfono, tableta nocturna y escritorio de 1536 px.
- Movimiento reducido del sistema emulado en vivo: el estado llega a Rive y
  el canvas queda idéntico entre capturas. Se corrigió el hook de preferencia
  para escuchar cambios mientras la página permanece abierta.
- Ciclo real de estudio de 1 min y descanso de 1 min: cambio automático a
  descanso, Rive ready/phase=break/progress=1 y movimientos de sueño visibles;
  continuación automática hasta el segundo descanso, ciclo 2/2, y parada final
  con `01:00`, enfoque, ciclo 1/2 y progreso reiniciado. Sin errores de página
  durante la verificación del descanso.
- `woodland-ui-checks.json` registra las 13 comprobaciones de interfaz aprobadas.
- La demostración completa de 20 s termina en progreso 1 y estado ready en
  ambas vistas. Una carga nueva del frontend no generó errores de página ni
  respuestas HTTP fallidas; el `.riv` y el WASM local respondieron 200.
  Evidencia en `woodland-final-checks.json`.

## Comparación con el concepto

Referencia: `woodland-concept.png`, 1536 × 1024. Captura final: escritorio a esas
dimensiones de viewport, página completa algo más alta por la información real
de fase, configuración y pie.

| Comparación | Evidencia y ajuste |
| --- | --- |
| Composición | Titular/reloj a la izquierda y escena a la derecha; árbol y plantas rodean toda la página. Se eliminó el marco panorámico de la versión rechazada. |
| Fondo | Tres capas originales de dibujo con contornos café y textura gouache. El dosel y suelo se mueven separados de la base. |
| Tipografía | Serif cálida en título, reloj y notas, sans en controles. Dos líneas de titular y reloj dominante como en el concepto. |
| Personajes | Se conserva gato crema con setas; se adapta a una pose frontal y contornos vectoriales para articulación Rive, en lugar de una única pintura inmóvil. |
| Legibilidad | Se añadió papel con bordes degradados bajo la cabecera y el área del reloj, y se unió el resumen a la franja de configuración; antes la vegetación reducía el contraste. |
| Progreso | Rama dibujada e hitos orgánicos con porcentaje real. El inicio tiene menos flora que el concepto, que comunica el estado final del mundo. |
| Tableta | Se bajó el escenario para apoyar a los personajes sobre el tronco en el reencuadre del fondo. |
| Móvil | El reloj precede al escenario; las etapas, los campos y todos los controles permanecen accesibles. |

## Recursos y límites

Fondos WebP lossless: 3.871.764 bytes frente a 5.532.142 bytes de PNG, con todos
los píxeles RGBA idénticos. Fuentes, WASM, fondos y pósteres son locales.
Prompts exactos y procedencia: `woodland-sources/ASSETS.md`. El RML es código
editable; no depende de imágenes del usuario para ejecutarse.

La integración Rive se carga en un módulo diferido; los controles y póster se
muestran antes. El runtime normal pesa aproximadamente 986 kB comprimido, y su
alternativa sólo se solicita si hace falta. GSAP revierte contextos al desmontar
y al cambiar preferencias, evitando acumular efectos por cada actualización.

No se midió rendimiento en un teléfono físico ni memoria durante sesiones de
muchas horas. Document PiP conserva su implementación, pero la ventana externa
requiere una revisión visual adicional en Chrome/Edge compatible. El modo mini
dentro de la página sí se comprobó con Rive. El estado de la sesión sigue siendo
volátil al recargar, como antes.
