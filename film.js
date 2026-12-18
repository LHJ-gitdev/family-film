/* Joins the kept takes into one finished film, in the browser: picture cards, narrator, name captions, level sound, credits.
   No story text lives here. Everything about the story arrives from the database as a plan. */
window.FilmKit = (() => {
const W = 1920, H = 1080, FPS = 30;
const wait = ms => new Promise(r => setTimeout(r, ms));
const TAU = Math.PI * 2;

/* ---------- Pictures for the cards (all drawn here, no image files) ---------- */
const ell = (c, x, y, rx, ry, f, rot = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const grad = (c, a, b) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); };
function rays(c, t, a, b, y = 760) {
  c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b;
  for (let i = 0; i < 14; i++) { const x = i / 14 * TAU + t * .04; c.beginPath(); c.moveTo(W / 2, y); c.arc(W / 2, y, 1700, x, x + TAU / 28); c.fill(); }
}
function snow(c, t) {
  c.fillStyle = "#fff";
  for (let i = 0; i < 130; i++) {
    const s = 1 + (i % 4), y = (i * 97 + t * (28 + s * 18)) % (H + 20), x = (i * 211 + Math.sin(t * .7 + i) * 26) % W;
    c.globalAlpha = .35 + s * .14; c.beginPath(); c.arc(x, y, s * 1.5, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
}
function house(c, t) {
  grad(c, "#0d1a3c", "#3d3f77");
  for (let i = 0; i < 60; i++) { c.globalAlpha = .4 + .4 * Math.sin(t * 1.5 + i); ell(c, (i * 331) % W, (i * 137) % 560, 2, 2, "#fff"); }
  c.globalAlpha = 1; ell(c, 1640, 520, 84, 84, "#fff3cf"); ell(c, 1606, 500, 80, 80, "#23305e");
  ell(c, 400, 1130, 900, 260, "#c9d6ee"); ell(c, 1500, 1150, 950, 290, "#e6edf9");
  const bx = 610, by = 620;
  c.fillStyle = "#5b2333"; c.fillRect(bx, by, 700, 330);
  c.fillStyle = "#3d1726"; c.fillRect(bx + 520, by - 190, 70, 130);
  for (let i = 0; i < 4; i++) { const k = (t * .35 + i / 4) % 1; c.globalAlpha = .35 * (1 - k); ell(c, bx + 555 + Math.sin(t + i) * 14, by - 205 - k * 170, 20 + k * 34, 16 + k * 26, "#fff"); }
  c.globalAlpha = 1; c.fillStyle = "#f3f6fc"; c.beginPath(); c.moveTo(bx - 60, by + 10); c.lineTo(bx + 350, by - 190); c.lineTo(bx + 760, by + 10); c.closePath(); c.fill();
  const glow = .85 + .15 * Math.sin(t * 5) * Math.sin(t * 3.1);
  for (const [x, y] of [[70, 60], [240, 60], [410, 60], [570, 60], [70, 190], [570, 190], [240, 190]]) {
    c.globalAlpha = glow; c.fillStyle = "#ffc95a"; c.fillRect(bx + x, by + y, 76, 86); c.globalAlpha = 1;
    c.fillStyle = "#5b2333"; c.fillRect(bx + x + 35, by + y, 6, 86); c.fillRect(bx + x, by + y + 40, 76, 6);
  }
  c.fillStyle = "#1f5b46"; c.fillRect(bx + 405, by + 180, 92, 150); ell(c, bx + 451, by + 225, 24, 24, "#2f8a63"); ell(c, bx + 451, by + 225, 12, 12, "#1f5b46"); ell(c, bx + 451, by + 248, 7, 7, "#e0233c");
  ell(c, 960, 985, 560, 60, "#f4f7fd"); snow(c, t);
}
function plate(c, y = 860) { ell(c, 960, y + 26, 400, 70, "#0003"); ell(c, 960, y, 390, 84, "#f7f2e6"); ell(c, 960, y - 6, 290, 56, "#e4dac4"); }
function potato(c, t, y = 770, steam = true) {
  c.save(); c.translate(960, y); c.rotate(Math.sin(t * 1.2) * .03);
  ell(c, 0, 0, 190, 112, "#b96a1c", -.1); ell(c, -6, -10, 178, 98, "#e09a35", -.1); ell(c, -40, -42, 96, 40, "#f6c767", -.25);
  for (const [x, y2] of [[70, 20], [-90, 30], [20, 52], [112, -20]]) ell(c, x, y2, 11, 7, "#a65a16", .4);
  c.restore(); if (!steam) return;
  c.strokeStyle = "#ffffffaa"; c.lineWidth = 12; c.lineCap = "round";
  for (let i = -1; i <= 1; i++) { c.beginPath(); for (let k = 0; k <= 20; k++) { const yy = y - 130 - k * 7, xx = 960 + i * 90 + Math.sin(k * .5 + t * 3 + i) * 14; k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
}
function spot(c) { const g = c.createRadialGradient(960, 800, 60, 960, 800, 620); g.addColorStop(0, "#ffe6a5"); g.addColorStop(.55, "#8a6a3d55"); g.addColorStop(1, "#0000"); c.fillStyle = g; c.fillRect(0, 0, W, H); }
const ART = {
  house,
  potato(c, t) { rays(c, t, "#c8431f", "#e0672a"); plate(c); potato(c, t); },
  sneak(c, t) {
    grad(c, "#0d1330", "#23204d"); spot(c); plate(c); potato(c, t);
    [[250, 600], [520, 480], [1400, 480], [1670, 610]].forEach(([x, y], i) => {
      const shut = (t + i * 1.3) % 3.4 < .16, look = Math.sin(t * .9 + i) * 8 + (x < 960 ? 10 : -10);
      for (const d of [-42, 42]) { ell(c, x + d, y, 32, shut ? 4 : 38, "#fff"); if (!shut) ell(c, x + d + look, y + 8, 14, 18, "#111"); }
    });
  },
  fork(c, t) {
    rays(c, -t, "#14614f", "#1b7a63"); plate(c); potato(c, t, 770, false);
    c.save(); c.translate(1420, 640 + Math.sin(t * 2) * 16); c.rotate(-.75); c.fillStyle = "#dfe6ea";
    c.fillRect(-13, 0, 26, 330); c.beginPath(); c.roundRect(-56, -70, 112, 84, 26); c.fill(); for (const x of [-56, -19, 18]) c.fillRect(x, -190, 20 + 18 * (x > 0), 130); c.restore();
  },
  empty(c, t) {
    grad(c, "#1a1020", "#3a1c2c"); spot(c); plate(c);
    for (let i = 0; i < 16; i++) ell(c, 820 + (i * 73) % 290, 828 + (i * 37) % 50, 5 + i % 4, 4 + i % 3, "#c77f2a");
    c.fillStyle = "#f4b93a"; c.font = "260px 'Bebas Neue',Impact,sans-serif"; c.textAlign = "center"; c.fillText("?", 960, 760 + Math.sin(t * 2) * 10);
  },
  clue(c, t) {
    rays(c, t, "#3b2a6b", "#49358a"); const x = 960 + Math.sin(t * .8) * 130, y = 760;
    for (let i = 0; i < 24; i++) ell(c, 560 + i * 35, 780 + Math.sin(i * 1.7) * 34, 7 + i % 5, 6 + i % 4, "#e0a040");
    c.save(); c.beginPath(); c.arc(x, y, 160, 0, TAU); c.clip(); c.fillStyle = "#d9ecf5"; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 24; i++) ell(c, x + (560 + i * 35 - x) * 2, y + (780 + Math.sin(i * 1.7) * 34 - y) * 2, 15 + i % 5 * 2, 13 + i % 4 * 2, "#b96a1c"); c.restore();
    c.strokeStyle = "#f4b93a"; c.lineWidth = 26; c.beginPath(); c.arc(x, y, 160, 0, TAU); c.stroke();
    c.lineWidth = 44; c.lineCap = "round"; c.strokeStyle = "#7a3d1a"; c.beginPath(); c.moveTo(x + 125, y + 125); c.lineTo(x + 270, y + 270); c.stroke();
  },
};
function fit(c, text, size, max) { do { c.font = `${size}px 'Bebas Neue',Impact,sans-serif`; size -= 6; } while (c.measureText(text).width > max && size > 40); }
function drawCard(c, card, t) {
  c.save(); const z = 1 + Math.min(t, 20) * .004; c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
  (ART[card.art] || house)(c, t); c.restore();
  c.textAlign = "center"; c.shadowColor = "#000a"; c.shadowBlur = 24; c.shadowOffsetY = 6;
  c.fillStyle = "#fff6dd"; fit(c, card.title, 190, W - 240); c.fillText(card.title, W / 2, 270);
  if (card.sub) { c.fillStyle = "#f4b93a"; c.font = "600 54px Figtree,sans-serif"; c.fillText(card.sub, W / 2, 360); }
  c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0;
}
function drawCredits(c, list, t, dur) {
  grad(c, "#0d1a3c", "#3d3f77"); snow(c, t);
  const gap = 104, tall = 330 + list.length * gap, y0 = H - Math.min(1, t / (dur - 2.5)) * (H / 2 + tall / 2);
  c.textAlign = "center"; c.fillStyle = "#f4b93a"; c.font = "150px 'Bebas Neue',Impact,sans-serif"; c.fillText("The cast", W / 2, y0 + 130);
  list.forEach((p, i) => {
    const y = y0 + 270 + i * gap; c.font = "600 52px Figtree,sans-serif";
    c.textAlign = "right"; c.fillStyle = "#c9d6ee"; c.fillText(p.character || "Themselves", W / 2 - 36, y);
    c.textAlign = "left"; c.fillStyle = "#fff"; c.fillText(p.name, W / 2 + 36, y);
  });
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

const TYPES = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.4d0028,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm", "video/mp4"];
async function grab(url) { const r = await fetch(url); if (!r.ok) throw new Error("couldn't fetch a clip (" + r.status + ")"); return r.blob(); }
const fonts = () => Promise.all([document.fonts.load("100px 'Bebas Neue'"), document.fonts.load("600 50px Figtree")]).catch(() => {});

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
      if (s.url) { s.blob = await grab(s.url); try { s.audio = await ctx.decodeAudioData(await s.blob.arrayBuffer()); } catch { s.audio = null; } }
      if (s.kind === "card") s.len = Math.max(4, s.audio ? s.audio.duration + 1.8 : 0);
    }
    steps.push({ kind: "credits", len: 7 + plan.credits.length * .9 });

    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d", { alpha: false });
    const out = ctx.createMediaStreamDestination(), limit = ctx.createDynamicsCompressor(), trim = ctx.createGain();
    limit.threshold.value = -8; limit.ratio.value = 16; limit.attack.value = .003; limit.release.value = .15; trim.gain.value = 1.7;
    limit.connect(trim).connect(out); // goes to the file only, never the speakers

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

    let cur = null, t0 = 0; const met = new Set();
    const draw = () => {
      if (!cur) { c.fillStyle = "#000"; c.fillRect(0, 0, W, H); return; }
      const s = cur, t = s.kind === "clip" ? Math.max(0, s.v.currentTime - s.in) : (performance.now() - t0) / 1000;
      if (s.kind === "card") drawCard(c, s, t);
      else if (s.kind === "credits") drawCredits(c, plan.credits, t, s.len);
      else {
        const v = s.v, vw = v.videoWidth, vh = v.videoHeight; c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
        if (vw) { const k = (vw >= vh ? Math.max : Math.min)(W / vw, H / vh), w = vw * k, h = vh * k; c.drawImage(v, (W - w) / 2, (H - h) / 2, w, h); }
        if (s.first && t < 3.6) { // who's who, the first time we meet them
          const a = Math.min(1, t / .4, (3.6 - t) / .4); c.globalAlpha = Math.max(0, a); c.font = "96px 'Bebas Neue',Impact,sans-serif"; const w = Math.max(c.measureText(s.character || s.name).width, 320) + 90;
          c.fillStyle = "#c8431f"; c.beginPath(); c.roundRect(80, 820, w, 180, 24); c.fill(); c.textAlign = "left"; c.fillStyle = "#fff6dd"; c.fillText(s.character || s.name, 124, 918);
          c.font = "600 42px Figtree,sans-serif"; c.fillStyle = "#ffd98a"; c.fillText(s.character ? "played by " + s.name : "", 126, 972); c.globalAlpha = 1;
        }
      }
      const f = Math.min(1, t / .3, Math.max(0, s.len - t) / .3); if (f < 1) { c.globalAlpha = 1 - Math.max(0, f); c.fillStyle = "#000"; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    };
    // A worker keeps time so the picture stays steady even if the tab is busy.
    tick = new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${1000 / FPS})`], { type: "text/javascript" }))); tick.onmessage = draw;

    await prep(steps.find(s => s.kind === "clip") || {});
    const stream = new MediaStream([...cv.captureStream(FPS).getVideoTracks(), ...out.stream.getAudioTracks()]), parts = [];
    draw(); rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 12e6, audioBitsPerSecond: 192e3 }); rec.ondataavailable = e => e.data.size && parts.push(e.data);
    const ended = new Promise((r, x) => { rec.onstop = r; rec.onerror = e => x(e.error || new Error("recorder failed")); }); rec.start(1000);

    let done = 0;
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i], next = steps.slice(i + 1).find(x => x.kind === "clip"); await prep(s);
      if (s.kind === "clip") { s.first = !met.has(s.person); met.add(s.person); await Promise.race([s.v.play(), wait(5000).then(() => { throw new Error(`${s.name}'s clip wouldn't play`); })]); if (s.src) s.src.start(ctx.currentTime, s.v.currentTime); s.vol.gain.setTargetAtTime(1, ctx.currentTime, .05); }
      else if (s.audio) { const n = ctx.createBufferSource(), g = ctx.createGain(), m = measure(s.audio, 0, s.audio.duration); n.buffer = s.audio; g.gain.value = m.gain || 1; n.connect(g).connect(limit); n.start(ctx.currentTime + .7); }
      t0 = performance.now(); cur = s; if (next) prep(next).catch(() => { next.v = null; });
      const began = performance.now(); let fading = false;
      for (;;) {
        stop(); const t = s.kind === "clip" ? s.v.currentTime - s.in : (performance.now() - t0) / 1000;
        if (s.kind === "clip" && !fading && t > s.len - .2) { fading = true; s.vol.gain.setTargetAtTime(0, ctx.currentTime, .05); }
        say("Making your film", Math.min(1, (done + Math.min(t, s.len)) / total), total - done - t);
        if (t >= s.len - .02 || s.v?.ended || performance.now() - began > (s.len + 8) * 1000) break; await wait(25);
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
  await fonts(); const zip = new JSZip(), rows = []; let n = 0;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d"), png = () => new Promise(r => cv.toBlob(r, "image/png"));
  for (const s of plan.steps) {
    say("Packing the pieces", n / plan.steps.length); const no = String(++n).padStart(2, "0");
    if (s.kind === "card") {
      drawCard(c, s, 2); zip.file(`${no} PICTURE.png`, await png()); if (s.url) zip.file(`${no} NARRATOR.mp3`, await grab(s.url));
      rows.push([no, "Picture card" + (s.url ? " + narrator" : ""), s.url ? "Put the narrator's MP3 underneath, and stretch the picture until he has finished." : "Leave it on screen for 4 seconds."]);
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
return { make, pack, drawCard, measure };
})();
