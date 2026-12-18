/* Joins the kept takes into one finished film, in the browser: picture cards, narrator, name captions, level sound, credits.
   No story text lives here. Everything about the story arrives from the database as a plan. */
window.FilmKit = (() => {
const W = 1920, H = 1080, FPS = 30;
const wait = ms => new Promise(r => setTimeout(r, ms));
const TAU = Math.PI * 2;

/* ---------- The look: candlelight, snow, fog and film grain. All drawn here, no image files. ---------- */
const SERIF = "'IM Fell English SC',Georgia,serif", ITAL = "'IM Fell English',Georgia,serif";
const layer = (w = W, h = H) => { const v = document.createElement("canvas"); v.width = w; v.height = h; return v; };
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const memo = {}, once = (k, f) => memo[k] || (memo[k] = f());
const glow = rgb => once("g" + rgb, () => { const v = layer(256, 256), c = v.getContext("2d"), g = c.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [o, a] of [[0, 1], [.15, .72], [.35, .34], [.6, .1], [1, 0]]) g.addColorStop(o, `rgba(${rgb},${a})`); c.fillStyle = g; c.fillRect(0, 0, 256, 256); return v; });
const dab = (c, rgb, x, y, r, a = 1, ry = r) => { c.globalAlpha = Math.max(0, Math.min(1, a)); c.drawImage(glow(rgb), x - r, y - ry, r * 2, ry * 2); c.globalAlpha = 1; };
const lit = (c, f) => { c.save(); c.globalCompositeOperation = "lighter"; f(); c.restore(); };
const grad = (c, ...stops) => { const g = c.createLinearGradient(0, 0, 0, H); stops.forEach((x, i) => g.addColorStop(i / (stops.length - 1), x)); c.fillStyle = g; c.fillRect(0, 0, W, H); };
// A line of pines, jagged and uneven, as a silhouette.
const pines = (key, seed, col, base, big, gap) => once("p" + key, () => {
  const v = layer(W + 300, H), c = v.getContext("2d"), r = rnd(seed); c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x <= W + 300; x += 30) c.lineTo(x, base + Math.sin(x * .004 + seed) * 34 + r() * 8); c.lineTo(W + 300, H); c.fill();
  for (let x = -40; x < W + 340; x += gap * (.5 + r())) {
    const h = big * (.5 + r() * .8), y = base + Math.sin(x * .004 + seed) * 34 + 20, n = Math.round(h / 11); c.beginPath(); c.moveTo(x, y - h);
    for (let i = 1; i <= n; i++) { const w = h * .2 * (i / n) * (.7 + r() * .5); c.lineTo(x + w, y - h + h * i / n); c.lineTo(x + w * .45, y - h + h * (i - .25) / n); }
    for (let i = n; i >= 1; i--) { const w = h * .2 * (i / n) * (.7 + r() * .5); c.lineTo(x - w * .45, y - h + h * (i - .25) / n); c.lineTo(x - w, y - h + h * i / n); }
    c.closePath(); c.fill();
  }
  return v;
});
const fog = (c, rgb, y, t, a) => { for (let i = 0; i < 7; i++) dab(c, rgb, ((i * 377 + t * (9 + i * 2)) % (W + 1000)) - 500, y + Math.sin(i * 2.1 + t * .1) * 30, 560, a, 120); };
function snow(c, t, wind = 14, n = 190) {
  const r = rnd(77);
  for (let i = 0; i < n; i++) {
    const d = r(), s = 2 + d * d * d * 26, x = (((r() * W + t * wind * (1 + d * 3) + Math.sin(t * .6 + i) * 22) % (W + 80)) + W + 80) % (W + 80) - 40, y = (r() * H + t * (26 + d * 110)) % (H + 80) - 40;
    dab(c, "235,242,255", x, y, s * 1.6, s > 14 ? .16 : .75);
  }
}
function wood(c, t, sky, tints, wind) {
  grad(c, ...sky); const r = rnd(5); for (let i = 0; i < 120; i++) dab(c, "255,255,255", r() * W, r() * 520, 1.5 + r() * 3, .25 + .35 * Math.abs(Math.sin(t * .7 + i)));
  const p = t * 5;
  c.drawImage(pines("a" + tints[0], 11, tints[0], 720, 190, 34), -p * .3, 0); fog(c, tints[3], 740, t, .2);
  c.drawImage(pines("b" + tints[1], 23, tints[1], 830, 330, 62), -p * .6, 0); fog(c, tints[3], 880, t + 40, .16);
  c.drawImage(pines("c" + tints[2], 37, tints[2], 1010, 640, 250), -p, 0);
}
const ART = {
  house(c, t) { // a lit house, far off in the snow
    wood(c, t, ["#050b1c", "#0f2340", "#3b5570"], ["#27405a", "#12253a", "#040a14", "150,180,210"], 14);
    lit(c, () => { dab(c, "190,210,240", 1500, 210, 420, .34); dab(c, "255,250,235", 1500, 210, 74, 1); dab(c, "255,250,235", 1500, 210, 60, 1); });
    const hill = c.createLinearGradient(0, 780, 0, H); hill.addColorStop(0, "#4a6684"); hill.addColorStop(.35, "#1d3249"); hill.addColorStop(1, "#070f1b"); c.fillStyle = hill; c.beginPath(); c.ellipse(1000, 1330, 1750, 530, 0, 0, TAU); c.fill();
    const x = 960 - t * 2, y = 808; c.fillStyle = "#060c17"; c.beginPath(); c.moveTo(x - 92, y); c.lineTo(x - 92, y - 62); c.lineTo(x - 104, y - 60); c.lineTo(x - 50, y - 112); c.lineTo(x + 34, y - 112); c.lineTo(x + 34, y - 140); c.lineTo(x + 50, y - 140); c.lineTo(x + 50, y - 112); c.lineTo(x + 104, y - 60); c.lineTo(x + 92, y - 62); c.lineTo(x + 92, y); c.fill();
    const f = .85 + .15 * Math.sin(t * 6) * Math.sin(t * 2.3); c.fillStyle = `rgba(255,190,95,${f})`; for (const d of [-66, -26, 14, 54]) c.fillRect(x + d, y - 44, 15, 24);
    lit(c, () => { dab(c, "255,160,60", x, y - 30, 230, .5 * f); dab(c, "255,160,60", x, y + 26, 300, .22 * f, 50); }); snow(c, t);
  },
  potato(c, t) { // by the fire: glow, smoke and embers
    grad(c, "#070302", "#160803", "#331104"); const f = .8 + .12 * Math.sin(t * 7.3) + .08 * Math.sin(t * 12.7), r = rnd(9);
    lit(c, () => {
      dab(c, "255,96,16", 960, 1180, 1150, .75 * f, 620); dab(c, "255,170,60", 960 + Math.sin(t * 3) * 30, 1150, 620, .7 * f, 330);
      for (let i = 0; i < 9; i++) { const k = (t * .045 + i / 9) % 1; dab(c, "190,140,110", 960 + Math.sin(i * 2.4 + t * .25) * (120 + k * 420), 1000 - k * 900, 200 + k * 260, .13 * Math.sin(k * Math.PI)); }
      for (let i = 0; i < 80; i++) { const sp = .05 + r() * .12, k = (t * sp + r()) % 1, x = 300 + r() * 1320 + Math.sin(t * 1.3 + i) * 50 * k; dab(c, "255,150,50", x, H + 20 - k * 1150, 3 + r() * 8, (1 - k) * (.6 + .4 * Math.sin(t * 9 + i))); }
    });
  },
  sneak(c, t) { // moonlight through a window, and somebody passing
    grad(c, "#04070f", "#0a1222", "#03050b"); c.save(); c.transform(1, .1, -.28, 1, 330, -60);
    const a = once("win", () => { const v = layer(900, 800), k = v.getContext("2d"); k.filter = "blur(9px)"; k.fillStyle = "rgba(150,185,230,.5)"; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) k.fillRect(60 + i * 262, 50 + j * 236, 236, 210); return v; });
    c.drawImage(a, 420, 130); c.restore();
    const who = once("who", () => { const v = layer(600, 1000), k = v.getContext("2d"); k.filter = "blur(16px)"; k.fillStyle = "#03060d"; k.beginPath(); k.ellipse(300, 230, 84, 112, 0, 0, TAU); k.fill(); k.beginPath(); k.ellipse(300, 170, 150, 26, -.08, 0, TAU); k.fill(); k.fillRect(212, 80, 176, 92); k.beginPath(); k.moveTo(262, 320); k.quadraticCurveTo(90, 370, 60, 1000); k.lineTo(540, 1000); k.quadraticCurveTo(510, 370, 338, 320); k.fill(); return v; });
    c.globalAlpha = .93; c.drawImage(who, -500 + t * 150, 210 + Math.sin(t * 3.4) * 7, 560, 930); c.globalAlpha = 1;
    const r = rnd(31); lit(c, () => { dab(c, "120,160,220", 960, 500, 900, .13); for (let i = 0; i < 70; i++) dab(c, "190,215,255", r() * W + Math.sin(t * .3 + i) * 50, (r() * H + t * 7) % H, 2 + r() * 5, .3 * r()); });
  },
  fork(c, t) { wood(c, t * 1.6, ["#0b0509", "#36121a", "#8a3a20"], ["#4d1f1d", "#260e12", "#080305", "210,110,70"]); lit(c, () => dab(c, "255,110,40", 700, 760, 900, .3, 260)); snow(c, t * 1.4, 190, 230); },
  empty(c, t) { // one candle in the dark
    grad(c, "#020101", "#070403", "#0c0603"); const f = .85 + .1 * Math.sin(t * 8.1) + .07 * Math.sin(t * 13.3), x = 960, y = 800, sw = Math.sin(t * 1.7) * 7 + Math.sin(t * 5.3) * 3;
    const wax = c.createLinearGradient(x - 34, 0, x + 34, 0); for (const [o, k] of [[0, "#3a2412"], [.4, "#d9a866"], [.65, "#a8733a"], [1, "#24150a"]]) wax.addColorStop(o, k); c.fillStyle = wax; c.beginPath(); c.ellipse(x, y + 60, 34, 9, 0, Math.PI, TAU); c.lineTo(x + 36, H); c.lineTo(x - 36, H); c.fill();
    lit(c, () => {
      dab(c, "255,140,50", x, y, 900, .34 * f); dab(c, "255,170,80", x, y + 10, 300, .55 * f); dab(c, "255,190,100", x, y + 110, 70, .6 * f, 130);
      for (let i = 0; i < 12; i++) { const k = i / 11; dab(c, k < .25 ? "130,120,200" : "255,196,96", x + sw * k * k, y + 42 - k * 92, 26 * Math.sin(Math.PI * (.22 + k * .74)) + 4, .5 * f, 28); }
      dab(c, "255,248,220", x + sw * .2, y + 14, 15, f, 34);
    });
    c.strokeStyle = "#1a0d06"; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y + 56); c.lineTo(x + 2, y + 34); c.stroke();
  },
  clue(c, t) { // a torch searching through the fog
    grad(c, "#05070c", "#0c1219", "#05070a"); const a = -.5 + Math.sin(t * .42) * .34, r = rnd(13);
    const beam = once("beam", () => { const v = layer(1900, 700), k = v.getContext("2d"); k.filter = "blur(26px)"; const g = k.createLinearGradient(0, 0, 1900, 0); g.addColorStop(0, "rgba(255,236,190,.75)"); g.addColorStop(.5, "rgba(255,230,180,.24)"); g.addColorStop(1, "rgba(255,230,180,0)"); k.fillStyle = g; k.beginPath(); k.moveTo(30, 335); k.lineTo(1880, 40); k.lineTo(1880, 660); k.lineTo(30, 365); k.fill(); return v; });
    lit(c, () => { c.save(); c.translate(170, 1010); c.rotate(a); c.drawImage(beam, 0, -350); c.restore(); dab(c, "255,240,205", 190, 1000, 130, .95);
      for (let i = 0; i < 110; i++) { const x = (r() * W + t * 16) % W, y = (r() * H + Math.sin(t * .5 + i) * 30 + H) % H, off = Math.abs(Math.atan2(y - 1010, x - 170) - a); dab(c, "255,240,210", x, y, 2 + r() * 6, off < .17 ? .75 : .05); } });
    fog(c, "120,140,160", 960, t * 2, .2); fog(c, "120,140,160", 560, t + 90, .06);
  },
};
const edge = () => once("edge", () => { const v = layer(), c = v.getContext("2d"), g = c.createRadialGradient(W / 2, H / 2, 420, W / 2, H / 2, 1180); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.72)"); c.fillStyle = g; c.fillRect(0, 0, W, H); return v; });
const noise = () => once("noise", () => { const v = layer(640, 640), c = v.getContext("2d"), d = c.createImageData(640, 640); for (let i = 0; i < d.data.length; i += 4) { const n = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = n; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); return v; });
function grain(c, a) { c.save(); c.globalCompositeOperation = "overlay"; c.globalAlpha = a; const ox = Math.random() * 640 | 0, oy = Math.random() * 640 | 0; for (let x = -ox; x < W; x += 640) for (let y = -oy; y < H; y += 640) c.drawImage(noise(), x, y); c.restore(); }
// A little old-film warmth over the family's scenes, so they sit in the same world as the cards.
function age(c) { c.fillStyle = "rgba(255,150,50,.055)"; c.fillRect(0, 0, W, H); c.globalAlpha = .55; c.drawImage(edge(), 0, 0); c.globalAlpha = 1; grain(c, .07); }
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
function words(c, text, y, size, col, a, font = SERIF, space = 0) {
  c.save(); c.globalAlpha = a; c.textAlign = "center"; c.fillStyle = col; c.shadowColor = "rgba(0,0,0,.85)"; c.shadowBlur = 34;
  do { c.font = `${size}px ${font}`; c.letterSpacing = space + "px"; size -= 4; } while (c.measureText(text).width > W - 340 && size > 40);
  c.fillText(text, W / 2 + space / 2, y); c.restore();
}
// The soft backgrounds are painted at half size: a quarter of the work, and the softness suits them.
function scenery(c, art, t) { const v = once("half", () => layer(W / 2, H / 2)), k = v.getContext("2d"); k.setTransform(.5, 0, 0, .5, 0, 0); k.globalAlpha = 1; (ART[art] || ART.house)(k, t); c.imageSmoothingQuality = "high"; c.drawImage(v, 0, 0, W, H); }
// Proper pictures live in art/<name>.jpg. If one isn't there, the drawn scenery stands in.
const PICS = {};
async function loadPics(steps) { for (const n of new Set(steps.map(s => s.pic).filter(Boolean))) if (!(n in PICS)) { const i = new Image(); i.crossOrigin = "anonymous"; i.src = `art/${n}.jpg`; PICS[n] = await i.decode().then(() => i, () => null); } }
function picture(c, i, t) { const k = Math.max(W / i.width, H / i.height) * (1.04 + t * .004), w = i.width * k, h = i.height * k; c.drawImage(i, (W - w) / 2 - t * 2, (H - h) / 2, w, h); snow(c, t, 10, 70); }
function drawCard(c, card, t) {
  if (PICS[card.pic]) picture(c, PICS[card.pic], t); else scenery(c, card.art, t); c.drawImage(edge(), 0, 0);
  if (!card.title) return grain(c, .13);
  const a = ease((t - .7) / 1.8), y = 430, gold = once("gold", () => { const g = c.createLinearGradient(0, 290, 0, 450); g.addColorStop(0, "#fff3cf"); g.addColorStop(.55, "#e9c27a"); g.addColorStop(1, "#b98538"); return g; });
  if (card.sub) words(c, card.sub, y - 178, 50, "#e8d3a6", ease((t - .2) / 1.6), ITAL, 5);
  words(c, card.title, y, 168, gold, a, SERIF, 4 + t * .25);
  c.globalAlpha = a * .8; c.fillStyle = "#d8ad62"; const w = 250 * a; c.fillRect(W / 2 - w - 22, y + 70, w, 2); c.fillRect(W / 2 + 22, y + 70, w, 2); c.save(); c.translate(W / 2, y + 71); c.rotate(Math.PI / 4); c.fillRect(-6, -6, 12, 12); c.restore(); c.globalAlpha = 1;
  grain(c, .13);
}
function drawCredits(c, list, t, dur) {
  scenery(c, "house", t + 12); c.fillStyle = "rgba(2,5,12,.62)"; c.fillRect(0, 0, W, H); c.drawImage(edge(), 0, 0);
  const gap = 104, tall = 330 + list.length * gap, y0 = H - Math.min(1, t / (dur - 2.5)) * (H / 2 + tall / 2);
  words(c, "The Players", y0 + 120, 120, "#e9c27a", 1, SERIF, 4);
  list.forEach((p, i) => { const y = y0 + 270 + i * gap; c.textAlign = "right"; c.fillStyle = "#cdbb94"; c.font = `54px ${ITAL}`; c.fillText(p.character || "Themselves", W / 2 - 40, y); c.textAlign = "left"; c.fillStyle = "#fff6e0"; c.font = `58px ${SERIF}`; c.fillText(p.name, W / 2 + 40, y); });
  grain(c, .13);
}

/* ---------- Sound ---------- */
// Works out how to balance one clip: which side to use, and how much louder it needs to be.
function measure(buf, from, to) {
  const sr = buf.sampleRate, a = Math.floor(from * sr), b = Math.min(buf.length, Math.floor(to * sr)), win = Math.floor(sr * .05), sides = [];
  for (let ch = 0; ch < Math.min(2, buf.numberOfChannels); ch++) {
    const d = buf.getChannelData(ch), r = [];
    for (let i = a; i + win < b; i += win) { let s = 0; for (let k = 0; k < win; k += 2) s += d[i + k] ** 2; r.push(Math.sqrt(s / (win / 2))); }
    const top = Math.max(0, ...r), loud = r.filter(x => x > top * .15); sides.push(loud.length ? loud.reduce((x, y) => x + y, 0) / loud.length : 0);
  }
  const [l, r = 0] = sides, best = Math.max(l, r);
  if (best < 1e-5) return { l: 1, r: 1, silent: true, level: 0 };
  const both = l > best / 4 && r > best / 4, g = Math.min(20, Math.max(.3, .13 / best));
  return { l: both ? g / 2 : l >= r ? g : 0, r: both ? g / 2 : l >= r ? 0 : g, oneSided: sides.length > 1 && !both, level: best, gain: g };
}

// A quiet score made on the spot: slow strings, a music box and wind. An original tune, so nothing to license.
function score(ctx, out) {
  const len = ctx.sampleRate * 3.2 | 0, ir = ctx.createBuffer(2, len, ctx.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  const hall = ctx.createConvolver(); hall.buffer = ir; const hallOut = ctx.createGain(); hallOut.gain.value = .5; hall.connect(hallOut).connect(out);
  const bed = ctx.createGain(); bed.gain.value = 0; bed.connect(out); const send = ctx.createGain(); send.gain.value = .9; bed.connect(send).connect(hall);
  const wb = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate), wd = wb.getChannelData(0); let last = 0; for (let i = 0; i < wd.length; i++) wd[i] = last = last * .985 + (Math.random() * 2 - 1) * .05;
  for (let i = 0; i < 4000; i++) wd[wd.length - 4000 + i] = wd[wd.length - 4000 + i] * (1 - i / 4000) + wd[i] * (i / 4000);
  const wind = ctx.createBufferSource(), wf = ctx.createBiquadFilter(), wg = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(); wind.buffer = wb; wind.loop = true; wf.type = "bandpass"; wf.frequency.value = 420; wf.Q.value = .8; wg.gain.value = .5; lfo.frequency.value = .09; lg.gain.value = 190; lfo.connect(lg).connect(wf.frequency); wind.connect(wf).connect(wg).connect(bed); wind.start(); lfo.start();
  const CH = [[50, 57, 62, 65], [46, 53, 62, 65], [43, 55, 58, 62], [45, 52, 61, 64]], TUNE = [[74, 77, 81, 77], [74, 70, 77, 74], [70, 74, 79, 74], [73, 76, 69, 73]], hz = m => 440 * 2 ** ((m - 69) / 12);
  let at = ctx.currentTime + .1, bar = 0;
  const run = () => { while (at < ctx.currentTime + 3) {
    for (const m of CH[bar % 4]) for (const d of [-5, 5]) { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = "sawtooth"; o.frequency.value = hz(m); o.detune.value = d; f.type = "lowpass"; f.frequency.value = 620; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.026, at + 2.2); g.gain.linearRampToValueAtTime(0, at + 7.4); o.connect(f).connect(g).connect(bed); o.start(at); o.stop(at + 7.5); }
    TUNE[bar % 4].forEach((m, i) => { if (bar % 8 > 3 && i % 2) return; for (const [k, v] of [[1, .05], [4, .008]]) { const o = ctx.createOscillator(), g = ctx.createGain(), q = at + .1 + i * 1.5 + (i % 2) * .05; o.frequency.value = hz(m) * k; g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(v, q + .008); g.gain.exponentialRampToValueAtTime(.0001, q + 2.6 / k); o.connect(g).connect(bed); o.start(q); o.stop(q + 2.7); } });
    at += 6; bar++; } };
  return { run, hall, level: (v, s = 1) => bed.gain.setTargetAtTime(v, ctx.currentTime, s) };
}

