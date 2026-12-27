/* Chain Deck — drag to browse. Cards follow the same slider trail,
   sampled later the further they sit from the centre, then eased by a spring. */

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function dots(pattern, x, y, cell) {
  let out = "";
  pattern.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      if (ch === "#") out += `<i style="left:${c * cell}px;top:${r * cell}px"></i>`;
    });
  });
  return `<div class="pixel" style="left:${x}px;top:${y}px">${out}</div>`;
}

const PIXEL_S = [
  ".#####.",
  "##...##",
  "##.....",
  "##.....",
  ".#####.",
  ".....##",
  ".....##",
  "##...##",
  ".#####.",
];
const PIXEL_C = [
  ".#####.",
  "##...##",
  "##.....",
  "##.....",
  "##.....",
  "##.....",
  "##.....",
  "##...##",
  ".#####.",
];

const DESIGNS = {
  1: {
    name: "Archive",
    cls: "p-archive",
    html: `
      <div class="side">
        <div class="meta"><span>The Personal Archive</span><span>Vol. 001 — 2025</span></div>
        ${[
          ["15", "Lavin"],
          ["1", "Armani"],
          ["2", "Prada"],
          ["3", "Gucci"],
          ["4", "Loewe"],
          ["5", "Hermès"],
          ["6", "Versace"],
          ["7", "Chanel"],
          ["8", "Diesel"],
          ["9", "Dior"],
          ["10", "Fendi"],
          ["11", "Balmain"],
        ]
          .map(([n, b]) => `<div class="row"><span class="num">${n}</span><span class="brand">${b}</span></div>`)
          .join("")}
        <div class="foot">
          <span>Statement 001<br>The following selection<br>brings together the<br>greatest houses</span>
          <span>Mode ★ 001</span>
        </div>
      </div>`,
  },

  2: {
    name: "Typo",
    cls: "p-typo",
    html: `
      <span class="tiny top">Typographic Studies — 002</span>
      <div class="list">
        ${[
          "The Art of Deployment",
          "Questions",
          "A Different Perspective",
          "Routine",
          "Everything Ordinary",
          "The Space Between",
          "Signs",
          "What Changed You",
          "Remembering",
          "A Sense of Gratitude",
          "Expressing",
          "Solitude",
          "Poetry in Silence",
          "Installation",
          "Reflections",
          "A Form of Expression",
        ]
          .map((t, i) => `<div><span>${t}</span><b>${String(i + 1).padStart(2, "0")}</b></div>`)
          .join("")}
      </div>
      <span class="tiny bot">TT Cloth ★ 002</span>`,
  },

  3: {
    name: "Terminal",
    cls: "p-terminal",
    html: `
      <div class="tl"><div>TERMINAL</div><div>INDEX</div><div>SYSTEM</div><div>PROTOCOL</div></div>
      <div class="arrows">←←←</div>
      <div class="sqmark"></div>
      <div class="down">↓</div>
      <div class="sqarrow"><i></i><span>→</span></div>
      <div class="year2001">2001</div>
      <div class="bits">01010111 01001000</div>
      <div class="y1984">1984</div>
      <div class="stack">
        <div style="--i:0">SIGNAL</div>
        <div style="--i:1">VECTOR</div>
        <div style="--i:2">SERVER</div>
        <div style="--i:3">PACKET</div>
        <div style="--i:4">BUFFER</div>
      </div>
      <div class="msg">MESSAGE</div>
      <span class="tiny top">Terminal Index</span>
      <span class="tiny bot">TT Cloth ★ 003</span>`,
  },

  4: {
    name: "T3 Radio",
    cls: "p-radio",
    html: `
      <div class="sign">sign</div>
      ${[1, 2]
        .map(
          (n) => `
        <div class="row row${n}">
          <i class="dot"></i><span>1932</span>
          <i class="sq"></i><span>SK</span>
          <span class="c4">4</span><span>— T3 Radio →</span>
        </div>`
        )
        .join("")}
      <span class="tiny top">T3 Club ★ 004</span>
      <span class="tiny bot">TT Cloth ★ 004</span>`,
  },

  5: {
    name: "Stretch",
    cls: "p-stretch",
    html: `
      <div class="rows">
        ${"TYPOGRAPH"
          .split("")
          .map(
            (ch, i) => `
          <div class="r" style="margin-left:${(8 - i) * 44}px">
            <span class="t">T5</span>
            <span class="line"></span>
            <span class="ch">${ch}</span>
          </div>`
          )
          .join("")}
      </div>
      <div class="caption">A collection of types<br>set in five weights<br>for the modern page</div>
      <span class="tiny bl">TT ★ 005</span>
      <span class="tiny br">TT Cloth ★ 005</span>`,
  },

  6: {
    name: "Statement",
    cls: "p-statement",
    html: `
      <div class="copy">
        <span class="l"><b>01</b> / Objects of use ↗ ■</span>
        <span class="l">Everyday essentials — 02 /</span>
        <span class="l">Modular systems → ◆ Product</span>
        <span class="l">studies ↘ 03 / Material culture</span>
        <span class="l">● Functional objects ↗</span>
      </div>
      <span class="tiny bl">Graphic design<br>Visual communication<br>Selected works</span>
      <span class="tiny br">TT Cloth ★ 006</span>`,
  },

  7: {
    name: "Spread",
    cls: "p-spread",
    html: `
      ${dots(PIXEL_S, 66, 132, 24)}
      ${dots(PIXEL_C, 600, 136, 24)}
      <div class="mid">O8★ SIGNAL CORE★ ASYNC 1984</div>
      <div class="side">Spread — 007</div>
      <span class="tiny br">TT Cloth ★ 007</span>`,
  },

  8: {
    name: "Digital",
    cls: "p-digital",
    html: `
      <div class="side">
        <div class="ln">*DIGITAL*®</div>
        <div class="ln">↗CULTURE]</div>
        <div class="ln">[INTERFACE]<i class="blk"></i></div>
        <div class="ln">01→SYSTEM</div>
        <div class="ln"><i class="blk"></i>08 NETWORK]</div>
        <div class="ln">(+SIGNALS)</div>
        <div class="ln">03⇔STATIC!</div>
        <div class="foot">Digital Culture — 008</div>
      </div>`,
  },

  9: {
    name: "Reel",
    cls: "p-reel",
    html: `
      <div class="word w1">THE</div>
      <div class="word w2">HERO OF</div>
      <div class="word w3">TIME</div>
      <div class="meta m1">ZELDA<br>EST.</div>
      <div class="meta m2">1998©</div>
      <div class="meta m3">HYRULE<br>KINGDOM</div>
      <div class="tri">▲</div>
      <div class="forest">FOREST<br>NO. 001</div>
      <div class="archives">HYRULE ARCHIVES™</div>
      <span class="tiny br">TT Cloth ★ 009</span>`,
  },
};

