/* Joins the kept takes into one finished film, in the browser: picture cards, narrator, name captions, level sound, credits.
   No story text lives here. Everything about the story arrives from the database as a plan. */
window.FilmKit = (() => {
const W = 1920, H = 1080, FPS = 30;
const wait = ms => new Promise(r => setTimeout(r, ms));
const TAU = Math.PI * 2;

/* ---------- The look: candlelight, snow, fog and film grain. All drawn here, no image files. ---------- */
const TITLE = "'Film Title',Futura,sans-serif", TEXT = "'Film Text',Futura,sans-serif", CREAM = "#fbe9c6"; // Josefin Sans, semi-bold and regular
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
// A steam train in the snow. Stopped with its lamp on, or (going = 1) rolling home under the moon.
const coach = () => once("coach", () => { const v = layer(400, 200), k = v.getContext("2d"); k.fillStyle = "#4b1416"; k.beginPath(); k.roundRect(6, 30, 388, 112, [26, 26, 4, 4]); k.fill(); k.fillStyle = "#b98243"; k.fillRect(10, 104, 380, 4); k.fillStyle = "#0a0a10"; k.fillRect(0, 140, 400, 12); for (const x of [60, 110, 290, 340]) { k.beginPath(); k.arc(x, 160, 19, 0, TAU); k.fill(); } k.fillStyle = "#e8f0fa"; k.beginPath(); k.moveTo(4, 46); k.quadraticCurveTo(20, 18, 60, 20); k.lineTo(340, 20); k.quadraticCurveTo(380, 18, 396, 46); k.quadraticCurveTo(300, 32, 200, 40); k.quadraticCurveTo(90, 30, 4, 46); k.fill(); return v; });
const engine = () => once("engine", () => { const v = layer(520, 260), k = v.getContext("2d"); k.fillStyle = "#10301f"; k.fillRect(10, 60, 130, 140); k.fillRect(130, 104, 300, 92); k.fillStyle = "#0c1410"; k.beginPath(); k.arc(430, 150, 47, 0, TAU); k.fill(); k.fillRect(372, 40, 36, 70); k.beginPath(); k.moveTo(360, 26); k.lineTo(420, 26); k.lineTo(408, 54); k.lineTo(372, 54); k.fill(); k.beginPath(); k.ellipse(270, 106, 30, 26, 0, Math.PI, TAU); k.fill(); k.fillStyle = "#b98243"; for (const x of [190, 250, 320]) k.fillRect(x, 104, 6, 92); k.fillRect(366, 44, 48, 6); k.fillStyle = "#ffc56e"; k.beginPath(); k.roundRect(46, 84, 58, 46, 6); k.fill(); k.fillStyle = "#0a0a10"; k.fillRect(0, 192, 470, 16); k.beginPath(); k.moveTo(452, 196); k.lineTo(512, 244); k.lineTo(440, 244); k.fill(); for (const [x, q] of [[60, 30], [140, 30], [220, 30], [330, 20], [390, 20]]) { k.fillStyle = "#0a0a10"; k.beginPath(); k.arc(x, 244 - q, q, 0, TAU); k.fill(); k.strokeStyle = "#7c2022"; k.lineWidth = 4; k.beginPath(); k.arc(x, 244 - q, q * .62, 0, TAU); k.stroke(); } k.fillStyle = "#e8f0fa"; k.beginPath(); k.moveTo(0, 66); k.quadraticCurveTo(74, 36, 150, 66); k.quadraticCurveTo(80, 56, 0, 66); k.fill(); return v; });
function railway(c, t, going) {
  wood(c, going ? t * 5 : t * .5, ["#050b1c", "#10264a", "#46607c"], ["#27405a", "#12253a", "#0a1828", "150,180,210"], 14);
  lit(c, () => { dab(c, "190,210,240", 1560, 190, 420, .34); dab(c, "255,250,235", 1560, 190, 70, 1); dab(c, "255,250,235", 1560, 190, 58, 1); });
  const y = 900, g = c.createLinearGradient(0, y - 6, 0, H); g.addColorStop(0, "#7c98b5"); g.addColorStop(.3, "#35506c"); g.addColorStop(1, "#0a1626"); c.fillStyle = g; c.fillRect(0, y, W, H); c.fillStyle = "#1a120d"; for (let x = -60 - (going ? t * 130 % 60 : 0); x < W + 60; x += 60) c.fillRect(x, y, 34, 9); c.fillStyle = "#93a7bb"; c.fillRect(0, y - 4, W, 5);
  const nose = going ? 900 + t * 46 : 1470, bob = going ? Math.abs(Math.sin(t * 9)) * 2 : 0, f = .86 + .1 * Math.sin(t * 5), ex = nose - 470, cars = [1, 2, 3, 4, 5].map(i => ex - 404 * i + 4);
  for (const x of cars) { if (x < -420) continue; c.drawImage(coach(), x, y - 180 - bob, 400, 200); c.fillStyle = `rgba(255,196,105,${f})`; for (let i = 0; i < 6; i++) { c.beginPath(); c.roundRect(x + 30 + i * 59, y - 126 - bob, 42, 40, 7); c.fill(); } }
  c.drawImage(engine(), ex, y - 248 - bob);
  for (let i = 0; i < 16; i++) { const k = (t * (going ? .3 : .12) + i / 16) % 1; dab(c, "205,216,232", ex + 390 - k * (going ? 620 : 130) + Math.sin(i * 2.3) * 22, y - 226 - k * (going ? 210 : 330), 34 + k * 130, .42 * (1 - k)); }
  lit(c, () => { for (const x of cars) dab(c, "255,160,70", x + 200, y - 96, 260, .3 * f, 130), dab(c, "255,170,80", x + 200, y + 40, 260, .3 * f, 44); dab(c, "255,220,150", ex + 474, y - 100, 62, 1); dab(c, "255,214,140", ex + 780, y - 70, 430, .42, 120); });
  snow(c, t * (going ? 1.6 : 1), going ? -170 : 14);
}
// A golden statue on a plinth. breathe = it isn't quite as still as it should be. drop = 0 to 1, how far its head has fallen.
function statue(c, x, y, z, t, { breathe = 0, drop = 0, duster = 0, shine = 1 } = {}) {
  c.save(); c.translate(x, y); c.scale(z, z); const gold = (a, b) => { const g = c.createLinearGradient(a, 0, b, 0); for (const [o, k] of [[0, "#6b430f"], [.3, "#ffe9a3"], [.55, "#d79a2e"], [.8, "#f4cd6d"], [1, "#5c390c"]]) g.addColorStop(o, k); return g; };
  const st = c.createLinearGradient(-110, 0, 110, 0); st.addColorStop(0, "#4b4a55"); st.addColorStop(.35, "#c9c6cf"); st.addColorStop(1, "#45434e"); c.fillStyle = st; c.fillRect(-92, -92, 184, 92); c.fillRect(-112, -106, 224, 18); c.fillRect(-112, -14, 224, 18); c.fillStyle = "#b98243"; c.beginPath(); c.roundRect(-46, -68, 92, 30, 4); c.fill();
  const b = 1 + breathe * .05 * Math.sin(t * 2.6); c.translate(0, -106); c.fillStyle = gold(-60, 60);
  c.fillRect(-34, -92, 26, 92); c.fillRect(8, -92, 26, 92); c.beginPath(); c.ellipse(-26, -4, 26, 11, 0, 0, TAU); c.ellipse(28, -4, 26, 11, 0, 0, TAU); c.fill();
  c.fillStyle = gold(-80, 80); c.beginPath(); c.moveTo(-50 * b, -216); c.quadraticCurveTo(-88, -110, -74, -56); c.lineTo(74, -56); c.quadraticCurveTo(88, -110, 50 * b, -216); c.fill(); c.strokeStyle = "#7a4d12"; c.lineWidth = 5; c.beginPath(); c.moveTo(-70, -118); c.lineTo(70, -118); c.stroke();
  c.lineCap = "round"; c.lineWidth = 27; c.strokeStyle = gold(-120, 120); c.beginPath(); c.moveTo(-46, -200); c.lineTo(-84, -156); c.lineTo(-48, -122); c.stroke(); c.beginPath(); c.moveTo(46, -200); c.lineTo(92, -236); c.lineTo(112, -296); c.stroke();
  if (duster) { c.lineWidth = 9; c.strokeStyle = "#8a5a1a"; c.beginPath(); c.moveTo(112, -290); c.lineTo(130, -352); c.stroke(); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? "#ffe9a3" : "#d79a2e"; c.beginPath(); c.ellipse(134 + Math.cos(i * .7) * 22, -374 + Math.sin(i * .7) * 22, 20, 12, i * .7, 0, TAU); c.fill(); } }
  else { c.lineWidth = 9; c.strokeStyle = "#f4cd6d"; c.beginPath(); c.moveTo(100, -268); c.lineTo(142, -402); c.stroke(); c.beginPath(); c.moveTo(88, -318); c.lineTo(140, -302); c.stroke(); }
  c.save(); const f = drop * drop; c.translate(drop * 190, -262 + f * 352 - Math.sin(Math.min(1, drop * 2.2) * Math.PI) * 24); c.rotate(drop * 5.4 + (drop ? 0 : breathe * .03 * Math.sin(t * 1.3)));
  c.fillStyle = gold(-44, 44); c.beginPath(); c.ellipse(0, 0, 41, 47, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-40, -28); c.lineTo(-46, -78); c.lineTo(-22, -54); c.lineTo(0, -88); c.lineTo(22, -54); c.lineTo(46, -78); c.lineTo(40, -28); c.fill(); c.fillStyle = "#7a4d12"; c.beginPath(); c.ellipse(0, 10, 9, 12, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(0, 20); c.quadraticCurveTo(-28, 12, -34, 27); c.quadraticCurveTo(-14, 32, 0, 24); c.quadraticCurveTo(14, 32, 34, 27); c.quadraticCurveTo(28, 12, 0, 20); c.fill();
  const open = breathe && t % 3.4 > 2.5; for (const s of [-1, 1]) { if (open) { c.fillStyle = "#fff"; c.beginPath(); c.arc(s * 16, -8, 9, 0, TAU); c.fill(); c.fillStyle = "#201005"; c.beginPath(); c.arc(s * 16 + Math.sin(t * 5) * 4, -8, 4.5, 0, TAU); c.fill(); } else { c.strokeStyle = "#7a4d12"; c.lineWidth = 4; c.beginPath(); c.moveTo(s * 16 - 8, -8); c.lineTo(s * 16 + 8, -8); c.stroke(); } }
  c.restore(); c.restore(); if (shine) lit(c, () => { for (let i = 0; i < 7; i++) { const k = Math.max(0, Math.sin(t * 1.7 + i * 2.1)); dab(c, "255,240,190", x + Math.sin(i * 5.3) * 90 * z, y - (150 + i * 42) * z, 20 * z * k, k); } });
}
function hall(c, t) { // a museum at night: pillars, pictures, and moonlight across the floor
  grad(c, "#04060f", "#101a30", "#0a0f1c"); const g = c.createLinearGradient(0, 900, 0, H); g.addColorStop(0, "#2b3650"); g.addColorStop(1, "#070b15"); c.fillStyle = g; c.fillRect(0, 900, W, 180);
  for (const x of [120, 470, 1450, 1800]) { const q = c.createLinearGradient(x - 60, 0, x + 60, 0); q.addColorStop(0, "#131b2e"); q.addColorStop(.35, "#55668a"); q.addColorStop(1, "#0d1423"); c.fillStyle = q; c.fillRect(x - 46, 0, 92, 890); c.fillRect(x - 66, 872, 132, 34); }
  for (const [x, w, h] of [[295, 170, 200], [1625, 170, 200]]) { c.fillStyle = "#8a6224"; c.fillRect(x - w / 2, 560, w, h); c.fillStyle = "#1a2136"; c.fillRect(x - w / 2 + 14, 574, w - 28, h - 28); c.fillStyle = "#47536f"; c.beginPath(); c.arc(x, 648, 32, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, 740, 56, 48, 0, Math.PI, TAU); c.fill(); }
  lit(c, () => { c.globalAlpha = .1; c.fillStyle = "#a9c4ff"; for (const [a, b] of [[760, 560], [960, 780], [1160, 1000]]) { c.beginPath(); c.moveTo(a - 50, 0); c.lineTo(a + 50, 0); c.lineTo(b + 260, H); c.lineTo(b + 40, H); c.fill(); } c.globalAlpha = 1; for (let i = 0; i < 26; i++) dab(c, "200,215,255", 620 + (i * 137 + t * 8) % 700, 300 + (i * 83 + t * 11) % 600, 5, .25 + .2 * Math.sin(t + i)); });
}
const ART = {
  // The museum pictures.
  museum(c, t) { hall(c, t); lit(c, () => dab(c, "255,200,110", 960, 760, 460, .4)); statue(c, 960, 985, .93, t); },
  door(c, t) { // three knocks, and somebody's shadow under the door
    grad(c, "#060308", "#1b1014", "#0c0709"); c.fillStyle = "#2c1a14"; c.beginPath(); c.roundRect(640, 520, 640, 480, [320, 320, 0, 0]); c.fill(); const jolt = [1.2, 1.75, 2.3].some(k => t % 5.5 > k && t % 5.5 < k + .14) ? 7 : 0;
    lit(c, () => dab(c, "255,190,110", 960, 1000, 620, .5, 110)); c.save(); c.translate(0, jolt ? -3 : 0); for (const s of [-1, 1]) { const q = c.createLinearGradient(960, 0, 960 + s * 290, 0); q.addColorStop(0, "#5f3319"); q.addColorStop(1, "#371b0c"); c.fillStyle = q; c.beginPath(); c.moveTo(960 + s * 4, 548); c.quadraticCurveTo(960 + s * 270, 560, 960 + s * 288, 820); c.lineTo(960 + s * 288, 978); c.lineTo(960 + s * 4, 978); c.fill(); c.strokeStyle = "#2a1308"; c.lineWidth = 6; for (const x of [100, 195]) { c.beginPath(); c.moveTo(960 + s * x, 572 + x * .3); c.lineTo(960 + s * x, 978); c.stroke(); } c.fillStyle = "#b98243"; c.beginPath(); c.arc(960 + s * 52, 800, 19, 0, TAU); c.fill(); c.strokeStyle = "#e5b765"; c.lineWidth = 8; c.beginPath(); c.arc(960 + s * 52, 826 - jolt * 2, 27, 0, TAU); c.stroke(); } c.restore();
    c.fillStyle = "#ffd08a"; c.fillRect(676, 980, 568, 16); c.fillStyle = "#120806"; const w = Math.sin(t * .8) * 22; c.fillRect(890 + w, 980, 46, 16); c.fillRect(978 + w, 980, 46, 16); c.fillStyle = "#170d0c"; c.fillRect(0, 996, W, 84);
    lit(c, () => { dab(c, "255,180,90", 960, 1010, 560, .4, 60); if (jolt) for (let i = 0; i < 10; i++) dab(c, "255,230,190", 700 + i * 58, 560 + (i * 53 % 160), 10, .6); for (const x of [470, 1450]) { const f = .85 + .15 * Math.sin(t * 8 + x); dab(c, "255,150,60", x, 700, 260, .6 * f); dab(c, "255,225,150", x, 700, 24, 1, 42); } });
  },
  gallery(c, t) { hall(c, t); lit(c, () => { const x = 960 + Math.sin(t * .9) * 70; dab(c, "255,240,200", x, 720, 360, .6); }); statue(c, 960, 985, .93, t, { breathe: 1 }); },
  rooftops(c, t) { // somebody is getting away, carrying something heavy
    wood(c, t, ["#040817", "#132651", "#4a5d8c"], ["#1c2b4c", "#101b34", "#0a1224", "130,150,200"], 12); lit(c, () => { dab(c, "200,215,255", 960, 690, 560, .5); dab(c, "255,252,238", 960, 690, 205, 1); dab(c, "255,252,238", 960, 690, 190, .9); });
    const step = t * 42, hop = Math.abs(Math.sin(t * 4.4)) * 13, x = 620 + step, y = 893 - hop; c.fillStyle = "#050914"; c.beginPath(); c.moveTo(0, 940); for (let i = 0; i < 9; i++) { const a = i * 240 - 60; c.lineTo(a, 905 + (i % 3) * 14); c.lineTo(a + 120, 893 + (i % 2) * 10); } c.lineTo(W, 910); c.lineTo(W, H); c.lineTo(0, H); c.fill(); for (const a of [230, 1330, 1640]) { c.fillRect(a, 806, 56, 110); c.fillRect(a - 8, 800, 72, 14); }
    c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle = "#050914"; c.lineCap = "round"; c.lineWidth = 17; const a = Math.sin(t * 8.8) * 26; c.beginPath(); c.moveTo(0, -66); c.lineTo(a, -30); c.lineTo(a - 12, 4 + hop * .5); c.moveTo(0, -66); c.lineTo(-a, -30); c.lineTo(-a - 12, 4 + hop * .5); c.stroke(); c.beginPath(); c.moveTo(-18, -140); c.lineTo(22, -140); c.lineTo(20, -58); c.lineTo(-22, -58); c.fill(); c.beginPath(); c.moveTo(-10, -140); c.quadraticCurveTo(-90, -100 + Math.sin(t * 6) * 10, -112, -50 + Math.sin(t * 5) * 14); c.lineTo(-16, -62); c.fill(); c.beginPath(); c.arc(16, -162, 22, 0, TAU); c.fill(); c.fillRect(-12, -182, 60, 9); c.fillRect(0, -206, 34, 28);
    c.lineWidth = 14; c.beginPath(); c.moveTo(10, -126); c.lineTo(42, -176); c.stroke(); c.translate(-4, -206); c.rotate(-.08 + Math.sin(t * 8.8) * .04); c.fillStyle = "#b8842c"; c.beginPath(); c.roundRect(-92, -34, 150, 44, 18); c.fill(); c.fillRect(-150, -30, 70, 15); c.fillRect(-150, -9, 70, 15); c.beginPath(); c.arc(80, -12, 25, 0, TAU); c.fill(); c.beginPath(); c.moveTo(94, -36); c.lineTo(130, -40); c.lineTo(112, -24); c.lineTo(136, -12); c.lineTo(112, -2); c.lineTo(130, 14); c.lineTo(94, 12); c.fill(); c.fillStyle = "#ffe9a3"; c.fillRect(-84, -30, 130, 6); if (t % 2.6 > 1.5) { c.fillStyle = "#fff"; c.beginPath(); c.arc(86, -22, 8, 0, TAU); c.fill(); c.fillStyle = "#100"; c.beginPath(); c.arc(88, -22, 3.5, 0, TAU); c.fill(); } c.restore();
  },
  unveiled(c, t, len = 12) { // a brand new statue, for now
    hall(c, t); lit(c, () => { dab(c, "255,205,120", 960, 760, 620, .55); }); const k = Math.max(0, Math.min(1, (t - (len - 4)) / .8)); for (const s of [-1, 1]) { c.strokeStyle = "#b98243"; c.lineWidth = 8; c.beginPath(); c.moveTo(960 + s * 250, 985); c.lineTo(960 + s * 250, 880); c.stroke(); c.strokeStyle = "#8d1f22"; c.lineWidth = 15; c.beginPath(); c.moveTo(960 + s * 250, 892); c.quadraticCurveTo(960 + s * 340, 950, 960 + s * 440, 892); c.stroke(); c.strokeStyle = "#b98243"; c.lineWidth = 8; c.beginPath(); c.moveTo(960 + s * 440, 985); c.lineTo(960 + s * 440, 880); c.stroke(); }
    statue(c, 960, 985, .93, t, { duster: 1, drop: k }); const r = rnd(12); for (let i = 0; i < 70; i++) { c.save(); c.translate((r() * W + Math.sin(t + i) * 24) % W, (r() * H + t * (50 + r() * 60)) % H); c.rotate(t * 2 + i); c.fillStyle = ["#f0c777", "#c8433f", "#4f9a6b", "#eef3fa"][i % 4]; c.fillRect(-6, -3, 12, 6); c.restore(); }
  },
  // The hotel pictures.
  hotel(c, t) {
    wood(c, t * .4, ["#050b1c", "#10264a", "#4a6480"], ["#27405a", "#12253a", "#0a1828", "150,180,210"], 14); const g = c.createLinearGradient(0, 880, 0, H); g.addColorStop(0, "#7c98b5"); g.addColorStop(1, "#13243a"); c.fillStyle = g; c.beginPath(); c.ellipse(960, 1290, 1900, 400, 0, 0, TAU); c.fill();
    const block = (x, y, w, h) => { c.fillStyle = "#3a1a22"; c.fillRect(x, y, w, h); c.fillStyle = "#1c2433"; c.beginPath(); c.moveTo(x - 14, y); c.lineTo(x + 24, y - 58); c.lineTo(x + w - 24, y - 58); c.lineTo(x + w + 14, y); c.fill(); c.fillStyle = "#eaf1fa"; c.beginPath(); c.moveTo(x + 16, y - 46); c.quadraticCurveTo(x + w / 2, y - 82, x + w - 16, y - 46); c.quadraticCurveTo(x + w / 2, y - 52, x + 16, y - 46); c.fill(); };
    block(430, 660, 360, 250); block(1130, 660, 360, 250); block(740, 600, 440, 310); const r = rnd(4);
    const win = (x, y) => { const on = r() > .22, f = .8 + .2 * Math.sin(t * (1 + r() * 2) + r() * 6); c.fillStyle = on ? `rgba(255,198,110,${f})` : "#1a1420"; c.beginPath(); c.roundRect(x, y, 34, 48, [17, 17, 3, 3]); c.fill(); };
    for (let j = 0; j < 3; j++) { for (let i = 0; i < 5; i++) { win(456 + i * 62, 682 + j * 74); win(1182 + i * 60, 682 + j * 74); } for (let i = 0; i < 6; i++) if (j < 2 || i < 1 || i > 4) win(772 + i * 68, 628 + j * 78); }
    c.fillStyle = "#b98243"; c.fillRect(850, 800, 220, 12); c.fillStyle = "#6b1a1c"; c.beginPath(); c.moveTo(850, 812); c.lineTo(1070, 812); c.lineTo(1094, 842); c.lineTo(826, 842); c.fill(); c.fillStyle = "#ffd08a"; c.fillRect(905, 842, 110, 70); c.fillStyle = "#3b1a0e"; c.fillRect(957, 842, 6, 70); c.fillStyle = "#8d1f22"; c.beginPath(); c.moveTo(908, 912); c.lineTo(1012, 912); c.lineTo(1130, H); c.lineTo(790, H); c.fill();
    lit(c, () => { dab(c, "255,170,80", 960, 860, 420, .5); dab(c, "255,160,70", 960, 760, 760, .25, 260); for (let i = 0; i < 24; i++) dab(c, ["255,90,70", "110,220,130", "255,214,120", "120,170,255"][i % 4], 440 + i * 45.5, 668 - (i > 6 && i < 17 ? 62 : 0) + Math.sin(i * 1.7) * 6, 15, .55 + .45 * Math.sin(t * 2.4 + i * 1.3)); for (const x of [812, 1108]) { dab(c, "255,190,100", x, 880, 90, .8); dab(c, "255,245,215", x, 880, 18, 1); } }); snow(c, t);
  },
  kitchen(c, t) { // copper pans, steam, and one very empty roasting tin
    grad(c, "#0c0503", "#2c140a", "#1a0b05"); const f = .86 + .1 * Math.sin(t * 6);
    c.fillStyle = "#1d0e08"; for (let j = 0; j < 8; j++) for (let i = -1; i < 17; i++) c.fillRect(i * 120 + (j % 2) * 60 + 3, 540 + j * 40 + 3, 114, 34); c.fillStyle = "#7a4a1f"; c.fillRect(170, 552, 1580, 12);
    for (let i = 0; i < 8; i++) { const x = 270 + i * 197, q = 34 + (i * 37 % 26), sw = Math.sin(t * 1.2 + i) * 3, k = c.createRadialGradient(x - 14, 650, 4, x, 660, q * 1.5); k.addColorStop(0, "#ffd09a"); k.addColorStop(.35, "#c46a32"); k.addColorStop(1, "#5a2410"); c.fillStyle = "#4b2a14"; c.fillRect(x - 5 + sw / 2, 560, 10, 62); c.fillStyle = k; c.beginPath(); c.arc(x + sw, 655, q, 0, TAU); c.fill(); }
    c.fillStyle = "#6a3a1b"; c.fillRect(0, 900, W, 26); c.fillStyle = "#3a1c0c"; c.fillRect(0, 926, W, 160);
    const tin = c.createLinearGradient(0, 810, 0, 905); tin.addColorStop(0, "#9aa2ad"); tin.addColorStop(1, "#3c4250"); c.fillStyle = "#23262e"; c.beginPath(); c.ellipse(960, 822, 250, 34, 0, 0, TAU); c.fill(); c.fillStyle = tin; c.beginPath(); c.moveTo(710, 822); c.quadraticCurveTo(960, 892, 1210, 822); c.lineTo(1170, 902); c.lineTo(750, 902); c.fill(); c.strokeStyle = "#c3cad4"; c.lineWidth = 7; c.beginPath(); c.ellipse(960, 822, 250, 34, 0, 0, TAU); c.stroke();
    c.save(); c.translate(1010, 826); c.rotate(-.2); c.fillStyle = "#efe2c6"; c.fillRect(-60, -7, 120, 14); for (const [a, b] of [[-62, -9], [-62, 9], [62, -9], [62, 9]]) { c.beginPath(); c.arc(a, b, 13, 0, TAU); c.fill(); } c.restore(); // one bone left
    c.fillStyle = "rgba(240,226,200,.75)"; for (let i = 0; i < 6; i++) { const x = 1270 + i * 100, y = i % 2 ? 958 : 996; c.beginPath(); c.ellipse(x, y, 17, 14, 0, 0, TAU); c.fill(); for (let j = -1; j < 3; j++) { c.beginPath(); c.arc(x + 17 - Math.abs(j - .5) * 4, y - 15 + j * 11 + 4, 6, 0, TAU); c.fill(); } } // paw prints
    lit(c, () => { dab(c, "255,140,50", 260, 900, 620, .5 * f, 420); dab(c, "255,170,90", 960, 740, 760, .22, 300); for (let i = 0; i < 9; i++) { const k = (t * .12 + i / 9) % 1; dab(c, "215,205,195", 330 + Math.sin(i * 2 + t * .6) * 50 + k * 60, 880 - k * 420, 60 + k * 150, .2 * Math.sin(k * Math.PI)); } });
  },
  dining(c, t) { // a candlelit table, and a grand silver dome
    grad(c, "#0a0306", "#2a0d14", "#12050a"); for (let i = 0; i < 13; i++) { const x = i * 160 - 40, q = c.createLinearGradient(x, 0, x + 160, 0); q.addColorStop(0, "#2a0a10"); q.addColorStop(.5, "#571820"); q.addColorStop(1, "#2a0a10"); c.fillStyle = q; c.fillRect(x, 0, 160, 900); }
    const g = c.createLinearGradient(0, 880, 0, H); g.addColorStop(0, "#f2e6d2"); g.addColorStop(1, "#8c7a68"); c.fillStyle = g; c.beginPath(); c.ellipse(960, 1150, 1250, 290, 0, 0, TAU); c.fill();
    const lift = ease((t - 2.4) / 3) * 150, dome = c.createLinearGradient(760, 0, 1160, 0); for (const [o, k] of [[0, "#59606c"], [.28, "#f4f7fb"], [.5, "#9ba4b1"], [.8, "#dfe5ec"], [1, "#4c525d"]]) dome.addColorStop(o, k);
    c.fillStyle = "#7c8591"; c.beginPath(); c.ellipse(960, 944, 250, 38, 0, 0, TAU); c.fill(); c.fillStyle = "#dfe5ec"; c.beginPath(); c.ellipse(960, 936, 250, 36, 0, 0, TAU); c.fill(); c.fillStyle = "#aab3bf"; c.beginPath(); c.ellipse(960, 936, 190, 25, 0, 0, TAU); c.fill();
    c.save(); c.translate(0, -lift); c.fillStyle = dome; c.beginPath(); c.ellipse(960, 932, 200, 205, 0, Math.PI, TAU); c.ellipse(960, 932, 200, 26, 0, 0, Math.PI); c.fill(); c.fillStyle = "#b98243"; c.beginPath(); c.arc(960, 716, 17, 0, TAU); c.fill(); c.restore();
    for (const x of [430, 620, 1300, 1490]) { const y = x === 430 || x === 1490 ? 740 : 790, f = .85 + .15 * Math.sin(t * 8 + x); c.fillStyle = "#b98243"; c.fillRect(x - 7, y + 90, 14, 90); c.beginPath(); c.ellipse(x, y + 182, 46, 12, 0, 0, TAU); c.fill(); c.fillStyle = "#f6ecd8"; c.fillRect(x - 11, y, 22, 92); lit(c, () => { dab(c, "255,160,70", x, y - 20, 240, .5 * f); dab(c, "255,205,110", x, y - 22, 20, f, 40); dab(c, "255,250,225", x, y - 14, 9, 1, 20); }); }
    lit(c, () => { const k = ease((t - 3) / 2); for (let i = 0; i < 16; i++) dab(c, "255,236,180", 960 + Math.cos(i * 2.4) * (40 + i * 9), 915 - ((t * 24 + i * 23) % 130), 9, k * (.5 + .5 * Math.sin(t * 5 + i))); });
  },
  plate(c, t) { // one fork, hovering over nothing at all
    grad(c, "#060204", "#1a070c", "#0c0306"); lit(c, () => dab(c, "255,190,110", 960, 820, 900, .34, 420)); c.fillStyle = "#1e0a0f"; c.beginPath(); c.ellipse(960, 930, 560, 130, 0, 0, TAU); c.fill();
    const p = c.createLinearGradient(500, 800, 1400, 1040); p.addColorStop(0, "#fffaf0"); p.addColorStop(1, "#b3a594"); c.fillStyle = p; c.beginPath(); c.ellipse(960, 912, 520, 120, 0, 0, TAU); c.fill(); c.strokeStyle = "#c9963f"; c.lineWidth = 7; c.beginPath(); c.ellipse(960, 912, 496, 112, 0, 0, TAU); c.stroke(); c.fillStyle = "#e4d9c8"; c.beginPath(); c.ellipse(960, 918, 350, 74, 0, 0, TAU); c.fill();
    c.save(); c.translate(985, 876 - 46 * Math.abs(Math.sin(t * .55))); c.rotate(.62); const m = c.createLinearGradient(-20, 0, 20, 0); m.addColorStop(0, "#8a929e"); m.addColorStop(.5, "#ffffff"); m.addColorStop(1, "#7a828e"); c.fillStyle = m; for (const x of [-21, -7, 7, 21]) c.fillRect(x - 3.5, -70, 7, 74); c.beginPath(); c.moveTo(-25, -10); c.lineTo(25, -10); c.quadraticCurveTo(24, -62 - 40, 7, -118); c.lineTo(6, -380); c.lineTo(-6, -380); c.lineTo(-7, -118); c.quadraticCurveTo(-24, -102, -25, -10); c.fill(); c.restore();
    lit(c, () => { for (let i = 0; i < 12; i++) dab(c, "255,240,200", 760 + i * 36, 880 - ((t * 18 + i * 31) % 120), 7, .5 + .5 * Math.sin(t * 4 + i)); });
  },
  dog(c, t) { // the guilty party, full and fast asleep by the fire
    grad(c, "#0a0403", "#2b1109", "#160805"); const f = .82 + .12 * Math.sin(t * 7.3) + .06 * Math.sin(t * 12.1);
    c.fillStyle = "#3d231a"; c.fillRect(1180, 520, 520, 420); c.fillStyle = "#6a4130"; c.fillRect(1140, 500, 600, 40); c.fillStyle = "#070303"; c.beginPath(); c.roundRect(1250, 600, 380, 340, [150, 150, 0, 0]); c.fill();
    for (const [x, k] of [[1200, "#a3262a"], [1640, "#2f6b45"]]) { c.fillStyle = k; c.fillRect(x, 548, 38, 74); c.beginPath(); c.ellipse(x + 30, 626, 34, 20, .2, 0, TAU); c.fill(); c.fillStyle = "#f3ead9"; c.fillRect(x - 5, 540, 48, 18); }
    lit(c, () => { for (let i = 0; i < 16; i++) { const k = (t * .9 + i / 16) % 1; dab(c, k < .4 ? "255,190,80" : "255,90,20", 1440 + Math.sin(i * 2.1 + t) * 90 * (1 - k * .5), 925 - k * 220, 70 * (1 - k) + 18, .65 * (1 - k) * f, 90 * (1 - k) + 26); } });
    c.fillStyle = "#1d0c07"; c.fillRect(0, 940, W, 140); c.fillStyle = "#6d1b1e"; c.beginPath(); c.ellipse(800, 985, 640, 66, 0, 0, TAU); c.fill(); c.strokeStyle = "#c08a3e"; c.lineWidth = 6; c.beginPath(); c.ellipse(800, 985, 606, 56, 0, 0, TAU); c.stroke();
    const b = 1 + .035 * Math.sin(t * 1.7), coat = c.createRadialGradient(900, 820, 30, 790, 880, 330); coat.addColorStop(0, "#d99a55"); coat.addColorStop(.6, "#9c5a28"); coat.addColorStop(1, "#4d260f"); c.fillStyle = coat;
    c.lineCap = "round"; c.strokeStyle = "#8a4d22"; c.lineWidth = 26; c.beginPath(); c.moveTo(545, 930); c.quadraticCurveTo(430, 930, 440, 850 + Math.sin(t * 2.4) * 14); c.stroke(); c.beginPath(); c.ellipse(760, 985 - 125 * b, 260, 128 * b, 0, 0, TAU); c.fill();
    c.fillStyle = "#e9c795"; c.beginPath(); c.ellipse(790, 905, 150, 62 * b, 0, 0, TAU); c.fill(); c.fillStyle = "#a8632d"; for (const x of [620, 880]) { c.beginPath(); c.ellipse(x, 972, 74, 22, 0, 0, TAU); c.fill(); }
    c.fillStyle = "#b87236"; c.beginPath(); c.ellipse(1040, 905, 104, 80, .12, 0, TAU); c.fill(); c.fillStyle = "#e9c795"; c.beginPath(); c.ellipse(1112, 934, 66, 42, .1, 0, TAU); c.fill(); c.fillStyle = "#20100a"; c.beginPath(); c.ellipse(1166, 914, 22, 17, 0, 0, TAU); c.fill(); c.fillStyle = "#5d2f14"; c.beginPath(); c.ellipse(985, 918, 36, 78, .3, 0, TAU); c.fill();
    c.strokeStyle = "#20100a"; c.lineWidth = 6; c.beginPath(); c.arc(1062, 890, 20, .2, Math.PI - .2); c.stroke(); c.beginPath(); c.arc(1122, 936, 30, .4, Math.PI - .6); c.stroke();
    lit(c, () => { dab(c, "255,120,40", 1440, 880, 760, .5 * f, 480); dab(c, "255,150,60", 900, 960, 620, .25 * f, 130); });
    for (let i = 0; i < 3; i++) { const k = (t * .22 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(k * Math.PI) * .85; c.fillStyle = "#f3dcae"; c.font = `${36 + k * 46}px ${TEXT}`; c.fillText("z", 1080 + k * 70 + Math.sin(t + i) * 8, 830 - k * 200); c.restore(); }
  },
  // The railway pictures. Each one matches a line the storyteller says.
  train(c, t) { railway(c, t, 0); },
  homeward(c, t) { railway(c, t, 1); },
  carriage(c, t) { // inside a train: lamps, seats, and snow at the windows
    grad(c, "#0d0503", "#2a1108", "#160804"); const r = rnd(21), sky = once("csky", () => { const v = layer(), k = v.getContext("2d"); k.drawImage(pines("cw", 17, "#14263c", 700, 260, 60), 0, 0); return v; });
    for (let i = 0; i < 4; i++) { const x = 90 + i * 450, y = 545, w = 390, h = 265;
      c.save(); c.beginPath(); c.roundRect(x, y, w, h, 34); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#0c1b34"); g.addColorStop(1, "#46627f"); c.fillStyle = g; c.fillRect(x, y, w, h); c.drawImage(sky, 0, 60);
      for (let j = 0; j < 34; j++) dab(c, "235,242,255", x + (r() * w + t * 9) % w, y + (r() * h + t * (22 + r() * 40)) % h, 5 + r() * 9, .85); c.restore();
      c.strokeStyle = "#7a4a1f"; c.lineWidth = 16; c.beginPath(); c.roundRect(x, y, w, h, 34); c.stroke(); c.strokeStyle = "#c98f45"; c.lineWidth = 3; c.beginPath(); c.roundRect(x - 9, y - 9, w + 18, h + 18, 42); c.stroke();
      for (const s of [0, 1]) { c.fillStyle = s ? "#6b1a1c" : "#7c2022"; const cx = s ? x + w - 34 : x - 18; c.beginPath(); c.moveTo(cx, y - 24); c.lineTo(cx + 52, y - 24); c.quadraticCurveTo(cx + (s ? 10 : 42), y + 170, cx + (s ? 52 : 0), y + h + 14); c.lineTo(cx + (s ? 60 : -8), y + h + 14); c.fill(); }
    }
    c.fillStyle = "#3a1a0b"; c.fillRect(0, 838, W, 14); c.fillStyle = "#b47a35"; c.fillRect(0, 834, W, 4);
    for (let i = 0; i < 5; i++) { const x = -110 + i * 450; c.fillStyle = "#5a1517"; c.beginPath(); c.roundRect(x, 800, 300, 330, 46); c.fill(); c.strokeStyle = "#8d2c2a"; c.lineWidth = 6; c.beginPath(); c.roundRect(x + 16, 816, 268, 320, 36); c.stroke(); }
    lit(c, () => { for (let i = 0; i < 5; i++) { const x = 60 + i * 450, sw = Math.sin(t * 1.1 + i * .5) * 9, f = .85 + .1 * Math.sin(t * 7 + i * 2); dab(c, "255,160,70", x + sw, 640, 330, .5 * f); dab(c, "255,214,140", x + sw, 628, 62, .95 * f, 74); } });
    for (let i = 0; i < 5; i++) { const x = 60 + i * 450 + Math.sin(t * 1.1 + i * .5) * 9; c.fillStyle = "#b47a35"; c.beginPath(); c.moveTo(x - 34, 590); c.lineTo(x + 34, 590); c.lineTo(x + 18, 560); c.lineTo(x - 18, 560); c.fill(); c.fillRect(x - 3, 520, 6, 42); }
  },
  monster(c, t) { // a train window, and what everybody imagines is outside it
    grad(c, "#080302", "#1c0b06", "#0b0403"); const x = 420, y = 545, w = 1080, h = 465, grow = 1 + t * .02;
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 50); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#1b2f52"); g.addColorStop(1, "#8aa6c4"); c.fillStyle = g; c.fillRect(x, y, w, h); lit(c, () => dab(c, "210,225,255", 1010, 700, 560, .55));
    const beast = once("beast", () => { const v = layer(1300, 900), k = v.getContext("2d"); k.filter = "blur(3px)"; k.fillStyle = k.strokeStyle = "#070d1a"; k.lineJoin = k.lineCap = "round";
      for (const s of [-1, 1]) { k.save(); k.translate(650, 470); k.scale(s, 1); // wings
        k.beginPath(); k.moveTo(60, 60); k.lineTo(250, -210); k.lineTo(590, -330); k.quadraticCurveTo(520, -190, 545, -60); k.quadraticCurveTo(450, -90, 405, 60); k.quadraticCurveTo(320, 0, 270, 150); k.quadraticCurveTo(190, 90, 90, 220); k.fill(); k.restore(); }
      k.beginPath(); k.ellipse(650, 660, 190, 270, 0, 0, TAU); k.fill(); // body
      k.lineWidth = 110; k.beginPath(); k.moveTo(650, 520); k.bezierCurveTo(740, 400, 580, 330, 630, 220); k.stroke(); // neck
      k.beginPath(); k.ellipse(610, 190, 100, 66, -.12, 0, TAU); k.fill(); k.beginPath(); k.moveTo(560, 150); k.lineTo(400, 200); k.lineTo(418, 226); k.lineTo(560, 232); k.fill(); k.beginPath(); k.moveTo(570, 238); k.lineTo(420, 262); k.lineTo(590, 282); k.fill(); // jaws
      for (const [a, b] of [[640, 700], [680, 770]]) { k.beginPath(); k.moveTo(a - 22, 150); k.lineTo(b, 40); k.lineTo(a + 26, 160); k.fill(); } // horns
      for (let i = 0; i < 5; i++) { k.beginPath(); k.moveTo(436 + i * 26, 226); k.lineTo(445 + i * 26, 246); k.lineTo(454 + i * 26, 226); k.fill(); }
      return v; });
    const bw = 570 * grow, bh = 395 * grow; c.globalAlpha = .9; c.drawImage(beast, 960 - bw / 2 + Math.sin(t * .8) * 16, 1015 - bh * .96, bw, bh); c.globalAlpha = 1;
    const r = rnd(8); for (let i = 0; i < 60; i++) dab(c, "240,246,255", x + (r() * w + t * 14) % w, y + (r() * h + t * (26 + r() * 50)) % h, 5 + r() * 11, .8); c.restore();
    c.strokeStyle = "#5d3516"; c.lineWidth = 40; c.beginPath(); c.roundRect(x, y, w, h, 50); c.stroke(); c.strokeStyle = "#b98243"; c.lineWidth = 5; c.beginPath(); c.roundRect(x - 22, y - 22, w + 44, h + 44, 66); c.stroke(); c.fillStyle = "#5d3516"; c.fillRect(952, y, 16, h);
    for (const s of [0, 1]) { c.save(); if (s) { c.translate(W, 0); c.scale(-1, 1); } const q = c.createLinearGradient(230, 0, 520, 0); for (let i = 0; i <= 6; i++) q.addColorStop(i / 6, i % 2 ? "#3c0d10" : "#7a1f22"); c.fillStyle = q; c.beginPath(); c.moveTo(250, 515); c.lineTo(560, 515); c.quadraticCurveTo(520, 760, 400 + Math.sin(t) * 4, H); c.lineTo(230, H); c.fill(); c.restore(); }
    lit(c, () => { const f = .8 + .14 * Math.sin(t * 8.3); dab(c, "255,150,60", 130, 800, 420, .5 * f); dab(c, "255,150,60", W - 130, 800, 420, .5 * f); });
  },
  lastcar(c, t) { // the back of the train, red lamp glowing, snow all round
    wood(c, t * .4, ["#050b1c", "#0f2340", "#3b5570"], ["#27405a", "#12253a", "#0b1a2b", "150,180,210"], 14); const x = 960, y = 572;
    const g = c.createLinearGradient(0, 880, 0, H); g.addColorStop(0, "#5d7a99"); g.addColorStop(1, "#13243a"); c.fillStyle = g; c.beginPath(); c.ellipse(960, 1300, 1800, 400, 0, 0, TAU); c.fill();
    for (let i = 0; i < 6; i++) { const k = i / 5, q = 915 + k * k * 150, w = 170 + k * 190; c.fillStyle = "#1c130e"; c.fillRect(960 - w, q, w * 2, 8 + k * 16); } c.strokeStyle = "#8fa3b8"; c.lineWidth = 9; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(960 + s * 118, 910); c.lineTo(960 + s * 250, H); c.stroke(); }
    c.fillStyle = "#220a0b"; c.fillRect(x - 200, 860, 400, 46); for (const s of [-1, 1]) { c.fillStyle = "#0b0b10"; c.fillRect(x + s * 125 - 26, 880, 52, 44); }
    c.fillStyle = "#5c1719"; c.beginPath(); c.roundRect(x - 230, y, 460, 298, [70, 70, 6, 6]); c.fill(); c.strokeStyle = "#c08a3e"; c.lineWidth = 5; c.beginPath(); c.roundRect(x - 212, y + 18, 424, 264, [56, 56, 4, 4]); c.stroke();
    c.fillStyle = "#eaf1fa"; c.beginPath(); c.moveTo(x - 250, y + 34); c.quadraticCurveTo(x - 190, y - 34, x, y - 36); c.quadraticCurveTo(x + 190, y - 34, x + 250, y + 34); c.quadraticCurveTo(x + 150, y + 4, x + 60, y + 14); c.quadraticCurveTo(x - 60, y - 2, x - 130, y + 16); c.fill();
    const f = .88 + .12 * Math.sin(t * 5); c.fillStyle = "#3b0f10"; c.fillRect(x - 56, y + 60, 112, 224); c.fillStyle = `rgba(255,196,110,${f})`; for (const [a, b, w, h] of [[-176, 80, 90, 110], [86, 80, 90, 110], [-38, 80, 76, 100]]) { c.beginPath(); c.roundRect(x + a, y + b, w, h, 12); c.fill(); }
    c.fillStyle = "#2b0c0b"; c.beginPath(); c.ellipse(x + 131, y + 150, 24, 28, 0, 0, TAU); c.fill(); c.fillRect(x + 100, y + 174, 62, 16); c.beginPath(); c.moveTo(x + 128, y + 126); c.quadraticCurveTo(x + 150, y + 92 + Math.sin(t * 3) * 3, x + 166, y + 112); c.lineTo(x + 140, y + 130); c.fill(); // somebody in there has a plume in his hat
    c.strokeStyle = "#c08a3e"; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 220, 872); c.lineTo(x - 220, 806); c.lineTo(x - 70, 806); c.moveTo(x + 70, 806); c.lineTo(x + 220, 806); c.lineTo(x + 220, 872); for (const d of [-180, -145, -110, 110, 145, 180]) { c.moveTo(x + d, 806); c.lineTo(x + d, 868); } c.stroke();
    lit(c, () => { dab(c, "255,160,70", x, y + 130, 420, .42 * f); dab(c, "255,160,70", x, 960, 460, .26 * f, 90); const b = .6 + .4 * Math.sin(t * 2.2); for (const s of [-1, 1]) { dab(c, "255,40,30", x + s * 205, y + 232, 130, .75 * b); dab(c, "255,170,150", x + s * 205, y + 232, 22, 1); } }); snow(c, t);
  },
  eyes(c, t) { // out in the dark. Something looks back
    grad(c, "#02050c", "#081424", "#1b2f47"); c.drawImage(pines("e1", 23, "#0a1626", 800, 420, 62), -t * 3, 0); fog(c, "130,160,195", 800, t * 2, .16);
    const g = c.createLinearGradient(0, 850, 0, H); g.addColorStop(0, "#344e69"); g.addColorStop(1, "#0a1626"); c.fillStyle = g; c.beginPath(); c.ellipse(960, 1330, 1900, 460, 0, 0, TAU); c.fill();
    c.strokeStyle = "#6f879f"; c.lineWidth = 7; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(960 + s * 26, 870); c.lineTo(960 + s * 330, H); c.stroke(); } for (let i = 0; i < 6; i++) { const k = i / 5, q = 880 + k * k * 180, w = 44 + k * k * 300; c.fillStyle = "#0c1119"; c.fillRect(960 - w, q, w * 2, 5 + k * 14); }
    const a = ease((t - 2.2) / 1.6), blink = t % 3.7 > 3.5 ? .08 : 1; lit(c, () => { dab(c, "255,190,70", 960, 790, 300, .24 * a); for (const s of [-1, 1]) { dab(c, "255,196,80", 960 + s * 40, 790, 66, .85 * a * blink); dab(c, "255,250,215", 960 + s * 40, 790, 22, a, 26 * blink); } });
    fog(c, "150,175,205", 930, t * 3, .13); snow(c, t, 40);
  },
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
function words(c, text, y, size, col, a, font = TITLE, space = 0) { // space is a share of the letter size
  text = text.toUpperCase();
  c.save(); c.globalAlpha = a; c.textAlign = "center"; c.fillStyle = col; c.shadowColor = "rgba(0,0,0,.85)"; c.shadowBlur = 34;
  do { c.font = `${size}px ${font}`; c.letterSpacing = size * space + "px"; size -= 4; } while (c.measureText(text).width > W - 340 && size > 40);
  c.fillText(text, W / 2 + (size + 4) * space / 2, y); c.restore();
}
// The soft backgrounds are painted at half size: a quarter of the work, and the softness suits them.
function scenery(c, art, t, len) { const v = once("half", () => layer(W / 2, H / 2)), k = v.getContext("2d"); k.setTransform(.5, 0, 0, .5, 0, 0); k.globalAlpha = 1; (ART[art] || ART.house)(k, t, len); c.imageSmoothingQuality = "high"; c.drawImage(v, 0, 0, W, H); }
// Proper pictures live in art/<name>.jpg. If one isn't there, the drawn scenery stands in.
// A card can have several: "village, clock, lane". They share the card's time, so nothing sits still for long.
const PICS = {}, picList = p => (p || "").split(",").map(x => x.trim()).filter(Boolean), SHOT = 7.5; // a guide for whoever writes the story: one picture for every 7 or 8 seconds of card
const VIEWS = [[1.04, .5, .5], [1.75, .22, .78], [1.75, .8, .74], [1.45, .5, .85]];
async function loadPics(steps) { for (const n of new Set(steps.flatMap(s => picList(s.pic)))) if (!(n in PICS)) { const i = new Image(); i.crossOrigin = "anonymous"; i.src = `art/${n}.jpg`; PICS[n] = await i.decode().then(() => i, () => null); } }
// A picture whose name starts with "in-" is indoors, so no snow falls on it.
function picture(c, i, t, indoors, view = 0, clock = t) { const [z, x, y] = VIEWS[view % VIEWS.length], k = Math.max(W / i.width, H / i.height) * (z + t * .006), w = i.width * k, h = i.height * k; c.drawImage(i, (W - w) * x - (view ? 0 : t * 2), (H - h) * y, w, h); if (!indoors) snow(c, clock, 10, 70); }
// Every picture on a card is a different one. Never crop in on the same picture to fill time (Liam).
function shots(card) { return picList(card.pic).filter(p => PICS[p]).map(p => ({ p, view: 0 })); }
function slides(c, list, card, t) {
  const each = (card.len || SHOT) / list.length, j = Math.min(list.length - 1, Math.max(0, Math.floor(t / each))), into = t - j * each, FADE = 1;
  const one = (q, age) => picture(c, PICS[q.p], age, q.p.startsWith("in-"), q.view, t);
  if (j && into < FADE) { one(list[j - 1], each + into); c.save(); c.globalAlpha = ease(into / FADE); const v = once("slide", () => layer()), k = v.getContext("2d"); const q = list[j]; picture(k, PICS[q.p], into, q.p.startsWith("in-"), q.view, t); c.drawImage(v, 0, 0); c.restore(); } else one(list[j], into);
  return each;
}
function drawCard(c, card, t) {
  const list = shots(card), each = list.length ? slides(c, list, card, t) : (scenery(c, card.art, t, card.len), 99); c.drawImage(edge(), 0, 0);
  const off = list.length > 1 ? 1 - ease((t - each + 1) / .8) : 1; // the title goes before the second picture arrives
  if (!card.title || off <= 0) return grain(c, .13);
  const a = ease((t - .7) / 1.8) * off, y = list.length ? 158 : 430, top = y < 200; // proper pictures leave the sky clear for the title
  if (card.sub) words(c, card.sub, top ? y + 66 : y - 130, top ? 36 : 44, CREAM, ease((t - .2) / 1.6) * off, TEXT, .18);
  words(c, card.title, y, top ? 92 : 124, CREAM, a, TITLE, .2 + t * .002);
  if (top) return grain(c, .13);
  c.globalAlpha = a * .8; c.fillStyle = CREAM; const w = 250 * a; c.fillRect(W / 2 - w - 22, y + 70, w, 2); c.fillRect(W / 2 + 22, y + 70, w, 2); c.save(); c.translate(W / 2, y + 71); c.rotate(Math.PI / 4); c.fillRect(-6, -6, 12, 12); c.restore(); c.globalAlpha = 1;
  grain(c, .13);
}
function drawCredits(c, list, t, dur, art = "house", pic = "") {
  if (PICS[pic]) picture(c, PICS[pic], t, pic.startsWith("in-")); else scenery(c, art, t + 12); c.fillStyle = "rgba(2,5,12,.62)"; c.fillRect(0, 0, W, H); c.drawImage(edge(), 0, 0);
  const gap = 104, tall = 330 + list.length * gap, y0 = H - Math.min(1, t / (dur - 2.5)) * (H / 2 + tall / 2);
  words(c, "The Players", y0 + 120, 92, CREAM, 1, TITLE, .2);
  list.forEach((p, i) => { const y = y0 + 270 + i * gap; c.textAlign = "right"; c.fillStyle = "#cdbb94"; c.font = `50px ${TEXT}`; c.fillText(p.character || "Themselves", W / 2 - 40, y); c.textAlign = "left"; c.fillStyle = "#fff6e0"; c.font = `50px ${TITLE}`; c.fillText(p.name, W / 2 + 40, y); });
  grain(c, .13);
}

