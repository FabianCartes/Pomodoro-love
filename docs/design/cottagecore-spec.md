# Dirección cottagecore

Concepto de trabajo: `cottagecore-concept.png`, generado con image_gen integrado.
El usuario autoriza dirección creativa y ejecución completa sin una aprobación intermedia.

## Sistema visual

- Fondo marfil cálido #f6f0e3, tinta oliva #34391f, salvia #666d43, línea madera #b3a18a, terracota #ad7358.
- Serif Cormorant Garamond para marca, titular, reloj y notas; DM Sans para controles.
- Cabecera contenida con marca botánica, modo mini, movimiento y tema. Separador fino.
- Titular principal de dos líneas: «Todo florece / a su tiempo.»; nota lateral «Un momento para ti. / Un jardín que crece contigo.».
- Un marco panorámico integra el reloj a la izquierda con ilustración a la derecha; se funden mediante papel/máscara en el borde, sin velo sobre la ilustración.
- Tabs de modos subrayadas, reloj grande, información de ciclo completa, botón oliva Comenzar y controles de reinicio/mini.
- Progreso debajo de la escena, label de etapa y porcentaje. Franja de configuración abierta, separada por líneas: ritmo, presets, ciclos y movimiento.
- Pie con duración de enfoque/descanso y «Las cosas bonitas necesitan tiempo.».
- Tema noche: bosque oliva profundo, papel tostado oscuro y tinta marfil. No cambia la composición.
- Móvil: conserva el orden; reloj arriba de jardín, configuración en filas, controles de al menos 40 px y sin desplazamiento horizontal.

## Iconos y contenido permitido

Marca Sprout de trazo fino, PictureInPicture2, Waves (movimiento), Moon/Sun, Play/Pause, RotateCcw; siempre con nombres accesibles. Hitos botánicos/hojas en la franja de progreso. Los tres modos, presets, configuraciones, estado, centésimas, ciclos e información de descanso siguen disponibles.

## Variaciones funcionales intencionadas respecto al mockup

- El botón auxiliar junto al reinicio conserva el modo mini (en el concepto parece un icono de ajustes).
- La marca usa un icono botánico legible y coherente con los controles.
- El jardín empieza sin flores abiertas y llega al aspecto exuberante al completar; el concepto muestra flores desde 0 %.
- Se conservan campos personalizados, ayudas de duración bloqueada, controles de descanso y PiP, que sólo aparecen en sus estados correspondientes.
- No se muestran porcentajes inventados en cronómetro: ∞ y escena en reposo.
- «Tiempo de enfoque» y ciclo mantienen la información existente, aunque se ajuste su jerarquía.

## Movimiento

GSAP por capas: reloj como fuente de verdad, timeline pausada cuyo progreso se busca en cada actualización. Plantas desplegadas por etapas, mariposas/vapor independientes y leves. Movimiento reducido conserva la pose. En descanso se conserva el jardín completo; al nuevo ciclo se reinicia. Ningún efecto envía eventos al motor temporal.