// In a conversation, cut the dead air either side of the words so replies come quickly.
function tighten(buf, from, to) {
  const sr = buf.sampleRate, win = Math.floor(sr * .05), n = Math.floor((Math.min(to, buf.duration) - from) / .05), r = new Float32Array(Math.max(0, n)), m = measure(buf, from, to), d = buf.getChannelData(m.r > m.l ? 1 : 0);
  for (let i = 0; i < n; i++) { let q = 0, a = Math.floor(from * sr) + i * win; for (let k = 0; k < win; k += 2) q += (d[a + k] || 0) ** 2; r[i] = Math.sqrt(q / (win / 2)); }
  const top = Math.max(...r), on = top * .14; let a = 0, b = n - 1; const talk = i => r[i] > on && r[i + 1] > on;
  while (a < n - 1 && !talk(a)) a++; while (b > a && !(r[b] > on && r[b - 1] > on)) b--;
  return m.silent || b - a < 6 ? [from, to] : [Math.max(from, from + a * .05 - .45), Math.min(to, from + b * .05 + .8)];
}

const TYPES = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.4d0028,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm", "video/mp4"];
async function grab(url) { const r = await fetch(url); if (!r.ok) throw new Error("couldn't fetch a clip (" + r.status + ")"); return r.blob(); }
const fonts = () => Promise.all([document.fonts.load("100px 'IM Fell English SC'"), document.fonts.load("50px 'IM Fell English'")]).catch(() => {});

