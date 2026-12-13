# Pomodoro Love · Un bosque por descubrir

Versión experimental en `codex/pruebas`. Una experiencia cottagecore dibujada,
con un claro del bosque como fondo de toda la página, un gato y setas animados,
hojas, mariposas y luciérnagas. Los tiempos y las reglas del Pomodoro conservan
el motor anterior.

## Funciones

- Cronómetro con centésimas, pausa, continuación y reinicio.
- Temporizador con presets de 1, 5, 10, 15 y 25 minutos y duración personalizada de 1–180 minutos.
- Plan de estudio 15/5, 30/10 o personalizado: estudio 1–180 min y descanso 1–60 min.
- Ciclos 2, 3, 4 o infinitos; cambio automático entre enfoque y descanso.
- Información completa de fase/ciclo, progreso real y una ruta botánica con hitos.
- Descanso con sus propios movimientos de personajes, respiración, reloj y controles.
- Temas claro/nocturno y diseño adaptable desde 320 px.
- Modo mini sincronizado y Document Picture-in-Picture en navegadores compatibles.
- Interruptor global de movimiento y «Bosque animado» en el plan. La preferencia
  `prefers-reduced-motion` se atiende también si cambia con la página abierta.
- Fechas límite reales para recuperar el avance al volver de segundo plano.

Los tiempos se editan en pausa. La sesión y los ajustes siguen en memoria;
recargar los reinicia. PiP requiere soporte del navegador y HTTPS o localhost.
La página principal debe permanecer abierta.

## Animación activa: Rive + GSAP

**Rive sí se utiliza en esta versión.** El archivo de producción
[`study-companion.riv`](public/animations/study-companion.riv) se construye con
RML en [`animations/study-companion`](animations/study-companion/). Contiene
el gato, sus rasgos articulados, setas y cuatro grupos de plantas. Tiene
animaciones distintas para reposo, enfoque, descanso e inmovilidad: respiración,
parpadeo, cola, orejas y balanceo. No contiene scripts ni requiere publicar nada
en una cuenta Rive.

El campo `progress` de Data Binding recibe un valor entre 0 y 1. Sus conversores
de rango despliegan las plantas en cuatro intervalos, completados al 25, 50, 75
y 100 %. La misma pose corresponde al mismo porcentaje, independientemente de
que el estudio dure 15, 25, 45, 60 o 180 minutos. El reloj existente es la única
fuente de avance. Pausar, reiniciar y cambiar de fase actualizan esa pose; el
descanso conserva el bosque completo y el siguiente estudio empieza a cero.
El cronómetro muestra un bosque tranquilo sin una meta de duración ficticia.

GSAP controla el viento, hojas que caen, vuelos y alas de mariposas, luz,
luciérnagas y la celebración. La vegetación tiene tallos articulados, hojas con
pivote y pétalos que se abren en 22 intervalos solapados. Los tallos se dibujan
mediante curvas parciales; no se estira una imagen de la planta completa.
`BotanicalCanvas` compone pequeños trazos vectoriales cacheados en un lienzo
por capa para evitar miles de escrituras SVG por fotograma. El progreso visual
se interpola entre muestras reales; pausa, reinicio y cambio de fase son exactos.
Cada superficie tiene su propia instancia Rive y comparte el estado temporal.
El gato, las setas, las sombras y el tronco comparten coordenadas y proporción.

Las transiciones mantienen los 3,5 segundos del motor: entran helechos vivos
desde los bordes y una semilla se transforma en hoja con MorphSVG. No usan las
imágenes comprimidas de dosel y suelo de la versión anterior. Rive suma 30
articulaciones de hojas y flores en sus cuatro estados.

El módulo Rive se carga de forma diferida para priorizar los controles. WASM y
su alternativa proceden de la instalación local y se incluyen en la compilación.
Hay pósteres transparentes de las cinco etapas, capturados del canvas real,
para la carga y el fallback; un fallo de Rive muestra un aviso visible.

## Desarrollo

```sh
npm ci
npm run dev
npm test
npm run lint
npm run build
npm run preview
```

React 19, Vite, GSAP/@gsap/react, Rive React WebGL2, Framer Motion, Lucide y CSS.
El motor está separado de la presentación. El [baseline funcional](docs/cottagecore-functional-baseline.md)
registra las funciones conservadas. La [dirección del bosque](docs/design/woodland-spec.md)
y el [informe del bosque vivo](docs/design/living-woodland-validation.md) documentan esta versión.

## Recursos originales y locales

El fondo distante activo, `living-backplate.webp`, se generó con `image_gen`
integrado y se empaquetó como WebP lossless. El primer plano usa el dibujo
vectorial articulado del proyecto, sin deformar el fondo. Los recursos anteriores
se conservan como historial. Originales y procedencia están en
[`docs/design/woodland-sources`](docs/design/woodland-sources/ASSETS.md).
Las referencias del usuario orientan el estilo; sus imágenes no se incrustan
en la aplicación. Cormorant Garamond, DM Sans y sus licencias OFL son locales.

## Ver toda la evolución

Con Vite activo, abre [la demostración del bosque](http://127.0.0.1:5173/preview/journey.html).
Permite elegir 0/25/50/75/100 %, reproducir el recorrido en 20 segundos, pausar,
reanudar y comparar principal/mini, movimiento, noche y descanso. Incluye botones
para ver la transición a descanso y la vuelta al estudio. Es una ruta
de desarrollo independiente: no modifica el temporizador y no se incluye como
entrada de producción.

## Editar la escena Rive desde Codex

Lee primero `animations/study-companion/AGENTS.md`. Usa `rive docs` y
`rive schema` para consultar tipos RML, luego verifica y exporta:

```sh
npm run rive:check
npm run rive:preview
npm run rive:export
npm run animation:check
```

La [guía del entorno](docs/animation-environment.md) conserva los detalles de
instalación, CLI, exportación y contrato de los siete campos de Data Binding.
La preparación inicial sin arte descrita allí ha sido sustituida por la escena
vectorial activa de esta revisión. No se usa `rive push` para previsualizar.
