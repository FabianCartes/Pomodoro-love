# Baseline funcional anterior al rediseño cottagecore

Revisión del 27 de octubre de 2026. Rama verificada: `codex/pruebas`.
Inventario basado en los archivos reales del repositorio antes de modificar su
presentación. No se hicieron cambios en `src` durante esta auditoría.

## Arquitectura y estado

- React 19, Vite 8, Framer Motion, Lucide, CSS y Tailwind; GSAP y Rive instalados
  para futuras animaciones. La escena activa es `CatDreamScene`.
- `src/main.jsx` monta `App` bajo `StrictMode`. `App` crea un único
  `TimerProvider`, compartido por la página, descanso, mini y portal PiP.
- `TimerContext.jsx` expone el estado/acciones; `timerState.js` contiene el
  reducer puro y reglas del reloj. No hay servidor propio, API de negocio,
  autenticación, router ni modelo de datos remoto.
- No hay persistencia: reloj, configuraciones, modo, animaciones, mini y tema
  se mantienen en memoria. Recargar vuelve a estudio 15/5, ciclo 1, infinito,
  reloj detenido, tema claro y animaciones activadas.
- El documento usa `lang=es`. `data-theme` en `<html>` gobierna claro/oscuro;
  se copia también a PiP. El título muestra el tiempo durante la ejecución.
- Splash de 1050 ms y salida de 450 ms. Página principal `inert` durante splash,
  transición y descanso; se bloquea scroll y se restaura al salir.

## Reglas del reloj que se conservan

| Aspecto | Comportamiento existente |
| --- | --- |
| Modos | `study`, `timer`, `stopwatch`; cambiar de modo reinicia y pausa, incluso al pulsar la opción ya seleccionada |
| Inicio y pausa | Alterna `isActive`; pausa conserva los milisegundos restantes, no sólo el segundo visible |
| Reset | Pausa, cancela transición y repone duración; en estudio vuelve a ciclo 1 y fase `study` |
| Estudio predeterminado | 15 min estudio / 5 min descanso; ciclo 1; repetición infinita |
| Temporizador predeterminado | 5 min; al finalizar se detiene en 00:00; iniciarlo otra vez repone la duración |
| Cronómetro | Parte en cero, cuenta en milisegundos, muestra centésimas, excluye el tiempo pausado; sin límite final |
| Precisión | Cuenta atrás por `deadline`/`Date.now`; cronómetro por `startedAt` y acumulado |
| Actualización | Intervalo 200 ms para cuenta atrás, 30 ms para cronómetro; reducer de cuenta atrás publica cuando cambia el segundo |
| Segundo plano | `visibilitychange` y `focus` despachan tick para recuperar tiempo real |
| Transición | 3500 ms, toggle bloqueado; cambio de fase automático con callback protegido por identificador temporal |
| Ciclo | Estudio → transición → descanso → transición → siguiente estudio; al completar el último descanso finito vuelve a ciclo 1/estudio pausado |
| Progreso | Porcentaje de la fase actual, no del plan completo; 0 para cronómetro; se reinicia al cambiar de fase |

Cambiar una duración pausada modifica y repone **la fase actual**. La UI no
permite cambiarla mientras el reloj está activo o en transición. Al enfocar y
desenfocar un campo sin cambiar su valor no debe reiniciarse un reloj pausado:
`commitStudyConfig` y `commitTimerConfig` contienen guardas para ello.

Los textos del reducer son actualmente «Hora de un descanso gatuno.» para el
paso a descanso, «¡Volvemos a nuestra órbita!» para el próximo ciclo y
«¡Sesión completada!» al terminar el plan. Son copy de presentación; no deben
usarse como condición de negocio.

## Controles e información disponibles