// ctx must be created in the click itself: Safari refuses to start sound any later.
async function make(plan, say, cancelled = () => false, ctx = new AudioContext()) {
  const type = TYPES.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  if (!type) throw new Error("this browser can't make video. Use an up-to-date Chrome on the MacBook");
  await Promise.race([ctx.resume(), wait(4000)]);
  if (ctx.state !== "running") throw new Error("the browser wouldn't start the sound. Press Try again, or use Chrome");
  await Promise.race([fonts(), wait(5000)]);
  const stop = () => { if (cancelled()) throw new Error("stopped"); };
  const steps = plan.steps.map(s => ({ ...s })), report = [];
  let lock = null, rec = null, tick = null;
  try {
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i]; stop(); say("Collecting the scenes", i / steps.length);
      if (s.kind === "card") for (const v of s.voices) v.audio = await ctx.decodeAudioData(await (await grab(v.url)).arrayBuffer());
      else if (s.url) { s.blob = await grab(s.url); try { s.audio = await ctx.decodeAudioData(await s.blob.arrayBuffer()); } catch { s.audio = null; } }
      if (s.snappy && s.audio) [s.trim_in, s.trim_out] = tighten(s.audio, s.trim_in || 0, s.trim_out ?? s.duration);
      if (s.kind === "card") { s.lead = s.title ? 1.9 : .6; s.len = Math.max(s.title ? 6 : 3, s.lead + s.voices.reduce((a, v) => a + v.audio.duration + .3, 0) + (s.title ? 1.4 : .7)); }
    }
    await loadPics(steps);
    steps.push({ kind: "credits", len: 7 + plan.credits.length * .9 });

    // Straight cuts inside a conversation, gentle fades everywhere else.
    steps.forEach((s, i) => { s.cutIn = s.kind === "clip" && steps[i - 1]?.kind === "clip"; s.cutOut = s.kind === "clip" && steps[i + 1]?.kind === "clip"; });
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d", { alpha: false });
    const out = ctx.createMediaStreamDestination(), limit = ctx.createDynamicsCompressor(), trim = ctx.createGain();
    limit.threshold.value = -8; limit.ratio.value = 16; limit.attack.value = .003; limit.release.value = .15; trim.gain.value = 1.7;
    limit.connect(trim).connect(out); // goes to the file only, never the speakers

    const music = score(ctx, limit);

    // Load a clip and park it on its first frame, ready to go without a gap.
    const prep = async s => {
      if (s.kind !== "clip" || s.v) return; const v = document.createElement("video"); s.v = v; v.playsInline = true; v.muted = !!s.audio; v.preload = "auto"; v.style.cssText = "position:fixed;left:0;top:0;width:4px;height:4px;opacity:.01;pointer-events:none;z-index:19"; document.body.append(v); v.src = URL.createObjectURL(s.blob);
      await new Promise((r, x) => { v.onloadeddata = r; v.onerror = () => x(new Error(`${s.name}'s clip won't open`)); setTimeout(() => x(new Error(`${s.name}'s clip took too long to open`)), 30000); v.load(); });
      const real = isFinite(v.duration) && v.duration > 0 ? v.duration : s.duration; s.in = s.trim_in || 0; s.outAt = Math.min(s.trim_out ?? real, real); s.len = Math.max(.3, s.outAt - s.in);
      v.currentTime = s.in + .001; await Promise.race([new Promise(r => v.onseeked = r), wait(2000)]);
      const m = s.audio ? measure(s.audio, s.in, s.outAt) : { l: 1, r: 0 }; report.push({ shot: s.shot, name: s.name, ...m });
      // Picture and sound play separately: the silent video needs no permission, and its own sound is started to match it.
      const src = s.audio ? ctx.createBufferSource() : ctx.createMediaElementSource(v), split = ctx.createChannelSplitter(2), l = ctx.createGain(), r = ctx.createGain(); s.vol = ctx.createGain(); s.vol.channelCount = 1; s.vol.channelCountMode = "explicit";
      if (s.audio) { src.buffer = s.audio; s.src = src; }
      l.gain.value = m.l; r.gain.value = m.r; s.vol.gain.value = 0;
      if (s.audio?.numberOfChannels === 1) src.connect(l); else { src.connect(split); split.connect(l, 0); split.connect(r, 1); r.connect(s.vol); }
      l.connect(s.vol); s.vol.connect(limit);
    };
    for (const s of steps) if (s.kind === "clip") s.len = (s.trim_out ?? s.duration) - (s.trim_in || 0);
    const total = steps.reduce((a, s) => a + s.len, 0);
    try { lock = await navigator.wakeLock?.request("screen"); } catch {}

    let cur = null, t0 = 0;
    const draw = () => {
      if (!cur) { c.fillStyle = "#000"; c.fillRect(0, 0, W, H); return; }
      const s = cur, t = s.kind === "clip" ? Math.max(0, s.v.currentTime - s.in) : (performance.now() - t0) / 1000;
      if (s.kind === "card") drawCard(c, s, t);
      else if (s.kind === "credits") drawCredits(c, plan.credits, t, s.len);
      else {
        const v = s.v, vw = v.videoWidth, vh = v.videoHeight; if (!vw && s.cutOut) return; c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
        if (vw) { const k = (vw >= vh ? Math.max : Math.min)(W / vw, H / vh), w = vw * k, h = vh * k; c.drawImage(v, (W - w) / 2, (H - h) / 2, w, h); }
        age(c);
        if (s.caption && t < 4.2) { // a name only where it is part of the joke, and never the actor's
          c.save(); c.globalAlpha = ease(Math.min(t - .3, 4.2 - t) / .8); const g = c.createLinearGradient(0, 760, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.7)"); c.fillStyle = g; c.fillRect(0, 760, W, 320);
          c.textAlign = "left"; c.shadowColor = "#000"; c.shadowBlur = 18; c.fillStyle = "#f3d69a"; c.font = `104px ${SERIF}`; const [big, small] = s.caption.split("|"); c.fillText(big, 110, small ? 946 : 1000); if (small) { c.fillStyle = "#fff6e0"; c.font = `50px ${ITAL}`; c.fillText(small, 114, 1010); } c.restore();
        }
      }
      const q = s.kind === "clip" ? .35 : 1, f = Math.min(1, s.cutIn ? 1 : t / q, s.cutOut ? 1 : Math.max(0, s.len - t) / q); if (f < 1) { c.globalAlpha = 1 - Math.max(0, f); c.fillStyle = "#000"; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    };
    // A worker keeps time so the picture stays steady even if the tab is busy.
    tick = new Worker(URL.createObjectURL(new Blob([`let ok=1;onmessage=()=>ok=1;setInterval(()=>{if(ok){ok=0;postMessage(0)}},${1000 / FPS})`], { type: "text/javascript" }))); tick.onmessage = () => { music.run(); draw(); setTimeout(() => tick.postMessage(0)); }; // never queue up frames we are too busy to draw

    await prep(steps.find(s => s.kind === "clip") || {});
    const stream = new MediaStream([...cv.captureStream(FPS).getVideoTracks(), ...out.stream.getAudioTracks()]), parts = [];
    draw(); rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 12e6, audioBitsPerSecond: 192e3 }); rec.ondataavailable = e => e.data.size && parts.push(e.data);
    const ended = new Promise((r, x) => { rec.onstop = r; rec.onerror = e => x(e.error || new Error("recorder failed")); }); rec.start(1000);

    let done = 0;
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i], next = steps.slice(i + 1).find(x => x.kind === "clip"); await prep(s);
      if (s.kind === "clip") { await Promise.race([s.v.play(), wait(5000).then(() => { throw new Error(`${s.name}'s clip wouldn't play`); })]); if (s.src) s.src.start(ctx.currentTime, s.v.currentTime); s.vol.gain.setTargetAtTime(1, ctx.currentTime, .05); music.level(.1, .6); }
      else if (s.voices) { let at = ctx.currentTime + s.lead; for (const v of s.voices) { // one narrator after the other; only he gets the echo
        const n = ctx.createBufferSource(), g = ctx.createGain(), m = measure(v.audio, 0, v.audio.duration); n.buffer = v.audio; g.gain.value = m.gain || 1; n.connect(g); g.connect(limit);
        if (v.who !== "her") { const room = ctx.createGain(); room.gain.value = .2; g.connect(room).connect(music.hall); } n.start(at); at += v.audio.duration + .3; } }
      if (s.kind !== "clip") music.level(s.kind === "credits" ? 1 : .6, .9);
      t0 = performance.now(); cur = s; if (next) prep(next).catch(() => { next.v = null; });
      const began = performance.now(); let fading = false;
      for (;;) {
        stop(); const t = s.kind === "clip" ? s.v.currentTime - s.in : (performance.now() - t0) / 1000;
        if (s.kind === "clip" && !s.seen && t > Math.min(.6, s.len / 2)) { // never hand over a film with blank scenes
          s.seen = true; const p = layer(16, 9), k = p.getContext("2d", { willReadFrequently: true }); k.drawImage(s.v, 0, 0, 16, 9); const d = k.getImageData(0, 0, 16, 9).data; let top = 0; for (let j = 0; j < d.length; j += 4) top = Math.max(top, d[j], d[j + 1], d[j + 2]);
          if (!s.v.videoWidth || top < 6) throw new Error(`${s.name}'s scene has no picture in this browser`);
        }
        if (s.kind === "clip" && !fading && t > s.len - .2) { fading = true; s.vol.gain.setTargetAtTime(0, ctx.currentTime, .05); }
        say("Making your film", Math.min(1, (done + Math.min(t, s.len)) / total), total - done - t);
        if (t >= s.len - .02 || s.v?.ended || 0) break;
        if (performance.now() - began > (s.len + 10) * 1000) throw new Error(`${s.name ? s.name + "'s scene" : "a card"} got stuck`); await wait(25);
      }
      done += s.len; if (s.v) { s.v.pause(); s.v.remove(); try { s.src?.stop(); } catch {} const u = s.v.src; s.v = { currentTime: s.in + s.len, videoWidth: 0 }; URL.revokeObjectURL(u); s.blob = null; }
    }
    cur = null; await wait(400); rec.stop(); await ended;
    return { blob: new Blob(parts, { type: type.split(";")[0] }), ext: type.includes("mp4") ? "mp4" : "webm", report, seconds: total };
  } finally {
    tick?.terminate(); if (rec && rec.state !== "inactive") rec.stop(); steps.forEach(s => { s.v?.pause?.(); s.v?.remove?.(); }); lock?.release?.().catch(() => {}); ctx.close().catch(() => {});
  }
}