// Deck order — repeats, chosen so the rest pose around the first card matches the reference row.
const DECK = [4, 5, 6, 7, 8, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const deckId = (k) => DECK[(((k + 5) % DECK.length) + DECK.length) % DECK.length];

/* ---------- geometry ---------- */

const ROW_ANGLE = (-26.6 * Math.PI) / 180;
const UX = Math.cos(ROW_ANGLE);
const UY = Math.sin(ROW_ANGLE);

let S = 1;
function resize() {
  S = Math.max(0.42, Math.min(window.innerWidth / 1728, window.innerHeight / 1080));
}

/* d = displaced slot coordinate (0 = centre card). Past cards spread out in front,
   upcoming cards stack tightly behind. */
function layoutOf(d) {
  let F;
  if (d >= 0) F = 62 * d + 5.7 * d * d;
  else if (d > -1) {
    const s = 1 + d;
    F = -556 * (1 - s * s);
  } else F = -556 + (d + 1) * 112;

  const x = F * UX * S;
  const y = F * UY * S;

  let rot, sc;
  if (d >= 0) {
    rot = 17.6 - 0.85 * d;
    sc = 1 - 0.012 * d;
  } else {
    const k = Math.min(1, -d);
    rot = 17.6 + 6.2 * k + (-d > 1 ? 0.6 * (-d - 1) : 0);
    sc = 1 + 0.17 * k + (-d > 1 ? 0.055 * Math.min(-d - 1, 3) : 0);
  }
  rot = clamp(rot, 4, 40);
  sc = clamp(sc, 0.7, 1.45);

  return { x, y, rot, sc, dim: Math.min(0.5, 0.085 * Math.abs(d)) };
}

/* ---------- DOM ---------- */

const stage = document.getElementById("stage");
const cardsEl = document.getElementById("cards");
const labelsEl = document.getElementById("labels");

const K_MIN = -8;
const K_MAX = 44;
const cards = [];

const labelsFrag = document.createDocumentFragment();
const cardsFrag = document.createDocumentFragment();

for (let k = K_MIN; k <= K_MAX; k++) {
  const id = deckId(k);
  const design = DESIGNS[id];

  const cardEl = document.createElement("div");
  cardEl.className = "card";
  cardEl.style.zIndex = String(100 - k);
  cardEl.innerHTML = `<div class="poster ${design.cls}">${design.html}</div>`;
  cardsFrag.appendChild(cardEl);

  const labelEl = document.createElement("div");
  labelEl.className = "label";
  labelEl.style.opacity = "0";
  labelEl.innerHTML = `<span class="name">${design.name}</span><span class="idx">→ ${String(id).padStart(3, "0")}</span>`;
  labelsFrag.appendChild(labelEl);

  cards.push({ k, el: cardEl, labelEl, x: k, v: 0, fy: 0, fyv: 0 });
}

cardsEl.appendChild(cardsFrag);
labelsEl.appendChild(labelsFrag);

/* ---------- slider + history ---------- */

const DELAY_MS = 10; // each slot further out reads the slider this much later
const SPRING_W = 34; // rad/s
const SPRING_Z = 0.72; // damping ratio
const TILT_GAIN = 0.4; // deg per slot/s
const MAX_TILT = 9;

// per-card float: every card rides its own vertical spring around a travelling
// sine wave (along the row normal). Dragging feeds the wave amplitude, so the
// row undulates like a rope instead of bouncing up as one rigid block, and the
// wave rings out card by card after release.
const WAVE_LEN = 12; // slots per wavelength
const WAVE_K = (2 * Math.PI) / WAVE_LEN;
const WAVE_W = 3.2; // rad/s, how fast the wave ripples through the cards
const WAVE_MAX = 58; // px, wave amplitude at full scroll speed (S = 1)
const WAVE_FADE = 0.12; // s, amplitude response time
const WAVE_TAU = 0.07; // s, drag-velocity smoothing
const LIFT_W = 9.0; // rad/s, per-card vertical spring
const LIFT_Z = 0.5; // damping ratio
const NX = 0.448;
const NY = 0.894;

const POS_MIN = -5;
const POS_MAX = 34;
let pos = 0;
let dragging = false;
let dragStartX = 0;
let dragStartPos = 0;
let tween = null;

const history = [];
function pushHistory(t, p) {
  const last = history[history.length - 1];
  if (last && Math.abs(last.t - t) < 0.5) {
    last.p = p;
    return;
  }
  history.push({ t, p });
  while (history.length > 2 && t - history[0].t > 1400) history.shift();
}

function positionAt(t) {
  if (!history.length) return pos;
  if (t <= history[0].t) return history[0].p;
  for (let i = history.length - 1; i >= 0; i--) {
    const a = history[i];
    if (a.t <= t) {
      const b = history[i + 1];
      if (!b || b.t === a.t) return a.p;
      return a.p + ((b.p - a.p) * (t - a.t)) / (b.t - a.t);
    }
  }
  return pos;
}

function setPos(p) {
  pos = clamp(p, POS_MIN, POS_MAX);
}

function startSnap(to, dur) {
  const target = clamp(to, POS_MIN, POS_MAX);
  if (Math.abs(target - pos) < 0.001) return;
  tween = { from: pos, to: target, t0: performance.now(), dur };
}

/* ---------- pointer / keyboard / wheel ---------- */

stage.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  dragging = true;
  tween = null;
  wheelVel = 0;
  wheelNet = 0;
  dragStartX = e.clientX;
  dragStartPos = pos;
  stage.classList.add("dragging");
  try {
    stage.setPointerCapture(e.pointerId);
  } catch {}
  e.preventDefault();
});

