# Chain Deck

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

A diagonal deck of nine poster cards you browse with a drag, a scroll or the arrow keys. The centre card follows the slider immediately; every card further out reads where the slider was 10 ms later per slot. The row peels after the pointer like a chain pulled from the middle, tilts with its own speed, and rides a sparse spring wave while it moves.

The repository is both the finished piece and a reference implementation of the delay-chain trick: a plain HTML/CSS/JS page with no build step and no dependencies, media captured from the live page, and notes on the timing, springs and layout.

**[Try Chain Deck](https://4fuu.github.io/style-ref-chain-deck/)**

<p align="center">
  <a href="examples/media/demo.mp4"><img src="examples/media/demo.gif" width="560" alt="Dragging the diagonal row of poster cards: every card follows the slider through a delay chain and the row ripples along a spring wave"></a>
</p>

<p align="center">
  <a href="examples/media/demo.mp4"><strong>▶ Full demo (MP4)</strong></a> · 9.2 seconds · 1728 × 1080 · 30 fps · <a href="examples/media/preview.png">Key frames</a>
</p>

![Reference clip frame and Chain Deck side by side](examples/media/comparison.png)

## Interaction

- **Drag horizontally** with a mouse or a finger. One slot is about 105 px of travel; release and the slider eases to the nearest card in 240 ms.
- **Scroll or swipe** with a wheel or trackpad. Each wheel event adds a velocity impulse instead of jumping: one 100-unit notch glides about 0.45 slot over a second, then eases into the nearest card in 320 ms; quick notches add up.
- **Press `←` or `→`** to move to the previous or next card.
- The row lifts most when you move fast and stays almost flat when you move slowly: the wave amplitude scales with scroll speed, and its ringing fades within about half a second after you stop.

## Run locally

Open [`index.html`](index.html) directly, or serve the folder with any static server:

```bash
python3 -m http.server 8080
# http://localhost:8080/
```

No dependencies, no build step. Fonts fall back through Helvetica, Nimbus Sans, FreeSans and Arial.

![Chain Deck page](examples/media/index.jpg)

## How it works

1. **One slider, many readers.** The continuous slider position is kept in a timestamped history. Card `k` aims for `k − positionAt(now − |k − pos| × 10 ms)`, so cards are time slices of the same movement rather than independent animations:

   ```js
   history.push({ t, p });
   card.goal = positionAt(now - Math.abs(slot) * 10); // in slots
   ```

2. **Per-card follow spring.** Each card chases its own goal with a second-order spring (`SPRING_W = 34`, `SPRING_Z = 0.72`); card speed adds a small in-plane tilt (`TILT_GAIN = 0.4`, max 9°). Wheel scrolling keeps the same slider: a notch adds velocity (`1.5` slots/s at delta 100), exponential decay (`τ = 0.3 s`) coasts the row, and once it slows below `0.08` slots/s the slider tweens `320 ms` to the nearest card. Dragging stays direct.
3. **Sparse travelling wave.** Each card also carries a vertical spring (`LIFT_W = 9`, `LIFT_Z = 0.5`) around a sine wave along the row normal: `waveAmp × sin(d × 2π/12 − phase)`. Slider speed feeds `waveAmp` linearly (full amplitude 58 px at about 12 slots/s), the phase keeps advancing at 3.2 rad/s, and each card reads its own delayed `d`, so crests pass down the row like a rope instead of the row bouncing as one block.
4. **Asymmetric deck layout.** Past cards spread out in front with a 556 px gap and stack in front of the centre card; upcoming cards sit tightly behind and fan out quadratically (`F(d) = 62d + 5.7d²`). Card angle runs from about 24° in front to 10° at the far end, and brightness falls from 1 to 0.5 with distance.
5. **Labels under the cards.** Each card owns a `name → 001` label in a layer below all cards. Its opacity fades as the card leaves the centre, and the front stack naturally covers the label of a card that is still sliding in.

See [STYLE.md](STYLE.md) for the formulas, parameters, palette and pitfalls.

## Files

```
index.html              Interactive page: stage, footer and license notice
style.css               Stage, card shells, labels and the nine poster layouts
app.js                  Deck data, layout curve, slider history, springs and render loop
STYLE.md                Style notes: geometry, timing, wave, palette, pitfalls
examples/media/
  demo.gif / demo.mp4   Captured drag and scroll interaction
  preview.png           Key frames from the demo
  comparison.png        Reference clip frame next to the replica
  index.jpg             Page screenshot
LICENSE                 MIT + NO CLAUDE License (MITNC-1.0)
```

## Style notes

See [STYLE.md](STYLE.md) for the full layout curve, delay-chain snippet, wave parameters, palette and checklist.

## Source and license

The interaction idea comes from [Eduard Bodak's post on X](https://x.com/eduardbodak/status/2136425637116072378): every card samples the slider history at its own delay and adds a little spring. The reference clip is not redistributed; one comparison frame is included in `examples/media/` to show the target. The nine poster layouts, code, page and media in this repository are original.

Chain Deck is licensed under the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE), SPDX identifier `LicenseRef-MITNC-1.0`. This is a modified MIT license with the NO CLAUDE exclusion in Section 2, not the standard MIT license.