/* ---------- Everything in pieces, for anyone who wants to edit by hand ---------- */
async function pack(plan, say) {
  await fonts(); await loadPics(plan.steps); const zip = new JSZip(), rows = []; let n = 0;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d"), png = () => new Promise(r => cv.toBlob(r, "image/png"));
  for (const s of plan.steps) {
    say("Packing the pieces", n / plan.steps.length); const no = String(++n).padStart(2, "0");
    if (s.kind === "card") {
      drawCard(c, s, 5); zip.file(`${no} PICTURE.png`, await png()); for (const [i, v] of s.voices.entries()) zip.file(`${no} VOICE ${i + 1} ${v.who}.mp3`, await grab(v.url));
      rows.push([no, "Picture card" + (s.voices.length ? " + narrators" : ""), s.voices.length ? "Put the voice files underneath in order, and stretch the picture until they have finished." : "Leave it on screen for 4 seconds."]);
    } else {
      zip.file(`${no} SCENE ${s.name}.${s.path.split(".").pop()}`, await grab(s.url));
      rows.push([no, `Scene: ${s.name}`, `Use ${(+s.trim_in).toFixed(1)}s to ${s.trim_out != null ? (+s.trim_out).toFixed(1) + "s" : "the end"}.`]);
    }
  }
  drawCredits(c, plan.credits, 99, 10); zip.file(`${String(++n).padStart(2, "0")} CREDITS.png`, await png()); rows.push([String(n).padStart(2, "0"), "Credits", "Leave it on screen for 8 seconds."]);
  const esc = x => String(x).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  zip.file("00 START HERE.html", `<!DOCTYPE html><html lang="en-GB"><meta charset="utf-8"><title>Start here</title><style>body{font:18px/1.5 system-ui;max-width:800px;margin:40px auto;padding:0 20px;color:#222}td,th{text-align:left;padding:8px 12px;border-bottom:1px solid #ddd;vertical-align:top}.n{background:#fff3d6;padding:14px 18px;border-radius:12px}</style>
<h1>Start here</h1><p class="n"><b>You probably don't need this folder.</b> The "Make the film" button in the studio joins all of this up for you. These are the separate pieces, as a backup or for editing by hand. Spoilers inside!</p>
<h2>Putting it together in iMovie</h2><ol><li>Open iMovie, choose <b>Create New</b>, then <b>Movie</b>.</li><li>Drag in every file except this one.</li><li>Put the pictures and scenes on the timeline in number order.</li><li>Put each narrator file under the picture with the same number.</li><li>Trim each scene to the times below.</li><li>If a scene is quiet, select it, click the speaker icon and choose <b>Auto</b>.</li><li>Choose <b>Share</b>, then <b>Export File</b>.</li></ol>
<h2>The order</h2><table><tr><th>No.</th><th>What</th><th>What to do</th></tr>${rows.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</table></html>`);
  say("Zipping it up", 1); return zip.generateAsync({ type: "blob", compression: "STORE" });
}
return { make, pack, drawCard, measure, tighten };
})();