| Superficie | Opciones / información |
| --- | --- |
| Cabecera | Modo mini, activar/desactivar animaciones y tema claro/oscuro |
| Navegación | Plan de estudio, Temporizador, Cronómetro; botones con `aria-pressed` |
| Reloj | MM:SS, minutos de tres cifras cuando corresponde; centésimas sólo cronómetro |
| Descripción | Tiempo de enfoque/descanso, ciclo actual y máximo o ∞; texto de actividad en otros modos |
| Controles | Comenzar/Pausar, Reiniciar, abrir modo mini; inicio deshabilitado en transición |
| Plan de estudio | 15/5, 30/10 y «A tu medida» |
| Personalizado estudio | Enteros 1–180 min; descanso 1–60 min; campos numéricos con etiquetas |
| Ciclos | 2, 3, 4, ∞; seleccionables también mientras el reloj corre |
| Escena | Interruptor `Gatito animado`, reflejo del mismo estado global de animaciones |
| Temporizador | 1, 5, 10, 15, 25 min y «Otro»; personalizado de 1–180 min en UI |
| Cronómetro | Mensaje explicativo sin cuenta regresiva y sin configuración de duración |
| Ajustes bloqueados | Mensaje `role=status`: «Pausa el reloj para ajustar los tiempos.» |
| Resumen | Duración de enfoque y descanso; duración configurada del timer; «Tiempo sin límites» para cronómetro |
| Escena principal | Porcentaje, etapa visual y progreso creciente; hitos al 25/50/75/100 % |
| Descanso | Vista inmersiva, reloj, controles, mini, respiración y aviso de siguiente sesión automática o fin del plan |
| Transición | Overlay con `role=status`, mensaje y progreso de 3.5 s |

La validación del reducer permite temporizador entre 1 segundo y 180 minutos;
la UI actual solicita minutos enteros con mínimo 1. No es necesario ni deseable
cambiar ese contrato para crear pruebas rápidas.

## Mini y Picture-in-Picture

- Mini acoplado en la esquina de la página con escena compacta, fase/ciclo,
  `TimerDisplay compact`, `Controls compact`, cierre y overlay de transición.
- Los controles compactos muestran iniciar/pausar y reset, sin un segundo botón
  para abrir el propio mini.
- Botón PiP sólo si existe `window.documentPictureInPicture`.
- `requestWindow({width:340,height:410})` se llama desde un gesto del usuario.
  Se clonan `style` y `link[rel=stylesheet]` al documento de la ventana.
- La ventana recibe título, idioma, `data-theme` y clase `pip-body`. React
  conserva el contexto compartido mediante `createPortal`.
- Al abrir PiP desaparece el dock; al cerrar su ventana `pagehide` desactiva el
  modo mini. Desmontar el componente cierra PiP. Desactivar mini desde otro
  control también cierra la ventana y limpia referencias.
- Si PiP falla, el dock continúa disponible y presenta un error accesible.
- Un nuevo canvas/escena debe ser instancia independiente por documento; no
  compartir un nodo DOM ni usar selectores globales entre las dos superficies.

## Movimiento y responsive

- Se respeta `prefers-reduced-motion`, tanto en CSS como en animación de cifras.
- `MotionConfig` usa `user` si animaciones están habilitadas y `always` si no.
- En la versión anterior, desactivar animaciones oculta el panel de escena en
  estudio y las escenas de mini/descanso; otros modos mantienen su escena quieta.
  La reconstrucción debe conservar un control global eficaz y no dejar loops
  activos en ninguna superficie.
- Clases `.studio.is-still` y `.mini-player.is-still` detienen CSS. El segundo
  selector es necesario porque el portal PiP no es descendiente de `.studio`.
- Layout de dos columnas pasa a una bajo 720 px. Hay ajustes adicionales en
  1150, 920 y 380 px, y para pantallas mayores de 1500 px.
- Se contemplan números de 100–180 minutos y cronómetro largo; no perder las
  reglas `.time-digits--long` y `.time-digits--stopwatch` al cambiar fuentes.
- `body` mínimo 280 px; ancho de revisión móvil mínimo habitual 320 px.
- Botones, enlaces e inputs tienen `:focus-visible`; inputs son de tipo number
  y mantienen labels/aria-label. El reloj usa `role=timer` y `aria-label` con
  el tiempo real, ocultando los dígitos decorativos a lectores de pantalla.

## API / props de presentación que conviene conservar

- `TimerDisplay({compact=false})`; export `formatTime(seconds)`.
- `Controls({compact=false})`.
- `ConfigPanel()` y `NavBar()` leen contexto directamente.
- `MiniPlayer({isDark})` mantiene la implementación PiP anterior.
- `SplashScreen({onComplete})` no cambia la duración del estado inicial.
- Escena anterior: `progress`, `active`, `isBreak`, `compact`,
  `animationsEnabled`, `journey`, `className`. Una escena nueva puede adaptar
  esta interfaz sin tocar las reglas del timer.