stage.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const pxPerSlot = 105 * S;
  setPos(dragStartPos - (e.clientX - dragStartX) / pxPerSlot);
  pushHistory(performance.now(), pos);
});

function endDrag(e) {
  if (!dragging) return;
  dragging = false;
  stage.classList.remove("dragging");
  if (e && e.pointerId != null) {
    try {
      stage.releasePointerCapture(e.pointerId);
    } catch {}
  }
  startSnap(Math.round(pos), 240);
}
stage.addEventListener("pointerup", endDrag);
stage.addEventListener("pointercancel", endDrag);
stage.addEventListener("lostpointercapture", () => endDrag());

// wheel: each event adds a velocity impulse, the row coasts under exponential
// decay, then eases into the nearest card. Much softer than stepping per notch.
const WHEEL_GAIN = 0.015; // slots/s of velocity per wheel delta unit
const WHEEL_TAU = 0.3; // s, coasting time constant
const WHEEL_MAX = 6; // slots/s
const WHEEL_SETTLE_MS = 140;
let wheelVel = 0;
let wheelNet = 0;
let lastWheelT = -1e9;

stage.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    let d = e.deltaY + e.deltaX;
    if (e.deltaMode === 1) d *= 33;
    else if (e.deltaMode === 2) d *= 300;
    d = clamp(d, -320, 320);
    tween = null;
    wheelVel = clamp(wheelVel + d * WHEEL_GAIN, -WHEEL_MAX, WHEEL_MAX);
    lastWheelT = performance.now();
  },
  { passive: false }
);

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    tween = null;
    wheelVel = 0;
    wheelNet = 0;
    startSnap(Math.round(pos) + (e.key === "ArrowRight" ? 1 : -1), 300);
  }
});

