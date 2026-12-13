# Bosque de cuento · revisión ilustrada

Referencia de pantalla completa: `woodland-concept.png` (1536 × 1024), generada con image_gen a partir de la pantalla anterior y las referencias de dibujo del usuario. La petición actual autoriza rehacer presentación y animación; se conserva el contrato funcional del reloj.

## Dirección y composición

Un claro del bosque ocupa toda la página, con papel crema despejado a la izquierda y vegetación dibujada a la derecha. Árbol lateral, dosel de hojas y suelo ilustrado conectan cabecera, reloj y configuración. Sin marco panorámico rectangular. Ilustración de gouache con líneas café visibles, colores planos orgánicos y personajes de cuento; se abandona el paisaje realista.

- Fondo crema #f7efd9, salvia #dce5ce, tinta bosque #344638, musgo #61734b, café de contorno #65513e, naranja #ce8052.
- Cabecera x10–93 %, 90 px de alto. Marca, modo mini, movimiento y tema.
- Titular a la izquierda desde y140: «Un ratito para ti,» / «un bosque por descubrir.». Serif cálida Cormorant Garamond, segundo renglón en cursiva.
- Modos sobre reloj, información de enfoque/ciclo y controles existentes. Reloj alrededor de 140 px en escritorio; interfaz sans legible.
- Protagonistas en la mitad derecha: gato crema, setas expresivas y plantas animadas en Rive sobre tronco musgoso. Un SVG puede acompañar flora/recorrido, pero no sustituye al protagonista.
- Progreso como rama orgánica con hitos de semilla/brote/seta/flor/luciérnaga, etapa y porcentaje reales.
- Configuración en una sola franja de papel abierta en la parte inferior. Presets, ciclos y movimiento completos; campos personalizados aparecen cuando corresponde.
- Nota «A tu ritmo. Todo lo demás puede esperar.» y pie «Cada pequeño momento hace crecer algo bonito.».

## Movimiento e integración

Rive real, exportado de RML sin scripts: respiración, parpadeo, cola y pequeños movimientos de personajes. Sus estados/plantas reciben progreso normalizado. GSAP anima dosel, hojas, mariposas, luz y crecimiento adicional; el ambiente se aprecia desde reposo, mientras el avance principal depende exclusivamente del reloj. El interruptor y prefers-reduced-motion detienen movimiento decorativo y conservan la pose.

El progreso de descanso mantiene el bosque completo. El siguiente estudio vuelve a cero. Cronómetro no presenta porcentaje ficticio. Cada superficie usa su instancia independiente, con el mismo estado del reloj.

## Variaciones funcionales justificadas

Se conservan el botón mini junto al reinicio, los textos completos de fase/ciclo, los campos personalizados, las ayudas de edición y los controles de descanso/PiP aunque el concepto sólo muestre el estado predeterminado. La progresión arranca con bosque tranquilo y poco poblado; el concepto representa una composición florecida para comunicar el estilo. Rive usa contornos vectoriales dibujados frente a la textura pintada de la referencia, para permitir articulación real y progresión reversible.

En móvil el reloj precede al escenario; la cabecera y configuración conservan controles, el fondo se reencuadra y el tronco/los personajes mantienen tamaño suficiente.
