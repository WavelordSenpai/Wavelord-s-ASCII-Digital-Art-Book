# Wave Lord's Worlds — 365 Worlds Plan

> **Big Vision:** 365 living ASCII worlds — one for every day of the year, like an endless advent calendar inside The Living Book.
> **Strategy:** Perfect the first 10 worlds at 60 FPS first, then scale smoothly using the copy-paste world template.

**Inspiration Credit:** Inspired by the ASCII art technique of kodakku.ascii - all art, characters, and story are original Wave Lord's Worlds.

---

## Performance Budget (Every World)
- Target FPS: **60 FPS** (`16.6ms` cap)
- Default ASCII density: **120 cols** (auto-scales down by 20 when FPS < 40)
- Max particles per world: **120**
- Glow calls: **Pre-rendered sprites only** (`S / M / L / core`), zero gradients in render loop
- Water clipping: Any base water/river strictly clipped below `y = 690`

---

## Chapter 0 — Prologue: The Globe of Worlds
- **Palette:** `#0b0d24`, `#1d3f93`, `#4f82ea`, `#ffc766`, `#e9e4d4`
- **Main Character:** Orbiting miniature silhouette marks of the worlds (pagoda, pine, wave, dune, castle)
- **Background Animations:** Rotating meridian grid, drifting world beacons, orbital ink rings
- **Weather / Light:** Deep cosmic starfield with golden cross-sparkle stars & slow zoom into the Living Book
- **Dialogue:** *"Every ink drop holds a tide. Every page, a living world."*
- **Functions:** `prologueGlobe()`, `drawMiniIcons()`, `orbitRings()`, `starfield()`

---

## First 10 Handcrafted Worlds

### World 1 — The Wave Temple
- **Title:** The Wave Temple
- **Palette:** `#0b0d24` (night), `#2f62d9` (wave), `#5a3d4a` (temple wood), `#ffc766` (gold glow), `#e9e4d4` (foam/stars)
- **Main Character Action:** Kage sits cozily in the arched gold window, reading a book (page turns every 8s), sipping steaming tea (every 15s), with crossed katanas and flowing silk cape waterfall
- **3 Background Animations:** Twinkling 1/2/3px night stars, curling wave crests with foam claws & lantern reflections (clamped `y >= 690`), floating `影`/`波` lanterns drifting upward
- **Weather / Light Effect:** Warm amber double-layered lantern glow + rising tea steam + gentle parallax depth
- **Dialogue Line:** *"Between ink and tide, even the Wave Lord pauses for warm tea."*
- **Functions:** `binding()`, `pages()`, `temple()`, `roof()`, `wave()`, `curl()`, `figureCozy()`, `cape()`, `capePoint()`, `lantern()`, `stars()`

### World 2 — Neo Kyoto Cyberpunk
- **Title:** Neo Kyoto Cyberpunk
- **Palette:** `#08091a` (midnight alley), `#182042` (tower slate), `#00e5ff` (cyan neon), `#ff3c96` (magenta neon), `#ffc766` (lantern gold)
- **Main Character Action:** Kage stands under glowing eaves in a neon-trimmed trench coat, hand resting on his katana hilt, coat hem swaying
- **3 Background Animations:** Flying cars cruising sky lanes with light trails, pedestrians walking with umbrellas, flickering vertical neon kanji signs (`波`, `麺`, `影`) + rising noodle cart steam
- **Weather / Light Effect:** Slanted diagonal neon rain with wet-street reflections
- **Dialogue Line:** *"Neon replaces lantern flame, yet the rain still hums the old song."*
- **Functions:** `neoSkyline()`, `neonSigns()`, `flyingCars()`, `noodleCart()`, `umbrellas()`, `cyberKage()`, `neonRain()`

### World 3 — Castle Siege
- **Title:** Castle Siege
- **Palette:** `#130a14` (smoke night), `#3a252c` (fortress stone), `#b83227` (war banner), `#ff8c33` (fire/embers), `#ffc766` (arrow sparks)
- **Main Character Action:** Kage stands on the upper rampart silhouette raising his blade against the volley
- **3 Background Animations:** Arcing catapult boulders with impact puffs, marching silhouetted spearmen, fluttering crimson war banners along the wall
- **Weather / Light Effect:** Flaming arrow volley streaks & rising orange embers
- **Dialogue Line:** *"Iron cracks and timbers fall, but the crest on the wall endures."*
- **Functions:** `siegeCastle()`, `catapults()`, `flamingArrows()`, `soldiers()`, `banners()`, `embers()`

