# Entorno de animación: Rive y GSAP

Configuración original del 27 de octubre de 2026 en `codex/pruebas`. Esta guía
conserva el procedimiento de instalación y el contrato preparado entonces.
La revisión del 29 de octubre ya utiliza Rive en la escena del bosque dibujado;
el estado actual y su validación se describen en `README.md` y en
`docs/design/woodland-validation.md`. Las referencias al scaffold sin arte en
las siguientes secciones corresponden a aquella preparación inicial.

## Instalación realizada

| Herramienta | Versión instalada | Ubicación / propósito |
| --- | --- | --- |
| Rive CLI | 1.8.0 | Perfil de Windows, `~/.rive/bin/rive.exe`; autoría RML |
| `gsap` | 3.15.0 | Dependencia del frontend; timelines y efectos DOM |
| `@gsap/react` | 2.1.2 | Hooks con limpieza y selectores limitados al componente |
| `@rive-app/react-webgl2` | 4.38.0 | Componente y hooks React |
| `@rive-app/webgl2` | 2.48.0 | Dependencia transitiva; runtime y WASM coincidentes |

`package-lock.json` fija las versiones de npm. `scripts/rive.mjs` selecciona y
comprueba CLI 1.8.0, incluso si el terminal todavía no ha recargado el PATH.
También acepta `RIVE_CLI` con una ruta explícita. Para reproducirlo en Windows:

```powershell
npm ci
$env:RIVE_VERSION = '1.8.0'
irm https://releases.rive.app/cli/install.ps1 | iex
npm run rive -- --version
```

El instalador oficial verifica SHA-256 y añade su carpeta al PATH del usuario.
La CLI se instala por usuario, fuera de `node_modules`; `npm ci` por sí solo no la instala.

Skills disponibles en Codex:

- `imagegen`: ya instalada como skill de sistema, conservada sin duplicarla.
- `playwright`, `figma`, `figma-implement-design`, `figma-generate-design` y
  `figma-generate-library`: instaladas desde `openai/skills`, `skills/.curated/`.
- `frontend-app-builder`: instalada desde
  `openai/plugins/plugins/build-web-apps/skills/frontend-app-builder`.
- `figma-use`: instalada también porque las skills de generación la requieren.

Las nuevas skills estarán disponibles en el siguiente turno. Las skills Figma
requieren una conexión Figma MCP para actuar sobre archivos; instalar las
instrucciones no establece esa conexión. La skill Playwright está instalada;
no se añadió `@playwright/test` ni otro framework de pruebas al proyecto.

## Estructura

```text
animations/study-companion/
  AGENTS.md                Instrucciones originales generadas por Rive CLI
  CLAUDE.md                Referencia a AGENTS.md
  rive.yaml                Configuración, artboard predeterminado y logs
  scene.rml                Escena base y contrato de datos; sin arte definitivo
  build/                   Compilaciones y capturas locales, ignoradas por Git
public/animations/
  study-companion.riv      Exportación del scaffold para el futuro frontend
src/animation/
  timerAnimationState.js   Snapshot puro a partir del reloj existente
  useTimerAnimationState.js
  riveStudyBindings.js     Contrato entre el snapshot y el ViewModel de Rive
  RiveStudyScene.jsx       Componente preparado; aún no montado en la app
  useProgressTimeline.js  Timeline GSAP pausada y controlada por el snapshot
  index.js                Entrada para comprobar este módulo por separado
scripts/
  rive.mjs                Comandos multiplataforma sin depender del PATH actual
  animation-build-check.mjs
```

La escena base tiene un fondo gris y un timeline vacío. Es intencional: todavía
no hay un gato Rive ni un diseño aprobado. Se generó y revisó su captura nativa.

## Comandos disponibles desde la raíz