window.addEventListener("resize", resize);

/* ---------- frame loop ---------- */

resize();
const t0 = performance.now();
pushHistory(t0 - 2000, 0);
pushHistory(t0 - 1000, 0);
pushHistory(t0, 0);

let lastT = t0;
let lastPos = 0;
let velPos = 0;
let wavePhase = 0;
let waveAmp = 0;

function frame(now) {
  const dtRaw = (now - lastT) / 1000;
  lastT = now;
  const dt = clamp(dtRaw, 0, 0.05);

  if (tween) {
    const k = clamp((now - tween.t0) / tween.dur, 0, 1);
    const e = 1 - Math.pow(1 - k, 3);
    setPos(tween.from + (tween.to - tween.from) * e);
    if (k >= 1) tween = null;
  }

  if (!dragging && wheelVel !== 0) {
    const before = pos;
    setPos(pos + wheelVel * dt);
    wheelNet += pos - before;
    wheelVel *= Math.exp(-dt / WHEEL_TAU);
    if (Math.abs(wheelVel) < 0.08 && now - lastWheelT > WHEEL_SETTLE_MS) {
      const target = Math.round(pos + Math.sign(wheelNet) * 0.22);
      wheelVel = 0;
      wheelNet = 0;
      startSnap(target, 320);
    }
  }

  if (!dragging) pushHistory(now, pos);

  // slider speed feeds the wave amplitude; phase keeps rippling
  const rawVel = dt > 1e-4 ? clamp((pos - lastPos) / dt, -40, 40) : 0;
  lastPos = pos;
  velPos += (rawVel - velPos) * (1 - Math.exp(-dt / WAVE_TAU));
  const feed = clamp(Math.abs(velPos) / 12, 0, 1); // wave amplitude grows with scroll speed
  waveAmp += (WAVE_MAX * feed - waveAmp) * (1 - Math.exp(-dt / WAVE_FADE));
  wavePhase += WAVE_W * dt;

  const sub = Math.max(1, Math.ceil(dt * 120));
  const h = dt / sub;

  for (const c of cards) {
    const dist = Math.abs(c.k - pos);
    const delayed = positionAt(now - dist * DELAY_MS);
    const goal = c.k - delayed;

    for (let i = 0; i < sub; i++) {
      const a = SPRING_W * SPRING_W * (goal - c.x) - 2 * SPRING_Z * SPRING_W * c.v;
      c.v += a * h;
      c.x += c.v * h;
    }

    const L = layoutOf(c.x);
    const targetLift = waveAmp * S * Math.sin(c.x * WAVE_K - wavePhase);
    for (let i = 0; i < sub; i++) {
      const af = LIFT_W * LIFT_W * (targetLift - c.fy) - 2 * LIFT_Z * LIFT_W * c.fyv;
      c.fyv += af * h;
      c.fy += c.fyv * h;
    }

    const tilt = clamp(-c.v * TILT_GAIN, -MAX_TILT, MAX_TILT);
    const gx = L.x + c.fy * NX;
    const gy = L.y + c.fy * NY;
    const tf = `translate3d(${gx.toFixed(2)}px,${gy.toFixed(2)}px,0) rotate(${(L.rot + tilt).toFixed(2)}deg) scale(${(S * L.sc).toFixed(4)})`;
    c.el.style.transform = tf;
    c.el.style.setProperty("--dim", L.dim.toFixed(3));

    const alpha = clamp(1 - Math.abs(c.x) / 0.78, 0, 1);
    if (alpha > 0.001) {
      c.labelEl.style.opacity = alpha.toFixed(3);
      c.labelEl.style.transform = tf;
    } else if (c.labelEl.style.opacity !== "0") {
      c.labelEl.style.opacity = "0";
    }
  }

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