### World 4 — Cozy Castle Inside
- **Title:** Cozy Castle Inside
- **Palette:** `#160f19` (hearth shadow), `#4a2e28` (timber beams), `#2b3d66` (rain window), `#ff9d3b` (fireplace amber), `#e9e4d4` (ghost cream)
- **Main Character Action:** Kage sits beside the stone fireplace reusing the cozy reading/page-turn/tea-sip animation
- **3 Background Animations:** Crackling dancing hearth flames, Kiku the translucent spirit floating gently near the bookshelf, sleeping cat breathing softly on the rug
- **Weather / Light Effect:** Raindrops streaking down the arched castle window + warm firelight pulse across the room
- **Dialogue Line:** *"Let the storm knock on the glass; Kiku, the cat, and the kettle stay warm."*
- **Functions:** `hearthRoom()`, `fireplace()`, `kikuGhost()`, `sleepingCat()`, `windowRain()`, `figureCozy()`

### World 5 — Underwater World
- **Title:** Underwater World
- **Palette:** `#041526` (abyss), `#0a3b5c` (deep sea), `#1fa2b8` (biolum cyan), `#ffc766` (diver lantern), `#b8f2ff` (bubbles)
- **Main Character Action:** Diver Kage drifts gently above the sunken shrine holding a glowing amber lantern
- **3 Background Animations:** Massive whale gliding smoothly across the mid-ground, synchronized shimmering fish schools, pulsing translucent jellyfish
- **Weather / Light Effect:** Drifting sunbeams/caustics from the surface + rising bubble streams
- **Dialogue Line:** *"Beneath the wave lies the first temple, quiet as a held breath."*
- **Functions:** `underwaterBg()`, `sunkenTemple()`, `whale()`, `fishSchool()`, `jellyfish()`, `bubbles()`, `diverKage()`

### World 6 — The Void / Shadow Kage
- **Title:** The Void
- **Palette:** `#030308` (void), `#141226` (ink mist), `#463869` (deep violet), `#ffc766` (immortal lantern), `#e9e4d4` (chalk ink)
- **Main Character Action:** Shadow Kage hovers in stillness with an ink-ribbon cape drifting weightlessly
- **3 Background Animations:** Giant breathing calligraphic kanji `影` in the void, swirling floating ink droplets, sweeping brush arcs orbiting the center
- **Weather / Light Effect:** One eternal amber lantern hovering beside Kage that never extinguishes
- **Dialogue Line:** *"When every star goes dark, remember which lantern refuses to die."*
- **Functions:** `voidInk()`, `shadowKanji()`, `inkDrops()`, `shadowKage()`, `eternalLantern()`

### World 7 — The Lantern Festival
- **Title:** The Lantern Festival
- **Palette:** `#130b24` (festival dusk), `#36204f` (violet haze), `#ff6f3c` (vermilion), `#ffc766` (lantern gold), `#fff2c2` (firework spark)
- **Main Character Action:** Kage and Kiku ride together in a wooden river boat, looking up at the sky
- **3 Background Animations:** Layered sky lanterns ascending in warm waves, blooming radial ASCII fireworks, rippling gold reflections on the river (clamped `y >= 690`)
- **Weather / Light Effect:** Warm golden dusk haze & shimmering water sparkles
- **Dialogue Line:** *"Tonight every wish floats upward, and the river keeps a mirror of them all."*
- **Functions:** `festivalSky()`, `fireworks()`, `festivalLanterns()`, `riverReflections()`, `boatKageKiku()`

### World 8 — Snow Village
- **Title:** Snow Village
- **Palette:** `#0b162c` (winter night), `#21395c` (snow shadow), `#8fb4d9` (moon frost), `#ffc766` (window warmth), `#f0f5ff` (fresh snow)
- **Main Character Action:** Kage walks slowly across the snow path holding a glowing lantern, leaving fading footprints behind
- **3 Background Animations:** Warm flickering cottage windows in tiny snow-capped roofs, gentle smoke curls from chimneys, a quiet snow wolf sitting peacefully by a frosted pine (tail gently wagging)
- **Weather / Light Effect:** Softly drifting parallax snowflakes at three speeds
- **Dialogue Line:** *"Each footprint fades before dawn, yet the wolf remembers the lantern."*
- **Functions:** `snowVillage()`, `cottages()`, `pines()`, `snowWolf()`, `walkerKage()`, `snowfall()`

