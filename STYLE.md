# Chain Deck Style Notes

These notes describe a reference method for a row of cards that feels like a chain pulled from the middle: one slider drives every card, each card reads the slider a little later than its neighbour, and a small per-card spring adds weight and a sparse travelling wave. Everything is plain 2D transforms on a black stage.

## What to study

- **Cards are time slices, not separate animations.** The slider position lives in a timestamped history. Card `k` aims for the slider value from `|k − pos| × 10 ms` ago. Because every card samples the same signal, the row can never fall out of order and the lag reads as one continuous movement.
- **The deck is asymmetric.** The active card is pulled out of the stack. Cards already passed spread widely in front of it (a 556 px gap before the first one); upcoming cards remain tightly stacked behind and their spacing grows quadratically with slot distance.
- **Weight comes from two springs per card.** A follow spring on the slot coordinate plus a tilt that grows with card speed; and a vertical spring on top of a sparse travelling sine wave whose amplitude follows scroll speed.
- **The wave is not a whole-row lift.** Raising the whole row as one rigid object reads as a seesaw. Letting each card undulate around the same sine wave, delayed by its own slot, reads as a rope and passes a crest down the row.
- **Labels live below the cards.** The active card's `name → 001` sits under the card, so the front stack naturally covers the name of a card that is still arriving while its `→ 004` stays visible.

## Layout geometry

All distances are base pixels at a 1728 × 1080 stage; the page scales them by `S = max(0.42, min(width / 1728, height / 1080))`.

| Name | Value | Meaning |
| --- | --- | --- |
| Row axis | `(0.894, −0.448)` | Diagonal direction, −26.6° on screen |
| Row normal | `(0.448, 0.894)` | Direction of the wave and lift offsets |
| Card size | 360 × 225 px | Base card at `S = 1`; posters are authored at 900 × 540 and scaled by 0.4 |
| Slot gaps | `62d + 5.7d²` (behind), 556 px then `112` per slot (front) | Distance along the row axis from the centre card |
| Card angle | `17.6° − 0.85d` behind; `≈ 24°` in front | Clockwise screen rotation, clamped 4°–40° |
| Card scale | `1 − 0.012d` behind; `1 + 0.17` then `+0.055` per slot in front | Front cards grow toward the bottom-left |
| Brightness | `1 − 0.085 × |d|`, floor 0.5 | Implemented as a black overlay whose opacity is `min(0.5, 0.085|d|)` |
| Label alpha | `1 − |d| / 0.78` | Fades out before a card reaches its neighbour |

`d` is a card's displaced slot coordinate, `slot − slider + spring offset`. The gap function is continuous through the centre:

```text
d ≥ 0        F(d) = 62d + 5.7d²
−1 < d < 0   F(d) = −556 · (1 − (1 + d)²)
d ≤ −1       F(d) = −556 + (d + 1) · 112
```

Position = centre + `F(d) × (0.894, −0.448)`. The active slot therefore sits near the screen centre (about 50.4% × 50.0%), while the front stack runs off the bottom-left corner and the back stack fans off the top-right.

## Delay chain and follow spring

```js
history.push({ t, p });                                 // slider sample with timestamp
card.goal = k - positionAt(now - Math.abs(k - pos) * 10); // slots
a = SPRING_W² (goal − x) − 2 SPRING_Z SPRING_W v;
```

| Constant | Value | Role |
| --- | --- | --- |
| `DELAY_MS` | 10 ms | Extra delay per slot of distance from the centre |
| `SPRING_W` | 34 rad/s | Follow-spring stiffness (about 5.4 Hz) |
| `SPRING_Z` | 0.72 | Damping ratio: a little overshoot, settles in ~0.3 s |
| `TILT_GAIN` | 0.4°/ (slot/s) | Card rotation added from its own speed |
| `MAX_TILT` | 9° | Clamp on the speed tilt |
| Drag step | 105 px per slot | Horizontal pointer travel to move one slot |
| Snap | 240 ms, ease-out cubic | Release, wheel idle and arrow keys tween the slider to the nearest integer |