// STARRING: a slowed-down turn to the camera, then a freeze and the character's name slamming in. Marked by a caption that starts with *.
// The TV asks for hide (0.8s), reveal (2.4s), pose (2.2s), and people run a little behind it, so the pose is safely in place by POSE.
const POSE = 5; // the freeze lands here, or at the end of a shorter take
const HOLD = 1.2, TURN = 3.5, HIT = TURN / .75, SLOT = HIT + HOLD; // every turn lasts the same time, because music/star-<people>.mp3 is written to it
// HOLD and TURN: seconds frozen, most seconds of the take used. Plays at 75% speed, or slower if somebody rushed it
function starTitle(c, s, t) {
  const g = c.createLinearGradient(0, 560, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(8,3,1,.88)"); c.fillStyle = g; c.fillRect(0, 560, W, 520);
  if (s.bill) words(c, s.bill, 130, 60, CREAM, ease(Math.min(t / .4, (s.len - t) / .3)), TEXT, .3);
  const k = t - s.hit; if (k < 0) return; const gold = once("gold2", () => { const q = c.createLinearGradient(0, -150, 0, 30); q.addColorStop(0, "#fff6d8"); q.addColorStop(.55, "#f0c777"); q.addColorStop(1, "#b98538"); return q; });
  c.save(); c.translate(W / 2, 960); const z = 1 + .55 * Math.pow(1 - Math.min(1, k / .22), 2); c.scale(z, z); c.globalAlpha = Math.min(1, k / .12); c.textAlign = "center"; c.shadowColor = "#000"; c.shadowBlur = 40; c.fillStyle = gold; const who = s.star.toUpperCase(); let size = 170; do { c.font = `${size}px ${TITLE}`; c.letterSpacing = size * .1 + "px"; size -= 6; } while (c.measureText(who).width > W - 200 && size > 60); c.fillText(who, size * .05, 0); c.restore();
  if (k < .35) { c.globalAlpha = .7 * (1 - k / .35); c.fillStyle = "#fff3d0"; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
}
// The music for a STARRING turn: strings and horns swell under the slow motion, then open out on the name and ring on into the next person.
// The chords climb from turn to turn and come home on the last one, so it plays as one piece, like film titles.
function fanfare(ctx, master, at, hit, i, total = 4, hall = null) {
  const end = i === total - 1, K = [[38, 50, 57, 62, 66, 69], [35, 50, 54, 59, 66, 71], [43, 50, 55, 59, 67, 71], [45, 52, 57, 61, 69, 73], [42, 50, 57, 62, 69, 74], [43, 55, 59, 62, 71, 74]];
  const chord = k => k === total - 1 ? [38, 50, 57, 62, 66, 69, 74, 78, 81] : k === total - 2 && total > 2 ? [45, 52, 57, 61, 64, 69, 73] : K[k % K.length], hz = m => 440 * 2 ** ((m - 69) / 12);
  const out = ctx.createGain(); out.gain.value = .8; out.connect(master); if (hall) { const send = ctx.createGain(); send.gain.value = .75; out.connect(send).connect(hall); }
  const pan = (n, p) => { const q = ctx.createStereoPanner(); q.pan.value = p; n.connect(q).connect(out); };
  // one section of strings or horns holding a note: quiet to loud, dark to bright
  const voice = (m, a, peak, b, vol, dark, bright, p, kind = "sawtooth") => { const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = "lowpass"; f.Q.value = .3; f.frequency.setValueAtTime(dark, a); f.frequency.exponentialRampToValueAtTime(bright, peak); f.frequency.exponentialRampToValueAtTime(dark, b);
    g.gain.setValueAtTime(0, a); if (peak - a > 1) g.gain.linearRampToValueAtTime(vol * .4, a + (peak - a) * .55); g.gain.linearRampToValueAtTime(vol, peak); g.gain.setTargetAtTime(0, peak + (b - peak) * .35, (b - peak) * .22); f.connect(g); pan(g, p);
    for (const d of [-9, -3, 4, 10]) { const o = ctx.createOscillator(), v = ctx.createOscillator(), vg = ctx.createGain(); o.type = kind; o.frequency.value = hz(m); o.detune.value = d; v.frequency.value = 4.6 + d * .05; vg.gain.value = 5; v.connect(vg).connect(o.detune); o.connect(f); o.start(a); v.start(a); o.stop(b + .1); v.stop(b + .1); } };
  const name = at + hit, ring = end ? 4.2 : 2.6, now = chord(i), under = i ? chord(i - 1) : [38, 45, 50, 57, 62, 64];
  under.slice(0, 6).forEach((m, j) => voice(m, at + .02, name - .05, name + .5, .034 + .008 * (j < 2), 280, 1700, (j - 2.5) * .22)); // the swell
  now.forEach((m, j) => voice(m, name - .3, name + .12, name + ring, j < 2 ? .062 : .046, 500, end ? 3400 : 2600, (j - now.length / 2) * .18)); // the name
  [now[2], now[3]].forEach((m, j) => voice(m, name - .05, name + .16, name + ring * .8, .085, 350, 1300, j ? .25 : -.25, "triangle")); // horns
  // a breath of cymbal that rises in, and one deep soft drum
  const nb = once("air", () => { const b = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = b.getChannelData(0); for (let j = 0; j < d.length; j++) d[j] = Math.random() * 2 - 1; return b; });
  const n = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain(), up = Math.min(1.8, hit * .5); n.buffer = nb; n.loop = true; nf.type = "bandpass"; nf.frequency.value = 6500; nf.Q.value = .5; ng.gain.setValueAtTime(.0001, name - up); ng.gain.exponentialRampToValueAtTime(.05, name); ng.gain.exponentialRampToValueAtTime(.0001, name + ring * .8); n.connect(nf).connect(ng).connect(out); n.start(name - up); n.stop(name + ring);
  const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(78, name); o.frequency.exponentialRampToValueAtTime(37, name + .5); g.gain.setValueAtTime(.0001, name - .01); g.gain.exponentialRampToValueAtTime(end ? .26 : .19, name + .06); g.gain.exponentialRampToValueAtTime(.0001, name + 1.7); o.connect(g).connect(out); o.start(name - .01); o.stop(name + 1.8);
  // a little sparkle from the music box in the score
  now.slice(-3).forEach((m, j) => { const s = ctx.createOscillator(), q = ctx.createGain(), w = name + .06 + j * .09; s.frequency.value = hz(m + 12); q.gain.setValueAtTime(0, w); q.gain.linearRampToValueAtTime(.02, w + .008); q.gain.exponentialRampToValueAtTime(.0001, w + 2); s.connect(q).connect(out); s.start(w); s.stop(w + 2.1); });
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
function tighten(buf, from, to, lead = .45, tail = .8) {
  const sr = buf.sampleRate, win = Math.floor(sr * .05), n = Math.floor((Math.min(to, buf.duration) - from) / .05), r = new Float32Array(Math.max(0, n)), m = measure(buf, from, to), d = buf.getChannelData(m.r > m.l ? 1 : 0);
  for (let i = 0; i < n; i++) { let q = 0, a = Math.floor(from * sr) + i * win; for (let k = 0; k < win; k += 2) q += (d[a + k] || 0) ** 2; r[i] = Math.sqrt(q / (win / 2)); }
  const top = Math.max(...r), on = top * .14; let a = 0, b = n - 1; const talk = i => r[i] > on && r[i + 1] > on;
  while (a < n - 1 && !talk(a)) a++; while (b > a && !(r[b] > on && r[b - 1] > on)) b--;
  return m.silent || b - a < 6 ? [from, to] : [Math.max(from, from + a * .05 - lead), Math.min(to, from + b * .05 + tail)];
}

// Where a take should stop. The last CUT seconds are somebody reaching for the phone, so they go, unless the person is still talking.
const CUT = 1.2;
function stopAt(buf, dur) {
  const to = dur > CUT + 1 ? dur - CUT : dur * .7, most = Math.max(to, dur - .4); if (!buf) return to;
  const sr = buf.sampleRate, win = Math.floor(sr * .05), m = measure(buf, 0, to); if (m.silent) return to;
  const d = buf.getChannelData(m.r > m.l ? 1 : 0), loud = at => { let q = 0; const a = Math.floor(at * sr); for (let k = 0; k < win; k += 2) q += (d[a + k] || 0) ** 2; return Math.sqrt(q / (win / 2)) > m.level * .3; };
  let end = to, quiet = 0; if (![.05, .1, .15, .2].some(b => loud(to - b))) return to;
  for (let at = to; at < most && quiet < 3; at += .05) if (loud(at)) { end = at + .05; quiet = 0; } else quiet++;
  return Math.min(most, end + .15);
}

// Chrome records MP4 as one long stream of fragments with no index, so players like VLC can't jump around in it.
// This rebuilds it as an ordinary MP4 with the full index (moov) at the front. Same picture and sound, byte for byte.
// If anything about the file is unexpected, it hands back the original untouched.
function defragMP4(buf) {
  const d = new DataView(buf), u8 = new Uint8Array(buf), N = buf.byteLength;
  const typ = o => String.fromCharCode(u8[o + 4], u8[o + 5], u8[o + 6], u8[o + 7]);
  const kids = (a, b) => { const out = []; while (a + 8 <= b) { let n = d.getUint32(a), h = 8; if (n === 1) { n = Number(d.getBigUint64(a + 8)); h = 16; } else if (n === 0) n = b - a; if (n < h || a + n > b) break; out.push({ t: typ(a), s: a, a: a + h, b: a + n }); a += n; } return out; };
  const one = (box, t) => box && kids(box.a, box.b).find(k => k.t === t);
  const path = (box, ...ts) => ts.reduce((x, t) => one(x, t), box);
  const top = kids(0, N), ftyp = top.find(x => x.t === "ftyp"), moov = top.find(x => x.t === "moov");
  if (!ftyp || !moov || !top.some(x => x.t === "moof")) return null;
  const ver = b => u8[b.a], fl = b => d.getUint32(b.a) & 0xffffff;
  // Tracks and their defaults
  const trex = {}; for (const t of kids((one(moov, "mvex") || { a: 0, b: 0 }).a, (one(moov, "mvex") || { b: 0 }).b).filter(k => k.t === "trex")) trex[d.getUint32(t.a + 4)] = { dur: d.getUint32(t.a + 12), size: d.getUint32(t.a + 16), flags: d.getUint32(t.a + 20) };
  const tracks = {};
  for (const tk of kids(moov.a, moov.b).filter(k => k.t === "trak")) {
    const tkhd = one(tk, "tkhd"), id = d.getUint32(tkhd.a + (ver(tkhd) === 1 ? 20 : 12)), mdhd = path(tk, "mdia", "mdhd");
    const ts = d.getUint32(mdhd.a + (ver(mdhd) === 1 ? 20 : 12));
    tracks[id] = { id, box: tk, ts, s: [], def: trex[id] || { dur: 0, size: 0, flags: 0 }, time: 0 };
  }
  // Walk every fragment and note where each sample is
  const order = [];
  for (const mf of top.filter(x => x.t === "moof")) for (const tf of kids(mf.a, mf.b).filter(k => k.t === "traf")) {
    const h = one(tf, "tfhd"); if (!h) return null; const f = fl(h), T = tracks[d.getUint32(h.a + 4)]; if (!T) return null;
    let o = h.a + 8, base = mf.s, dd = T.def.dur, ds = T.def.size, df = T.def.flags;
    if (f & 1) { base = Number(d.getBigUint64(o)); o += 8; } if (f & 2) o += 4; if (f & 8) { dd = d.getUint32(o); o += 4; } if (f & 0x10) { ds = d.getUint32(o); o += 4; } if (f & 0x20) { df = d.getUint32(o); o += 4; }
    const tfdt = one(tf, "tfdt"); if (tfdt) T.time = ver(tfdt) === 1 ? Number(d.getBigUint64(tfdt.a + 4)) : d.getUint32(tfdt.a + 4);
    let pos = null;
    for (const tr of kids(tf.a, tf.b).filter(k => k.t === "trun")) {
      const g = fl(tr), n = d.getUint32(tr.a + 4); let q = tr.a + 8, first = null;
      if (g & 1) { pos = base + d.getInt32(q); q += 4; } else if (pos === null) pos = base; if (g & 4) { first = d.getUint32(q); q += 4; }
      for (let i = 0; i < n; i++) {
        let dur = dd, size = ds, flags = i === 0 && first !== null ? first : df, cto = 0;
        if (g & 0x100) { dur = d.getUint32(q); q += 4; } if (g & 0x200) { size = d.getUint32(q); q += 4; } if (g & 0x400) { flags = d.getUint32(q); q += 4; } if (g & 0x800) { cto = ver(tr) ? d.getInt32(q) : d.getUint32(q); q += 4; }
        if (pos + size > N) return null;
        const smp = { pos, size, dur, sync: !(flags & 0x10000), cto }; T.s.push(smp); order.push(smp); pos += size; T.time += dur;
      }
    }
  }
  const ids = Object.keys(tracks).map(Number).filter(i => tracks[i].s.length); if (!ids.length) return null;
  // Box writers
  const box = (t, ...parts) => { const len = 8 + parts.reduce((a, p) => a + p.length, 0), o = new Uint8Array(len), v = new DataView(o.buffer); v.setUint32(0, len); for (let i = 0; i < 4; i++) o[4 + i] = t.charCodeAt(i); let at = 8; for (const p of parts) { o.set(p, at); at += p.length; } return o; };
  const u32s = (...xs) => { const o = new Uint8Array(xs.length * 4), v = new DataView(o.buffer); xs.forEach((x, i) => v.setUint32(i * 4, x >>> 0)); return o; };
  const full = (t, vf, body) => box(t, u32s(vf), body);
  const raw = b => u8.subarray(b.s, b.b);
  const mvhd = one(moov, "mvhd"), mts = d.getUint32(mvhd.a + (ver(mvhd) === 1 ? 20 : 12));
  // Copy a box and overwrite its duration field
  const withDur = (b, off32, off64, val) => { const c = raw(b).slice(), v = new DataView(c.buffer), h = b.a - b.s; if (ver(b) === 1) v.setBigUint64(h + off64, BigInt(Math.round(val))); else v.setUint32(h + off32, Math.min(0xffffffff, Math.round(val))); return c; };
  let movieDur = 0; const trakBoxes = [];
  const build = offsets => ids.map(id => {
    const T = tracks[id], S = T.s, total = S.reduce((a, x) => a + x.dur, 0), md = total / T.ts * mts; movieDur = Math.max(movieDur, md);
    const stts = []; for (const x of S) { const l = stts[stts.length - 1]; if (l && l[1] === x.dur) l[0]++; else stts.push([1, x.dur]); }
    const anyCto = S.some(x => x.cto), negCto = S.some(x => x.cto < 0), ctts = []; if (anyCto) for (const x of S) { const l = ctts[ctts.length - 1]; if (l && l[1] === x.cto) l[0]++; else ctts.push([1, x.cto]); }
    const sync = S.every(x => x.sync) ? null : S.map((x, i) => x.sync ? i + 1 : 0).filter(Boolean);
    const stsd = path(T.box, "mdia", "minf", "stbl", "stsd");
    const stbl = box("stbl", raw(stsd),
      full("stts", 0, u32s(stts.length, ...stts.flat())),
      ...(anyCto ? [full("ctts", negCto ? 0x01000000 : 0, u32s(ctts.length, ...ctts.flat()))] : []),
      ...(sync ? [full("stss", 0, u32s(sync.length, ...sync))] : []),
      full("stsc", 0, u32s(1, 1, 1, 1)),
      full("stsz", 0, u32s(0, S.length, ...S.map(x => x.size))),
      full("stco", 0, u32s(S.length, ...S.map(x => offsets ? offsets.get(x) : 0))));
    const minf = path(T.box, "mdia", "minf"), mdia = one(T.box, "mdia");
    const minfKids = kids(minf.a, minf.b).map(k => k.t === "stbl" ? stbl : raw(k));
    const mdiaKids = kids(mdia.a, mdia.b).map(k => k.t === "minf" ? box("minf", ...minfKids) : k.t === "mdhd" ? withDur(k, 16, 24, total) : raw(k));
    const trakKids = kids(T.box.a, T.box.b).map(k => k.t === "mdia" ? box("mdia", ...mdiaKids) : k.t === "tkhd" ? withDur(k, 20, 28, md) : raw(k));
    return box("trak", ...trakKids);
  });
  const moovOf = offsets => { movieDur = 0; const traks = build(offsets); const keep = kids(moov.a, moov.b).filter(k => !["trak", "mvex", "mvhd"].includes(k.t)).map(raw); return box("moov", withDur(mvhd, 16, 24, movieDur), ...traks, ...keep); };
  const size = moovOf(null).length, dataLen = order.reduce((a, x) => a + x.size, 0), big = dataLen > 0xffffffff - 64;
  if (big) return null;
  const start = ftyp.b - ftyp.s + size + 8, offsets = new Map(); let at = start; for (const x of order) { offsets.set(x, at); at += x.size; }
  const mo = moovOf(offsets); if (mo.length !== size) return null;
  const out = new Uint8Array(start + dataLen); out.set(raw(ftyp), 0); out.set(mo, ftyp.b - ftyp.s);
  new DataView(out.buffer).setUint32(start - 8, dataLen + 8); out.set([109, 100, 97, 116], start - 4);
  at = start; for (const x of order) { out.set(u8.subarray(x.pos, x.pos + x.size), at); at += x.size; }
  return out;
}

const TYPES = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.4d0028,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm", "video/mp4"];
async function grab(url) { const r = await fetch(url); if (!r.ok) throw new Error("couldn't fetch a clip (" + r.status + ")"); return r.blob(); }
const fonts = () => Promise.all([document.fonts.load("100px 'Film Title'"), document.fonts.load("50px 'Film Text'")]).catch(() => {});

// ctx must be created in the click itself: Safari refuses to start sound any later.
async function make(plan, say, cancelled = () => false, ctx = new AudioContext()) {
  const type = TYPES.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  if (!type) throw new Error("this browser can't make video. Use an up-to-date Chrome on the MacBook");
  await Promise.race([ctx.resume(), wait(4000)]);
  if (ctx.state !== "running") throw new Error("the browser wouldn't start the sound. Press Try again, or use Chrome");
  await Promise.race([fonts(), wait(5000)]);
  const stop = () => { if (cancelled()) throw new Error("stopped"); };
  const steps = plan.steps.map(s => ({ ...s })), report = [];
  for (const s of steps) if (s.kind === "clip" && s.caption === "-") { s.caption = ""; s.silent = true; } // a scene with no words: keep all of it
  delete memo.air; const stars = steps.filter(s => s.kind === "clip" && s.caption?.startsWith("*"));
  stars.forEach((s, i) => { s.star = s.caption.slice(1).trim(); s.caption = ""; s.snappy = false; s.bill = i === 0 ? "Starring" : i === stars.length - 1 ? "and" : ""; s.no = i; });
  const starTime = (s, a, b) => { const end = s.tuned ? b : Math.min(b, a + POSE), w = Math.min(end - a, TURN); a = end - w; s.slow = w < 2.2 ? Math.max(.5, .75 * w / 2.2) : .75; s.in = a; s.outAt = a + w; s.hit = HIT; s.len = SLOT; };
  let lock = null, rec = null, tick = null;
  try {
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i]; stop(); say("Collecting the scenes", i / steps.length);
      if (s.kind === "card") for (const v of s.voices) v.audio = await ctx.decodeAudioData(await (await grab(v.url)).arrayBuffer());
      else if (s.url) { s.blob = await grab(s.url); try { s.audio = await ctx.decodeAudioData(await s.blob.arrayBuffer()); } catch { s.audio = null; } }
      const byHand = s.tuned || s.trim_in > 0; // trimmed by a person: leave it alone
      if (s.kind === "clip" && !byHand) s.trim_out = stopAt(s.star || s.silent ? null : s.audio, s.audio?.duration || s.duration);
      if (s.snappy && s.audio) [s.trim_in, s.trim_out] = tighten(s.audio, s.trim_in || 0, s.trim_out ?? s.duration);
      if (s.kind === "clip" && !s.snappy && !s.star && !s.silent && !byHand && s.audio) [s.trim_in, s.trim_out] = tighten(s.audio, s.trim_in || 0, s.trim_out ?? s.duration, 4.5, s.after ? 2.5 : .7); // only wait around afterwards if there is something to see
      if (s.kind === "card") { s.lead = s.title ? 1.9 : .6; s.len = Math.max(s.title ? 6 : 3, s.lead + s.voices.reduce((a, v) => a + v.audio.duration + .3, 0) + (s.title ? 1.4 : .7)); }
    }
    await loadPics(steps);
    let tune = null, tuneAt = 0; // one piece for the whole curtain call, with a name on the first beat of every phrase
    if (stars.length) try { tune = await ctx.decodeAudioData(await (await grab(`music/star-${stars.length}.mp3`)).arrayBuffer()); } catch { /* the swell below stands in */ }
    const last = steps.filter(s => s.kind === "card" && (s.art || s.pic)).pop() || {}; // the credits roll over the last picture
    steps.push({ kind: "credits", art: last.art || undefined, pic: picList(last.pic).filter(p => PICS[p]).pop() || "", len: 7 + plan.credits.length * .9 });
    for (const s of steps) if (s.kind === "card" && s.art && !ART[s.art] && !shots(s).length) throw new Error(`the picture "${s.art}" hasn't been drawn yet. Tell Claude`);

    // Straight cuts inside a conversation, gentle fades everywhere else.
    steps.forEach((s, i) => { s.cutIn = s.kind === "clip" && steps[i - 1]?.kind === "clip"; s.cutOut = s.kind === "clip" && steps[i + 1]?.kind === "clip"; if (s.star && !steps[i + 1]?.star) s.cutOut = false; if (!s.star && steps[i - 1]?.star) s.cutIn = false; });
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d", { alpha: false });
    const out = ctx.createMediaStreamDestination(), limit = ctx.createDynamicsCompressor(), trim = ctx.createGain();
    limit.threshold.value = -8; limit.ratio.value = 16; limit.attack.value = .003; limit.release.value = .15; trim.gain.value = 1.7;
    limit.connect(trim).connect(out); // goes to the file only, never the speakers

    const music = score(ctx, limit);

    // Load a clip and park it on its first frame, ready to go without a gap.
    const prep = async s => {
      if (s.kind !== "clip" || s.v) return; const v = document.createElement("video"); s.v = v; v.playsInline = true; v.muted = !!s.audio; v.preload = "auto"; v.style.cssText = "position:fixed;left:0;top:0;width:4px;height:4px;opacity:.01;pointer-events:none;z-index:19"; document.body.append(v); v.src = URL.createObjectURL(s.blob);
      await new Promise((r, x) => { v.onloadeddata = r; v.onerror = () => x(new Error(`${s.name}'s clip won't open`)); setTimeout(() => x(new Error(`${s.name}'s clip took too long to open`)), 30000); v.load(); });
      const real = isFinite(v.duration) && v.duration > 0 ? v.duration : s.duration; s.in = s.trim_in || 0; s.outAt = Math.min(s.trim_out ?? real, real); s.len = Math.max(.3, s.outAt - s.in); if (s.star) { starTime(s, s.trim_in || 0, s.outAt); v.playbackRate = s.slow; }
      v.currentTime = s.in + .001; await Promise.race([new Promise(r => v.onseeked = r), wait(2000)]);
      const m = s.audio ? measure(s.audio, s.in, s.outAt) : { l: 1, r: 0 }; report.push({ shot: s.shot, name: s.name, ...m });
      // Picture and sound play separately: the silent video needs no permission, and its own sound is started to match it.
      const src = s.audio ? ctx.createBufferSource() : ctx.createMediaElementSource(v), split = ctx.createChannelSplitter(2), l = ctx.createGain(), r = ctx.createGain(); s.vol = ctx.createGain(); s.vol.channelCount = 1; s.vol.channelCountMode = "explicit";
      if (s.audio) { src.buffer = s.audio; s.src = src; }
      l.gain.value = m.l; r.gain.value = m.r; s.vol.gain.value = 0;
      if (s.audio?.numberOfChannels === 1) src.connect(l); else { src.connect(split); split.connect(l, 0); split.connect(r, 1); r.connect(s.vol); }
      l.connect(s.vol); s.vol.connect(limit);
    };
    for (const s of steps) if (s.kind === "clip") { s.len = (s.trim_out ?? s.duration) - (s.trim_in || 0); if (s.star) starTime(s, s.trim_in || 0, s.trim_out ?? s.duration); }
    const total = steps.reduce((a, s) => a + s.len, 0);
    try { lock = await navigator.wakeLock?.request("screen"); } catch {}

    let cur = null, t0 = 0;
    const draw = () => {
      if (!cur) { c.fillStyle = "#000"; c.fillRect(0, 0, W, H); return; }
      const s = cur, t = s.kind === "clip" && !s.star ? Math.max(0, s.v.currentTime - s.in) : (performance.now() - t0) / 1000;
      if (s.kind === "card") drawCard(c, s, t);
      else if (s.kind === "credits") drawCredits(c, plan.credits, t, s.len, s.art, s.pic);
      else {
        const v = s.v, vw = v.videoWidth, vh = v.videoHeight; if (!vw && s.cutOut) return; c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
        if (vw) { const k = (vw >= vh ? Math.max : Math.min)(W / vw, H / vh), z = s.star ? 1 + t * .02 : 1, w = vw * k * z, h = vh * k * z; c.drawImage(v, (W - w) / 2, (H - h) / 2, w, h); }
        age(c); if (s.star) starTitle(c, s, t);
        const gone = Math.min(4.2, s.len); if (s.caption && t < gone) { // the character's name, once, documentary style. Never the actor's
          c.save(); c.globalAlpha = ease(Math.min(t - .3, gone - t) / .8); const g = c.createLinearGradient(0, 760, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.7)"); c.fillStyle = g; c.fillRect(0, 760, W, 320);
          c.textAlign = "left"; c.shadowColor = "#000"; c.shadowBlur = 18; c.fillStyle = CREAM; const [big, small] = s.caption.toUpperCase().split("|"); let size = 72; do { c.font = `${size}px ${TITLE}`; c.letterSpacing = size * .18 + "px"; size -= 4; } while (c.measureText(big).width > W - 220 && size > 36); c.fillText(big, 110, small ? 946 : 1000); if (small) { c.fillStyle = "#fff6e0"; c.font = `40px ${TEXT}`; c.fillText(small, 114, 1010); } c.restore();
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
      if (s.kind === "clip") { await Promise.race([s.v.play(), wait(5000).then(() => { throw new Error(`${s.name}'s clip wouldn't play`); })]); if (s.star) { if (!tune) fanfare(ctx, limit, ctx.currentTime, s.hit, s.no, stars.length, music.hall); else if (!s.no) { const n = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = .55; n.buffer = tune; n.connect(g).connect(limit); tuneAt = ctx.currentTime + .03; n.start(tuneAt); } music.level(0, .15); } else { if (s.src) s.src.start(ctx.currentTime, s.v.currentTime); s.vol.gain.setTargetAtTime(1, ctx.currentTime, .05); music.level(.1, .6); } }
      else if (s.voices) { let at = ctx.currentTime + s.lead; for (const v of s.voices) { // one narrator after the other; only he gets the echo
        const n = ctx.createBufferSource(), g = ctx.createGain(), m = measure(v.audio, 0, v.audio.duration); n.buffer = v.audio; g.gain.value = m.gain || 1; n.connect(g); g.connect(limit);
        if (v.who !== "her") { const room = ctx.createGain(); room.gain.value = .2; g.connect(room).connect(music.hall); } n.start(at); at += v.audio.duration + .3; } }
      if (s.kind !== "clip") music.level(s.kind === "credits" ? 1 : .6, .9);
      t0 = performance.now(); if (s.star && tune) t0 -= (ctx.currentTime - tuneAt - s.no * SLOT) * 1000; cur = s; // the picture keeps time with the tune if (next) prep(next).catch(() => { next.v = null; });
      const began = performance.now(); let fading = false;
      for (;;) {
        stop(); const t = s.kind === "clip" && !s.star ? s.v.currentTime - s.in : (performance.now() - t0) / 1000; if (s.star && s.v.currentTime >= s.outAt) s.v.pause();
        if (s.kind === "clip" && !s.seen && t > Math.min(.6, s.len / 2)) { // never hand over a film with blank scenes
          s.seen = true; const p = layer(16, 9), k = p.getContext("2d", { willReadFrequently: true }); k.drawImage(s.v, 0, 0, 16, 9); const d = k.getImageData(0, 0, 16, 9).data; let top = 0; for (let j = 0; j < d.length; j += 4) top = Math.max(top, d[j], d[j + 1], d[j + 2]);
          if (!s.v.videoWidth || top < 6) throw new Error(`${s.name}'s scene has no picture in this browser`);
        }
        if (s.kind === "clip" && !s.star && !fading && t > s.len - .2) { fading = true; s.vol.gain.setTargetAtTime(0, ctx.currentTime, .05); }
        say("Making your film", Math.min(1, (done + Math.min(t, s.len)) / total), total - done - t);
        if (t >= s.len - .02 || (s.v?.ended && !s.star)) break;
        if (performance.now() - began > (s.len + 10) * 1000) throw new Error(`${s.name ? s.name + "'s scene" : "a card"} got stuck`); await wait(25);
      }
      done += s.len; if (s.v) { s.v.pause(); s.v.remove(); try { s.src?.stop(); } catch {} const u = s.v.src; s.v = { currentTime: s.in + s.len, videoWidth: 0 }; URL.revokeObjectURL(u); s.blob = null; }
    }
    cur = null; await wait(400); rec.stop(); await ended;
    let blob = new Blob(parts, { type: type.split(";")[0] });
    if (blob.size < total * 20000) throw new Error(`the recording came out empty (${Math.round(blob.size / 1000)} KB, ${parts.length} pieces). Tell Claude this exact message`); // 12 Mbps should give about 1.5 MB a second
    if (type.includes("mp4")) { say("Adding the index so it skips smoothly", 1, 0); try { const fixed = defragMP4(await blob.arrayBuffer()); if (fixed && fixed.length > blob.size * .98) blob = new Blob([fixed], { type: "video/mp4" }); else console.warn("index rebuild skipped", fixed?.length, blob.size); /* never hand back something smaller than what was recorded */ } catch (e) { console.warn("index not added", e); } }
    return { blob, ext: type.includes("mp4") ? "mp4" : "webm", report, seconds: total };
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
return { stopAt, drawCredits, make, pack, drawCard, measure, tighten };
})();