### World 9 — Desert Oasis
- **Title:** Desert Oasis
- **Palette:** `#2d1228` (dusk plum), `#8c3b4a` (dusty pink), `#d96f32` (sunset orange), `#ffc766` (sun gold), `#1f7a8c` (oasis pool)
- **Main Character Action:** Kage sits meditating cross-legged atop the foreground sand dune, cape resting in the sand
- **3 Background Animations:** Swaying curved oasis palm fronds, distant camel caravan trekking slowly across the dune ridge, gentle ripples on the emerald oasis pool
- **Weather / Light Effect:** Horizontal golden heat shimmer rising off the sunlit horizon
- **Dialogue Line:** *"Stillness cools the fiercest sun; even sand listens to the wave."*
- **Functions:** `desertSunset()`, `dunes()`, `oasisPool()`, `palmTree()`, `caravan()`, `meditatingKage()`, `heatShimmer()`

### World 10 — Sky Islands
- **Title:** Sky Islands
- **Palette:** `#102a54` (upper sky), `#2b6cb0` (day azure), `#9ad1f5` (cloud mist), `#ffc766` (sunlit trim), `#f5f9ff` (cloud white)
- **Main Character Action:** Kage stands at the cliff edge of the main floating island gazing across the clouds, wind whipping his cape sideways
- **3 Background Animations:** Waterfalls spilling endlessly off floating island cliffs into the clouds, flocks of birds banking smoothly past, layered fluffy cloud banks drifting behind and below
- **Weather / Light Effect:** Bright airy sun halo & streaking high-altitude wind lines
- **Dialogue Line:** *"Where the cliffs end, the tide simply learns to fly."*
- **Functions:** `skyGradient()`, `cloudBanks()`, `floatingIslands()`, `skyWaterfalls()`, `birds()`, `edgeKage()`, `windStreaks()`

---

## Copy-Paste Template for New Worlds (11–365)

```ts
export function drawWorldXXX(ctx: DrawCtx, t: number): void {
  // TODO 1: Palette (5 hex codes: ground, mid, accent, focal gold, rim cream)
  // const PAL = { bg:'#0b0d24', mid:'#...', acc:'#...', gold:'#ffc766', rim:'#e9e4d4' };

  // TODO 2: Background & sky (use cached glow sprites, NO gradients in loop)
  ctx.g.fillStyle = '#0b0d24';
  ctx.g.fillRect(-200, -200, 1120, 1300);

  // TODO 3: 3 background animations (capped <= 120 particles total)

  // TODO 4: If world has base water/river, strictly clip to y >= 690
  // ctx.g.save(); ctx.g.beginPath(); ctx.g.rect(0, 690, 720, 210); ctx.g.clip();
  // ... water drawing ...
  // ctx.g.restore();

  // TODO 5: Main character (Kage silhouette, crossed katanas, cape/action)

  // TODO 6: Weather / light effect (rain, snow, embers, petals, wind, caustics)
}
```

### Quality Checklist Per World
- [ ] Hits 55–60 FPS at 120 ASCII cols on desktop & auto-scales smoothly on mobile
- [ ] Uses cached glow sprites only (zero `createRadialGradient` calls in render loop)
- [ ] Uses a disciplined 5-color palette with strong silhouettes
- [ ] Base water/river strictly clipped below `y = 690`
- [ ] Has 1 clear main character action, 3 background animations, 1 weather/light effect
- [ ] Includes 1 poetic dialogue line & custom fake code ticker lines
- [ ] No real source code exposed in the bottom panel

---

## Scaling Plan: Worlds 11–100 (Batches of 10)