Integrate with 1/120 s substeps so a slow frame cannot destabilise the spring. The slider history is trimmed after ~1.4 s.

## Travelling wave

Each card's wave target is a sine along the normal, with the card's own delayed `d` as phase position:

```text
targetLift = waveAmp × sin(d × 2π / WAVE_LEN − wavePhase)
waveAmp   += (WAVE_MAX × clamp(|velPos| / 12, 0, 1) − waveAmp) × (1 − e^(−dt / WAVE_FADE))
wavePhase += WAVE_W × dt
fy         ← spring(targetLift, LIFT_W, LIFT_Z)
```

| Constant | Value | Role |
| --- | --- | --- |
| `WAVE_LEN` | 12 slots | Wavelength; the visible row shows about one crest and one trough |
| `WAVE_MAX` | 58 px | Amplitude at full scroll speed |
| Speed gain | `/ 12` slots/s | Wave amplitude grows linearly with scroll speed; full at 12 slots/s |
| `WAVE_W` | 3.2 rad/s | Phase speed (about 6 slots/s crest travel) |
| `WAVE_FADE` / `WAVE_TAU` | 0.12 s / 0.07 s | Amplitude response and slider-velocity smoothing |
| `LIFT_W` / `LIFT_Z` | 9 rad/s / 0.5 | Per-card vertical spring; damping 0.5 gives only a light ring on release |

Measured on the live page: a 2.4 slots/s drag gives about ±7 px of vertical travel, 8.6 slots/s gives ±24 px and 14 slots/s gives ±37 px, with 58 px at full speed; 0.6 s after release the residual is under 7 px and it is < 0.5 px by 1.2 s.

## Wheel smoothing

Dragging writes straight into the slider, because a grabbed row should track the pointer one-to-one. A wheel has no continuous pointer, so raw deltas step a whole card per notch and stop dead. Instead, feed wheel events into a small velocity model:

```text
d = deltaY + deltaX            // lines × 33, pages × 300, clamp ±320
wheelVel += clamp(d × 0.015, …) capped ±6 slots/s
each frame: pos += wheelVel · dt;  wheelVel *= e^(−dt / 0.3)
when |wheelVel| < 0.08 and no wheel event for 140 ms:
    target = round(pos + sign(wheelNet) × 0.22);  tween 320 ms ease-out cubic
```

| Constant | Value | Role |
| --- | --- | --- |
| `WHEEL_GAIN` | 0.015 slots/s per delta | A 100-unit notch starts at 1.5 slots/s |
| `WHEEL_TAU` | 0.3 s | Exponential coasting constant (one notch ≈ 0.45 slot of glide) |
| `WHEEL_MAX` | 6 slots/s | Velocity cap for fast repeated notches |
| Settle | `< 0.08` slots/s, 140 ms idle | Hand over to the 320 ms snap ease |
| Direction bias | 0.22 slot | A single light notch still commits to the next card instead of snapping back |

Measured on the live page: one notch moves 0.33 → 0.42 → 1.0 slots over about 1.2 s; three quick notches add up to 2 cards; a pointer-down cancels the wheel velocity so dragging never fights inertia.

## Labels and spotlight

- Labels use the same transform as their card (including tilt and wave offset), with a 44 px bold grotesque at `S = 1`, name at local (`34, 250`) and `→ 001` at (`280, 292`) inside a 393 × 238 frame.
- The labels layer sits below every card (`z-index` 1 vs 2). Cards are ordered so front slots paint over the centre, which hides the arriving card's name behind the card in front of it, matching the reference.
- Brightness is a solid black overlay per card rather than `filter`, so text stays crisp and no compositor filter is needed.

## Palette

