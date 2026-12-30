# AI Learnings — Performance & Craft Notes

## Why the Original Felt Choppy (and How We Fixed It)
1. **32ms frame cap vs 16ms:** The original build effectively stalled near 30 FPS when capped higher. Moving to `1000 / CONFIG.targetFPS` (60 FPS) unlocked buttery motion.
2. **Per-frame radial gradients:** Creating `createRadialGradient()` inside `glow()` and `lantern()` was the #1 CPU killer. Replacing it with **4 pre-rendered sprites** (`glowSmall`, `glowMedium`, `glowLarge`, `glowCore`) cut draw time dramatically while actually making the glow richer by layering a white-hot core over a soft amber halo.
3. **Unchecked pixel cost at high density:** Defaulting `asciiCols` to `120` (instead of 140), adding auto-quality (dropping cols by 20 if FPS < 40), and skipping every second ASCII row under heavy load keeps phones smooth without sacrificing the art.

## Visual Enhancements Without Changing Claude's Shapes
- **Layered Glow:** Small hot white-yellow core + large soft amber halo on lanterns and fireplace flames.
- **Shadow Sprites & Parallax:** Pre-rendered soft black ellipse shadow stamped beneath the temple, Kage, and lanterns; sky stars scroll slowly, architecture moderately, foreground lanterns faster.
- **Water Detail & Clamping:** Base waves and river reflections are strictly clipped to `y >= 690` so water can never bleed up through Kage's window. Added white foam crest glints, twinkling water sparkles, and subtle vertical amber lantern reflections.
- **Tapered Cape Silk:** Lines in `cape()` now taper slightly toward the hem with a delicate `1px` cream-white highlight down the center curve.
- **Smoother ASCII Ramp:** Upgraded to `' .·:;+*x%#@'` with `gamma = 0.9` and a slight warm gold channel boost so lantern trim stays luminous gold instead of turning muddy brown.
- **Film Vignette & Micro Grain:** Pre-rendered edge vignette + subtle grain shifted every 4 frames.
- **Book Cover Craft:** Subtle pre-rendered leather grain texture, double gold border, gold wave edge trim, shimmering `波`, crimson wax seal with white `波`, and a swaying gold bookmark ribbon.

## Matching High-Craft ASCII Quality (5 Rules)
1. Keep silhouettes unmistakably crisp before adding fine detail.
2. Lock every world to a disciplined 5-color palette.
3. Never call `createRadialGradient` inside the render loop — stamp sprites.
4. Boost gold slightly in the ASCII quantization pass for luminous focal points.
5. Layer depth (stars → horizon → hero → weather → vignette).

## Source Privacy
- Never print real JS function bodies (`f.toString()`) in the bottom panel. Always use the decorative fake code ticker with the `[</> CODE: OFF]` toggle.
