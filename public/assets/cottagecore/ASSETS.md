# Cottagecore illustration assets

Generated with the built-in `image_gen` tool on 2026-10-27 for Pomodoro Love.
The original UI concept was used only as a stylistic reference; none of the UI
concept was cropped into production imagery.

| Asset | Dimensions | Format | Purpose |
| --- | --- | --- | --- |
| `garden-base.png` | 1536 × 1024 | PNG, opaque | Countryside/cottage backdrop; sparse foreground for growth layers |
| `wildflower-cluster.png` | 1024 × 1536 | PNG, RGBA | Transparent mature flower clump for independently controlled growth |
| `tea-rest.png` | 1536 × 1024 | PNG, RGBA | Transparent resting cat, botanical teacup and book for break mode |

Exact generation prompts are in the adjacent `.prompt.txt` files. Flower and
rest cutout transparency was checked using the PNG alpha channel, including
fully transparent corner pixels. No recoloring, raster cropping or resizing
was used after generation.

## Lossless delivery versions

The corresponding `.webp` files were encoded with the locally bundled Pillow
12.3.0 / WebP encoder using `lossless=True`, `exact=True`, `quality=100`,
`method=6`. Each decoded WebP was compared byte-for-byte against its source
PNG after conversion to RGBA: dimensions, every RGB value, and every alpha
value are identical, including transparent pixels. Original PNGs are retained in `docs/design/source-assets/`, outside the public build.

| Delivery file | PNG source bytes | WebP bytes | Reduction |
| --- | ---: | ---: | ---: |
| `garden-base.webp` | 3,706,714 | 2,529,160 | 31.77% |
| `wildflower-cluster.webp` | 3,202,092 | 2,249,616 | 29.75% |
| `tea-rest.webp` | 2,288,939 | 1,530,248 | 33.15% |

This changes packaging only, not artwork or image content. No new dependencies
were installed for the conversion.

Reference concept:
`C:\Users\fabia\.codex\generated_images\01a17603-af6a-7b30-9963-f98e750186e6\exec-6e3ccbaa-0f49-42d9-9a4c-549ea751c892.png`

Original generated source files remain in Codex's generated-image folder. The
application must use these workspace copies, not the original absolute paths.