| Card | Id | Colour | Content |
| --- | --- | --- | --- |
| Archive | 001 | `#dfe3c9` | Sideways list: Lavin, Armani, Prada, Gucci, Loewe, Hermès, Versace, Chanel, Diesel, Dior, Fendi, Balmain |
| Typo | 002 | `#ea3302` | Centred 16-line index of tiny justified titles |
| Terminal | 003 | `#88af08` | Terminal / Index / System / Protocol, 1984, Signal / Vector / Server / Packet / Buffer |
| T3 Radio | 004 | `#e6d60b` | Two cascading rows: ● 1932 ■ SK ④ — T3 Radio → |
| Stretch | 005 | `#f393e8` | Nine-row T5 ladder whose letters spell TYPOGRAPH |
| Statement | 006 | `#84b2f3` | Five underlined lines: Objects of use, Everyday essentials, Modular systems |
| Spread | 007 | `#e30000` | Two pixel-dot clusters, sideways micro type |
| Digital | 008 | `#9e84da` | Sideways bold statement: *DIGITAL*®, [CULTURE], [INTERFACE] |
| Reel | 009 | `#5bdd7e` | THE / HERO OF / TIME with Zelda credits |

Common ink is `#0c0c0c` on every card. Cards share a 900 × 540 poster canvas and an 11 px rounded corner at poster scale (9 px on the 360 px card).

## Common pitfalls

- **It lifts like a seesaw, not a wave.** The first float pass applied one rigid lift and rotation spring to the whole row. It bounced like a single sheet; the reference undulates through the cards. Replace the rigid transform with per-card vertical springs around the same travelling sine.
- **Wave too dense or too sparse.** A 4.5-slot wavelength shows two busy ripples on screen and looks noisy; 12 slots gives one gentle S-curve like the reference. Adjust `WAVE_LEN` before touching amplitude.
- **Amplitude saturates instantly.** Dividing speed by 6 slots/s made the wave full size for almost any drag and feel constant. Dividing by 12 slots/s keeps the growth visible from slow to fast scrolls.
- **Release keeps bobbing.** With `LIFT_Z = 0.3` the vertical spring rings for over a second. Damping 0.5 with a 0.12 s amplitude fade leaves a single small settle.
- **Snap spikes the wave.** An instant jump to the nearest card kicks the velocity estimate and produces a fake wave burst. Tween the slider (240 ms ease-out) so release feeds real, decaying speed into the wave.
- **One wheel notch jumps a full card and freezes.** Stepping `delta / 210` per event followed by a 220 ms timeout makes a discrete mouse wheel feel like a pager. Give the wheel a velocity impulse, exponential coasting and a 320 ms eased snap; keep drag on the direct path so the pointer still feels grabbed.
- **Light notches snap back.** When wheel travel lands under half a slot, plain `round(pos)` returns to the same card. Bias the snap target by `0.22` slot toward the travel direction so one notch still commits while larger scrolls still round naturally.
- **Cards leave a jump at the centre gap.** The front gap is steep (`−1112 px/slot` at `d = 0⁻`). Evaluate `F(d)` continuously for `−1 < d < 0`, and let the follow spring bridge the crossing for the delayed cards.
- **Labels cover the wrong card.** Putting labels above cards hides the stack; keeping them below all cards reproduces the half-covered `→ 004` when a card is still sliding in.
- **Fonts change the poster rhythm.** The CSS is authored against Helvetica proportions. The stack falls back through Nimbus Sans, FreeSans and Arial; check the Archive list and Reel headline at those fallbacks before changing sizes.

## Checklist

1. Keep one timestamped slider history; every card reads it at `now − |slot| × 10 ms`.
2. Give each card its own follow spring and speed tilt; never animate cards independently.
3. Place cards on the continuous asymmetric layout curve, angle and brightness gradient.
4. Drive one sparse sine wave along the normal, amplitude linear in scroll speed, phase advancing at 3.2 rad/s; let each card use its delayed `d`.
5. Damp the vertical spring at 0.5 and fade amplitude in 0.12 s after release.
6. Tween release snapping and keep labels in a layer below the cards.
7. Drag slowly, quickly and flick-release; check the wave grows with speed and dies in half a second.

## Reference

Interaction concept: [Eduard Bodak on X](https://x.com/eduardbodak/status/2136425637116072378). Source clip is reference only and is not redistributed beyond one comparison frame under `examples/media/`.