| Batch | Worlds | Theme | Mood / Focal Element |
|-------|--------|-------|----------------------|
| 1 | 11–20 | **Four Seasons** | Sakura rain, monsoon bridge, maple shrine, solstice bell |
| 2 | 21–30 | **Mythical Beasts** | Sea serpent, kitsune alley, crane ridge, thunder dragon |
| 3 | 31–40 | **Living Cities** | Harbor docks, rooftop trams, clockwork square, night market |
| 4 | 41–50 | **Cozy Food Worlds** | Ramen stall, tea plantation, bakery attic, bento train |
| 5 | 51–60 | **Dreamscapes** | Upside-down library, mirror lake, paper moon, stairways in fog |
| 6 | 61–70 | **Elements** | Obsidian forge, bamboo windstorm, crystal cavern, lightning peak |
| 7 | 71–80 | **Echoes of History** | Great lighthouse, silk road camp, stone aqueduct, mountain pass |
| 8 | 81–90 | **Space & Stars** | Lunar torii, ringed ocean moon, comet train, nebula garden |
| 9 | 91–100 | **Mini Worlds** | Terrarium shrine, teacup island, matchbox station, lantern snowglobe |

---

## Roadmap: Worlds 101–365 (265 Daily Title Seeds)

- **101–120 (Rain & Mist):** 101 Fog Pier, 102 Umbrella Crossing, 103 Mossy Greenhouse, 104 Raindrop Bell, 105 Stone Canal, 106 Wet Alley, 107 Puddle Sky, 108 Misty Vineyard, 109 Harbor Foghorn, 110 Leaf Raft, 111 Drip Cavern, 112 Cloud Stair, 113 Storm Porch, 114 Dew Web, 115 Quiet Ferry, 116 Paper Window, 117 Grey Orchard, 118 Bridge Lantern, 119 Slate Courtyard, 120 First Sunbeam
- **121–145 (Coastal & Seas):** 121 Tidepool Shrine, 122 Coral Arch, 123 Driftwood Hut, 124 Kelp Cathedral, 125 Cliff Lighthouse, 126 Shell Cove, 127 Sea Stack, 128 Salt Flats, 129 Moon Tide, 130 Glass Beach, 131 Pearl Diver, 132 Fogged Schooner, 133 Whale Song, 134 Biolum Lagoon, 135 Storm Breakwater, 136 Harbor Bell, 137 Crane Pier, 138 Dune Fence, 139 Island Causeway, 140 Gull Cliffs, 141 Iceberg Arch, 142 Drift Lantern, 143 Sunken Gate, 144 Reef Bridge, 145 Dawn Horizon
- **146–170 (Forests & Peaks):** 146 Cedar Steps, 147 Firefly Hollow, 148 Red Torii Trail, 149 Moss Giant, 150 Hollow Oak, 151 Bamboo Flute, 152 Waterfall Rope, 153 Pine Ridge, 154 Mushroom Ring, 155 Amber Grove, 156 Fox Shrine, 157 Broken Bridge, 158 Fern Valley, 159 Stag Clearing, 160 Root Gate, 161 Eagle Nest, 162 Alpine Hut, 163 Cloud Pass, 164 Glacier Mirror, 165 Stone Cairn, 166 Charcoal Kiln, 167 Summit Tea, 168 Windmill Hill, 169 Autumn Gorge, 170 Old Watchtower
- **171–195 (Cozy Interiors):** 171 Attic Observatory, 172 Bookshop Ladder, 173 Clockmaker Bench, 174 Pottery Wheel, 175 Hearth Kitchen, 176 Conservatory Swing, 177 Vinyl Lounge, 178 Loom Room, 179 Apothecary Shelf, 180 Lighthouse Top, 181 Train Compartment, 182 Tatami Veranda, 183 Bathhouse Steam, 184 Bakery Oven, 185 Tea Room Window, 186 Tailor Loft, 187 Map Room, 188 Candle Crypt, 189 Music Conservatory, 190 Night Greenhouse, 191 Ship Cabin, 192 Glass Library, 193 Lantern Workshop, 194 Rainy Study, 195 Winter Hearth
- **196–220 (Festivals & Craft):** 196 Wind Chime Alley, 197 Kite Ridge, 198 Origami Garden, 199 Drum Tower, 200 Mask Stall, 201 Ribbon Bridge, 202 Star Wish Tree, 203 Ink Studio, 204 Paper Boat Stream, 205 Harvest Bonfire, 206 Bell Courtyard, 207 Fireworks Pier, 208 Silk Parade, 209 Candle River, 210 Bamboo Festival, 211 Lantern Arch, 212 Tea Ceremony, 213 Calligrapher Hall, 214 Fan Market, 215 Solstice Dance, 216 Mooncake Terrace, 217 Goldfish Scoop, 218 Snow Sculpture, 219 Dawn Drum, 220 New Year Bell
- **221–245 (Deserts & Canyons):** 221 Red Arch, 222 Canyon Rope, 223 Star Caravan, 224 Mirage Well, 225 Wind Obelisk, 226 Sandstone Gate, 227 Dry Harbor, 228 Sun Dial, 229 Cactus Moon, 230 Clay City, 231 Dusk Spire, 232 Amber Mesa, 233 Salt Mirror, 234 Dune Ruins, 235 Desert Train, 236 Oasis Arch, 237 Rose Valley, 238 Night Bazaar, 239 Fossil Cliff, 240 Nomad Tent, 241 Echo Canyon, 242 Painted Hills, 243 Sun Temple, 244 Dust Whirl, 245 Quiet Oasis
- **246–270 (Winter & Ice):** 246 Frozen Waterfall, 247 Aurora Ridge, 248 Ice Library, 249 Snow Train, 250 Cabin Chimney, 251 Frost Bridge, 252 Wolf Hollow, 253 Pine Lantern, 254 Blizzard Gate, 255 Hot Spring Monkey, 256 Ice Fishing, 257 Snow Temple, 258 Starry Tundra, 259 Icicle Cavern, 260 Sled Trail, 261 Frozen Pond, 262 Snow Owl, 263 Winter Harbor, 264 Candle Window, 265 Frost Garden, 266 Ice Ship, 267 Blue Glacier, 268 Solstice Fire, 269 Snowman Alley, 270 Thaw Brook
- **271–295 (Sky & Flight):** 271 Balloon Harbor, 272 Windship Dock, 273 Cloud Lighthouse, 274 Sky Train, 275 Hanging Gardens, 276 Kite Fortress, 277 Rainbow Bridge, 278 Storm Citadel, 279 Sun Sail, 280 Moon Pier, 281 Star Mill, 282 Winged Shrine, 283 Mist Archway, 284 Dawn Spire, 285 Feather Cliff, 286 Floating Market, 287 Cloud Pagoda, 288 Zephyr Wheel, 289 Twilight Balloon, 290 Heron Island, 291 Sky Waterfall II, 292 Golden Cumulus, 293 Crane Flock, 294 Floating Ruins, 295 Horizon Gate
- **296–325 (Future & Cyber):** 296 Rain Monorail, 297 Holo Koi, 298 Rooftop Bonsai, 299 Neon Bridge, 300 Vending Alley, 301 Synth Shrine, 302 Skywalk Tram, 303 Cable Forest, 304 Arcade Dawn, 305 Cyber Canal, 306 Orbital Dock, 307 Solar Greenhouse, 308 Night Ramen II, 309 Drone Lanterns, 310 Glass Spire, 311 Subway Oasis, 312 Data Garden, 313 Holo Tea, 314 Chrome Torii, 315 Rainy Billboard, 316 Elevator Clouds, 317 Cyber Bathhouse, 318 Midnight Ferry, 319 Signal Tower, 320 Neo Garden, 321 Circuit Temple, 322 Neon Snow, 323 Pixel Harbor, 324 Quantum Loom, 325 Quiet Future
- **326–365 (Myth, Void & Finale):** 326 Comet Gate, 327 Eclipse Shrine, 328 Ink Sea, 329 Paper Stars, 330 Mirror Torii, 331 Dream Whale, 332 Hourglass Valley, 333 Golden Thread, 334 Echo Lantern, 335 Void Bridge, 336 Shadow Garden, 337 Silent Clock, 338 Memory Pier, 339 Astral Tea, 340 Starry Boat, 341 Ink Waterfall, 342 Twin Moons, 343 Quiet Galaxy, 344 Dawn Loom, 345 Bookspine Mountain, 346 Page Horizon, 347 First Stroke, 348 Last Lantern, 349 Living Ink, 350 Endless Tide, 351 Hearth of Stars, 352 Kiku's Garden, 353 Wolf's Peak, 354 Wave's Cradle, 355 Amber Void, 356 Gold Leaf Sky, 357 Midnight Bookshop, 358 Whispering Waves, 359 Silver Horizon, 360 Return to Temple, 361 Winter Dawn, 362 Paper Lantern Sea, 363 Turning Page, 364 Final Ink, 365 The Year of Waves
