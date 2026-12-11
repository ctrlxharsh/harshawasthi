# Semantic image steganography assets

Generated using the built-in imagegen tool. These are conceptual illustrations, not project screenshots or measured evaluation results.

## Cover
Use case: stylized-concept
Asset type: research portfolio project cover, landscape 1536 x 1024
Primary request: A refined editorial scientific illustration for "Semantic image steganography": the same detailed landscape photograph of a mountain lake is split into sixteen precisely aligned 4 by 4 square tiles. Some tiles lift gently in a subtle exploded perspective to reveal fine cyan feature vectors and tiny binary payload traces beneath the photographic surface. It communicates hidden information in learned visual features, with the image appearance preserved. One clean composition, plenty of breathing room.
Style: premium technical research illustration, crisp photographic tiles, fine blueprint-like lines, restrained and credible, no UI dashboard.
Color palette: deep midnight navy background, glacier blue and pale cyan highlights, natural muted mountain and lake colors.
Constraints: no text, no letters, no numerals, no charts or performance claims, no padlocks, no watermarks; all sixteen tiles in one 4 by 4 image grid, no extra grids. This is a conceptual illustration, not experimental output.

## Encoding and recovery
Use case: infographic-diagram
Asset type: readable research portfolio architecture diagram, landscape 1536 x 1024
Primary request: Create a precise conceptual end-to-end architecture diagram for semantic image steganography. This is a scientific pipeline illustration, not experimental results.
Style: clean editorial vector-like infographic on pale ice white, navy sans serif text, thin navy arrows, restrained cyan panels, generous spacing, large readable labels, no clutter.
Title verbatim: "Semantic image steganography"
Subtitle verbatim: "Payload encoding and recovery"
Layout: three clearly separated horizontal rows, each left to right, with exactly these labeled boxes and arrows.
Row 1 heading "PREPARE PAYLOAD"; boxes "Message" → "tiktoken + Brotli" → "Per-tile BCH(63, k)" → "Encoded bits".
Row 2 heading "EMBED"; boxes "1024 × 1024 cover" → "4 × 4 tiles" → "DINOv2-guided embedding" → "Stego image". Inside the third box add smaller line "ViT-L/14 · CLS features". Include an arrow from the row 1 Encoded bits box into the embedding box, with a simple clear routed connector that does not pass through any box. Use a small mountain-lake thumbnail and one 4 by 4 tiled thumbnail for the first two boxes.
Row 3 heading "RECOVER"; boxes "Received image" → "DINOv2 feature readout" → "BCH correction" → "Decompress + recover".
Connect "Stego image" to "Received image" by one routed connector at the margin, labeled "JPEG channel".
Footer verbatim: "Conceptual architecture · up to 1,024 embedded bits"
Constraints: no accuracy percentages, no graphs, no unsupported architecture internals, no extra stages, no repeated boxes. Arrows must have clear direction. Each row reads left to right; no arrows implying the payload is hidden by changing feature data without changing the cover image. All text correctly spelled, large and legible.

## Robustness loop


## Résumé entry

**LSS Stegnography (Latent Space Stegnography) | DINOv2, DiffJPEG, BCH, Streamlit**

- Built a DINOv2 ViT-L/14 steganography pipeline embedding up to 1,024 bits in 1024 × 1024 images with a 4 × 4 tiled layout.
- Improved JPEG resilience down to Quality 40 using EOT, multi-quality DiffJPEG and an 8-bit straight-through estimator.
- Combined BCH error correction, tiktoken/Brotli compression and texture/luminance masking with cosine edge feathering.
- Developed an interactive Streamlit demo and automated evaluation of bit accuracy against image-quality degradation.

## Import only this project

```sh
SANITY_IMPORT_IDS=project-semantic-steganography npm run import-content
```

The importer uploads local cover/gallery images to Sanity and creates only missing documents. Repeating the command preserves existing content.