| Comando | Resultado |
| --- | --- |
| `npm run rive:check` | Ejecuta `--verify` y `inspect --summary`; detiene el proceso ante errores |
| `npm run rive:build` | Verifica y compila a `animations/study-companion/build/study-companion.riv` |
| `npm run rive:preview` | Abre el visor nativo, con recompilación al guardar; permanece ejecutándose |
| `npm run rive:serve` | Live Link sin ventana, puerto 9640; no es una página HTTP |
| `npm run rive:snapshot` | Renderiza un frame nativo en `build/study-companion.png` |
| `npm run rive:export` | Verifica, compila y copia el `.riv` sin scripts a `public/animations/` |
| `npm run animation:check` | Verifica Rive y compila React/GSAP/WASM en una carpeta de caché separada |
| `npm run rive -- docs data` | Lee la documentación instalada de data binding |
| `npm run rive -- schema ViewModel` | Consulta tipos y propiedades reales de esta versión |

`animation:check` escribe en `node_modules/.cache/pomodoro-animation-check`.
No añade la integración al JavaScript que carga actualmente la página.
`rive:export` es una copia local; no publica ni despliega. El archivo de `public/`
sí se copiará al `dist/` de Vite, aunque no se solicita mientras no se monte el componente.

Las instrucciones de `AGENTS.md` requieren verificar e inspeccionar después de
editar RML. Para crear y revisar visualmente se usa el visor nativo; cuando haya
arte, se comprobarán capturas de los hitos y su adaptación a distintos tamaños.

## Integración con el temporizador

Flujo previsto:

```text
TimerContext → useTimerAnimationState → snapshot
                                        ├─ Rive: ViewModel / pose y movimiento
                                        └─ GSAP: timeline pausada / progreso visual
```

`TimerContext` conserva la autoridad sobre el tiempo, la pausa, el reinicio y
los cambios de fase. Ningún evento de animación debe terminar o adelantar una
sesión. El progreso actual va de 0 a 1 **dentro de cada fase**, no a lo largo de
todos los ciclos; el cronómetro no tiene una duración final y devuelve progreso 0.

Contrato Rive: artboard `StudyCompanion`, máquina `StudySession`, ViewModel
`StudySessionState`, instancia predeterminada exportada `Default`.

| Campo Rive | Origen / significado |
| --- | --- |
| `progress` | `progressPercentage / 100`, limitado a 0–1 |
| `isRunning` | Reloj activo y fuera de transición |
| `isBreak` | Fase de descanso |
| `cycle` | Ciclo de estudio; 0 fuera del plan |
| `motionAllowed` | Interruptor de animaciones activado y sistema sin movimiento reducido |
| `isTransitioning` | Transición automática entre fases |
| `phase` | `study`, `break`, `timer` o `stopwatch` |

El adaptador React asigna los campos antes del primer frame y en cada cambio de
estado. Rive mantiene activa su máquina para aplicar bindings también durante
una pausa o un reinicio. Al diseñar la escena, hay que vincular la pose a
`progress` y condicionar los loops a
`isRunning && motionAllowed && !isTransitioning`; pausar toda la máquina impediría
que los nuevos bindings actualicen la pose.

El reloj publica actualizaciones por segundo. El helper GSAP preparado hace
`timeline.progress(progress, true)` con el timeline pausado y callbacks
suprimidos. Una interpolación más suave se podrá añadir después, corrigiéndose
siempre al snapshot real al pausar, reiniciar, cambiar de fase o volver de otra
pestaña. GSAP puede controlar entradas, nubes y reacciones de la interfaz;
Rive se encargaría de las poses y movimientos internos del personaje.

La futura conexión será dentro del mismo `TimerProvider`, con una instancia de
Rive por superficie (principal y mini). No se debe mover ni compartir un canvas
entre documentos PiP. El componente acepta `fallback`, pensado para conservar
`CatDreamScene` durante carga o error, y usa WASM local del mismo paquete en vez
de solicitarlo a un CDN. Se recomienda importación diferida del componente al
activar Rive; sus dos binarios WASM pesan aproximadamente 2.3 MB cada uno.

