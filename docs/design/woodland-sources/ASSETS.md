# Woodland artwork sources and provenance

Created on 2026-10-27 with the built-in `image_gen` tool for the illustrated
woodland redesign of Pomodoro Love. These are newly generated illustrations,
not crops of the UI concept or the user's reference images.

## Art direction

Irregular visible coffee-brown outlines, organic flat sage/moss foliage,
restrained coral/orange and cream flowers, two or three primary tones per form,
and dry-gouache pigment texture. The base leaves a quiet cream area for live
controls on the left and an empty mossy log on the right for Rive characters.
There are no cats, mushrooms, butterflies, interface elements or text embedded
in these three production assets.

| Source PNG (retained here) | Delivery file in `public/assets/woodland/` | Dimensions | Source bytes | Delivery bytes |
| --- | --- | --- | ---: | ---: |
| `woodland-base.png` | `woodland-base.webp` | 1536 × 1024 | 2,604,897 | 1,861,658 |
| `woodland-canopy.png` | `woodland-canopy.webp` | 1536 × 1024 | 1,253,110 | 838,808 |
| `woodland-floor.png` | `woodland-floor.webp` | 1536 × 1024 | 1,674,135 | 1,171,298 |

The canopy and floor are genuine RGBA cutouts. The canopy is drawn along the top
with clear space below. The floor has taller foliage at the outer corners and
a low center. Size these layers independently in CSS to preserve readable UI
and clear space for the animated characters.

## Encoding verification

PNG → WebP was lossless format packaging only, using the existing bundled
Pillow 12.3.0 WebP encoder (`lossless=True`, `exact=True`, `quality=100`,
`method=6`). All three decoded WebP files have identical dimensions and
byte-for-byte identical RGBA pixels to their PNG sources, including transparent
pixel RGB. No crop, resize, recolor or artistic post-processing was performed.
No dependency was installed for encoding. Total delivery size is 3,871,764 bytes
instead of 5,532,142 bytes for PNG (approximately 30% smaller).

Exact prompts are preserved in adjacent `.prompt.txt` files.

## References used

- Approved woodland UI concept:
  `C:\Users\fabia\.codex\generated_images\01a17603-af6a-7b30-9963-f98e750186e6\exec-941b2730-3acb-42a6-bf47-76e2c2a5b02c.png`
- User's drawing references: `codex-clipboard-e7241b10-d8df-420a-ab17-a2082f94686e.png`
  and `codex-clipboard-85eb63a6-6fc5-430f-9668-7c6087279e07.png` in the user's
  local Temp folder. These guided contour, brushwork and palette rather than
  supplying copied UI or character pixels.

Generated originals remain in Codex's generated-image directory. The app uses
the relative delivery files in `public/`; none of these local reference paths
is an application dependency.

## Living woodland revision — 29 October 2026

The active background is now `living-backplate.png` →
`public/assets/woodland/living-backplate.webp` (1536 × 1024, lossless, 1,712,784 bytes).
It was generated with built-in ImageGen from the new composition reference
`docs/design/living-woodland-concept.png`. Its exact prompt is in
`living-backplate.prompt.txt`.

This backplate contains distant trees and a clearing only. Foreground leaves,
flowers, canopy, log and characters are separate original articulated artwork.
The old canopy/floor rasters remain as historical assets and are not used by
the active scene or transitions. The five companion-stage PNGs were recaptured
from the current Rive canvas after adjusting the rig's size and footing.

New concept generation source:
`C:\Users\fabia\.codex\generated_images\01a17603-af6a-7b30-9963-f98e750186e6\exec-6078c11e-c6ee-4c0e-908f-6ee6cbb24b0e.png`.
New backplate generation source:
`C:\Users\fabia\.codex\generated_images\01a17603-af6a-7b30-9963-f98e750186e6\exec-21c138bd-20f2-4389-8e7b-a24caa9d4764.png`.