- Snapshot preparado `getTimerAnimationState` / `useTimerAnimationState`:
  `mode`, `phase`, `cycle`, `progress`, `durationSeconds`, `elapsedMs`,
  `isRunning`, `isTransitioning`, `isComplete`, `motionAllowed`.

Los nombres de clases CSS son detalles reemplazables, pero deben mantenerse
coherentes con sus JSX, especialmente: `timer-controls--compact`,
`timer-display--compact`, `time-digits--long`, `time-digits--stopwatch`,
`is-selected`, `is-still`, `mini-player--native`, `pip-body`,
`rest-overlay--still` y las clases usadas para `inert`/overlays.

## Pruebas iniciales y hashes de conservación

`npm test`: **19/19 aprobadas** antes del rediseño. Los tests cubren reloj real,
pause/resume milisegundos, catch-up, transiciones/ciclos, callbacks obsoletos,
validación, snapshot visual y el contrato Rive.

SHA-256 capturado antes de cambios de presentación:

```text
38AFF90FCC9C468053BF1358EE1CC500B05E910EA7BFAF7EEFEE0A83AC2845C3  src/context/TimerContext.jsx
4581503A510960ACF8FED98A70683A96A34B9CC38187B2363B66B21589E31703  src/context/timerState.js
BE938486A38AB739D6326568C1405DB698772ECE4EA22EEFF2891AA0EBCA40D5  src/context/timerState.test.js
26766975E08D582E0022F1B706803B8A0CFABE9F0947E7784969617BFCEDB651  src/components/scene/catJourney.test.js
C2E61E3A58CB4D9B06C911B2B87204A7CDCDB9E311E840D9A5AACAF99D453105  src/animation/timerAnimationState.test.js
8BBBF1B23A149CAF317A5FAC2BEA6FE7055B92A4D7542F3EE74DE847C7D81968  src/animation/riveStudyBindings.test.js
```

## Checklist de aceptación del rediseño

- [ ] `npm test`, `npm run build`, `npm run lint`, `git diff --check`.
- [ ] Comparar hashes de `TimerContext.jsx` y `timerState.js` con este baseline.
- [ ] Tres modos visibles y cambio de modo con reset correcto.
- [ ] Presets de estudio y timer; personalización; límites 1/180 y 1/60;
      campo vacío; blur sin cambio que no reinicie el reloj pausado.
- [ ] Ciclos 2/3/4/∞ y cambios de configuración bloqueados durante ejecución.
- [ ] Inicio, pausa, reanudación, reset, finalización; UI y modo mini coinciden.
- [ ] Duraciones 15/25/45/60 producen misma pose al mismo porcentaje.
- [ ] Nueva escena al 0/25/50/75/100 y reinicio exacto; no otro reloj independiente.
- [ ] Regreso de pestaña en segundo plano conserva el progreso del deadline.
- [ ] Una transición real estudio→descanso y retorno; fin de plan cubierto por
      tests del reducer sin adelantar el reloj por código de animación.
- [ ] Descanso mantiene todos los controles y el texto de reanudación/fin.
- [ ] Mini, cierre, intento PiP, fallback cuando no soportado; tema sincronizado.
- [ ] Tema claro/oscuro; animaciones apagadas; movimiento reducido del sistema.
- [ ] Teclado, focus visible, labels, contraste y `inert` durante overlays.
- [ ] Desktop, tablet y móvil 320/390; timer 180:00 y cronómetro largo sin overflow.
- [ ] Abrir/cerrar mini y cambiar de modo no acumula listeners ni timelines.
- [ ] Escena estática funcional si no cargan imágenes; assets locales y sin
      dependencia de CDN para la presentación esencial.

## Riesgos de sustitución

1. Una timeline autónoma deriva del reloj al pausar o al volver de segundo plano.
2. Ocultar presets/ciclos detrás de un layout sin acceso elimina una función.
3. Usar selectores GSAP globales anima simultáneamente principal y mini/PiP.
4. Pausar completamente una máquina Rive puede impedir aplicar nuevos bindings
   cuando se reinicia el timer; la pose debe seguir el snapshot aunque no haya loops.
5. El `currentPhase` del reducer conserva un valor de estudio al salir a otros
   modos: determinar descanso sólo con `mode==='study' && currentPhase==='break'`.
6. Las cifras de tres dígitos y centésimas desbordan fácilmente con la nueva serif.
7. Los overlays de AnimatePresence pueden mantener controles salientes un momento;
   las pruebas del navegador deben usar regiones/locators acotados.