## Cómo crear animaciones desde Codex

1. Describir la escena y sus hitos: qué debe verse al 0, 25, 50, 75 y 100 %,
   durante descanso, pausa y movimiento reducido.
2. Codex lee `animations/study-companion/AGENTS.md` y consulta `rive docs` y
   `rive schema` antes de escribir tipos, propiedades o bindings.
3. Codex modifica `scene.rml` y los recursos del proyecto independiente. El
   visor abierto con `npm run rive:preview` recompila al guardar.
4. Ejecutar `npm run rive:check`, capturar y revisar los estados representativos.
   Por ejemplo, para inspeccionar los datos actuales:

   ```powershell
   npm run rive -- animations/study-companion --data=progress=0.75 --data=cycle=3 --data=isRunning=true --advance=1 --data-dump=-
   ```

5. Con el diseño elegido, exportar con `npm run rive:export`, conectar el
   componente en una vista de prueba y comprobarlo con el reloj real. Validar
   carga, reinicios, transición, movimiento reducido, móvil, mini y PiP antes
   de activar la nueva escena en la página principal.
6. Añadir GSAP a elementos DOM concretos usando `useGSAP`/`useProgressTimeline`,
   con scope y limpieza al desmontar. No animar simultáneamente la misma
   propiedad con CSS, Framer Motion y GSAP.

Este scaffold usa únicamente RML y no necesita login. Si posteriormente se
añaden scripts Luau o AnimaScript, el `.riv` destinado al runtime web necesita
una compilación firmada con `rive login` y `--publish`. El comando de exportación
actual detecta esos archivos y se detiene: no publica automáticamente. `rive push`
y `--publish=web` subirían contenido a Rive y no forman parte de esta configuración.

## Comprobaciones y límites

- CLI 1.8.0 instalada; fuentes verificadas e inspeccionadas sin problemas.
- `.riv` compilado y exportado (453 bytes); render nativo de 500×500 revisado.
- Live Link inicia, observa la carpeta y compila en el puerto 9640; se cerró tras
  la comprobación. El visor nativo queda disponible mediante su comando.
- Se comprobaron los siete campos mediante `--data-dump` en estudio y descanso,
  incluidos progreso 0.75/0.5 y booleanos invertidos.
- Compilación independiente de React, GSAP y ambos WASM correcta.
- 19 tests del reloj, recorrido, snapshot y contrato Rive aprobados; `npm run build` correcto.
- `npm run lint` conserva dos avisos anteriores de Fast Refresh en
  `TimerDisplay.jsx` y `TimerContext.jsx`; el módulo nuevo no produce avisos.
- `npm audit fix` actualizó herramientas compatibles del lockfile, incluidas
  Vite 8.3.5 y PostCSS 8.5.32. La auditoría terminó con 0 vulnerabilidades.
- Queda pendiente la validación visual del componente Rive en navegador y PiP
  cuando exista la animación. Ahora no está montado y no reemplaza la escena actual.
- La app principal carga en el navegador sin errores de consola y Vite sirve
  el `.riv` exportado completo (453 bytes) en `/animations/study-companion.riv`.

## Referencias oficiales

- [Rive CLI: primeros pasos](https://rive.app/docs/cli/getting-started)
- [Rive: integración React](https://rive.app/docs/runtimes/react/react)
- [Rive: parámetros y primer frame](https://rive.app/docs/runtimes/react/parameters-and-return-values)
- [Rive: carga de WASM](https://rive.app/docs/runtimes/web/preloading-wasm)
- [GSAP con React](https://gsap.com/resources/React/)
- [Catálogo de skills](https://github.com/openai/skills)
- [Frontend App Builder](https://github.com/openai/plugins/tree/main/plugins/build-web-apps/skills/frontend-app-builder)
