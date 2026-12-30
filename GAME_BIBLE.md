# Wave Lord's Worlds — Game Bible

## Core Concept
A living, breathing ASCII storybook sealed in deep indigo leather and gold foil. Each chapter opens a new world rendered top-to-bottom in real time as glowing monochrome-and-gold characters over rich procedural artwork.

## Kanji Meaning Note
- **波 (Nami)** = **WAVE** (NOT wolves).
- **狼 (Ōkami)** = Wolf.
- **影 (Kage)** = Shadow (the protagonist's name and lantern seal).

The cover displays a huge gold **波** with subtle shimmer and the label `NAMI - WAVE`, sealed with a crimson wax circle stamped with white **波**.

## Characters

### Kage (影)
- **Silhouette:** Clean ink figure (`#05040f`), elliptical head, tilted topknot with trailing ribbon, two crossed katanas behind the back.
- **Signature Feature:** A flowing silk-and-water cape streaming from his shoulder into the world below (`capePoint()` cubic bezier curve with tapered line widths and 1px silk highlight).
- **Cozy Side:** In peaceful chapters (Ch 1 Temple, Ch 4 Cozy Castle), Kage sits with an open book, turns pages every 8 seconds, and sips steaming tea every 15 seconds.

### Kiku (菊)
- **Role:** Gentle spirit companion who appears in quiet/festival chapters (Ch 4 Cozy Castle Inside, Ch 7 Lantern Festival).
- **Silhouette:** Soft translucent cream-blue spirit glow with a small hair ornament and calm floating bob.

### The Snow Wolf
- **Role:** Silent winter guardian watching peacefully by a frosted pine in Ch 8 Snow Village.

## Book Physics & Transitions
- **Cover:** Deep indigo leather (`#1a1f52`) with subtle pre-rendered leather grain, gold double border, gold wave trim, shimmering gold `波`, `NAMI - WAVE`, `WAVE LORD'S WORLDS`, `The Living Book`, crimson wax seal with white `波`, and a swaying gold bookmark ribbon.
- **Opening:** Preserves the exact `leaf()`, `sheet()`, `binding()`, and `pages()` perspective math while framed wide (~85% width).
- **Chapter Switch:** A smooth book **turn** + 0.5s ink fade (never a harsh flip), followed by a top-to-bottom living render reveal.

## Water Clamping Law
- Base ocean/wave layers in Ch 1 (and river layers in Ch 7) are **strictly clipped to `y >= 690`** (bottom ~25% of the 720×900 scene).
- Water may **never** rise into the temple window or cover Kage.
- Kage's cape waterfall is drawn independently and flows cleanly from the window (`y=456`) down to the stone plinth/waves (`y=808`).

## Source Privacy Rule
- Real source code is **never** displayed inside the game UI.
- The bottom terminal panel shows a decorative fake code ticker (`> rendering wave...`, `> lighting lanterns...`, etc.) with a typing effect and a `[</> CODE: OFF]` toggle. When toggled ON, it displays `"Source hidden - Wave Lord's Worlds"`.

## 5 Graphics Rules (Matching High-Craft ASCII Quality)
1. **Strong Silhouettes First:** Every landmark (temple roof, katana, whale, torii, palm) must read clearly at 90 ASCII columns from across the room.
2. **Strict 5-Color Palette:** Pick 1 dark ground, 1 mid tone, 1 secondary accent, 1 warm focal highlight (usually gold/amber), and 1 crisp cream/white rim. Avoid muddy grays.
3. **Zero Gradients in the Loop:** Stamp pre-rendered glow sprites (`small`, `medium`, `large`, `core`), shadow ellipses, vignette, and leather grain. Never call `createRadialGradient` per frame.
4. **Boost Focal Gold:** In the ASCII color quantization pass, gently lift the amber/gold channel on lantern and trim pixels so gold gleams instead of turning brown.
5. **Atmospheric Layers & Parallax:** Separate sky stars (slow), architecture (medium), foreground weather/lanterns (fast), and a soft top/edge vignette for film depth.
