(() => {
const $ = id => document.getElementById(id), G = window.GALLERY, cv = $('room');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const safe = u => /^https?:\/\//i.test(u || '') ? u : '';
const KEY = 'gallery-last';
const store = { get() { try { return sessionStorage.getItem(KEY) } catch { return null } },
  set(v) { try { v == null ? sessionStorage.removeItem(KEY) : sessionStorage.setItem(KEY, v) } catch {} } };

// Group by venue, keeping the order venues first appear
const venues = [...new Set(G.interns.map(p => p.venue))];
const people = venues.flatMap(v => G.interns.filter(p => p.venue === v));
const N = people.length;

$('intro').querySelector('h1').textContent = G.title;
$('intro').querySelector('p').textContent = G.subtitle;
document.title = G.title;

/* ---------- Find list (also the fallback when 3D is unavailable) ---------- */
let showOnWall = null;
function list() {
  const q = $('q').value.trim().toLowerCase(), box = $('list'); box.textContent = '';
  venues.forEach(v => {
    const hit = people.map((p, i) => [p, i]).filter(([p]) => p.venue === v && (p.name + ' ' + v).toLowerCase().includes(q));
    if (!hit.length) return;
    const h = document.createElement('h2'); h.textContent = v; box.append(h);
    hit.forEach(([p, i]) => {
      const r = document.createElement('div'); r.className = 'row';
      const b = document.createElement('button'); b.textContent = p.name;
      b.onclick = () => { if (showOnWall) { $('find').close(); showOnWall(i) } else if (safe(p.blog)) location.assign(p.blog) };
      r.append(b);
      if (safe(p.blog)) { const a = document.createElement('a'); a.href = p.blog; a.textContent = 'Blog'; a.setAttribute('aria-label', p.name + ' blog'); r.append(a) }
      box.append(r);
    });
  });
  if (!box.firstChild) box.textContent = 'No match. Try a surname or a venue.';
}
$('q').oninput = list; list();
$('x').onclick = () => $('find').close();

let gl;
try { gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true }) } catch {}
if (!gl) {
  document.body.classList.add('flat'); cv.hidden = true; $('enter').hidden = true; $('x').hidden = true;
  $('intro').style.position = 'static'; $('find').show(); return;
}

/* ---------- Room ---------- */
const ROWS = N > 16 ? 2 : 1, COLS = Math.max(2, Math.ceil(N / 4 / ROWS)), GAP = 2.05;
const W = Math.max(7.5, COLS * GAP + 1.5), H = ROWS === 2 ? 4.9 : 3.9, EYE = ROWS === 2 ? 2.3 : 1.75;
const ROWY = ROWS === 2 ? [3.2, 1.52] : [1.95];
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 1, .05, 80);
cam.rotation.order = 'YXZ';
gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
const ANI = gl.capabilities.getMaxAnisotropy();
const tex = c => { const t = new THREE.CanvasTexture(c); t.anisotropy = ANI; return t };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] };
const flat = o => new THREE.MeshBasicMaterial(o);
const FONT = '"Albert Sans",system-ui,sans-serif';
const unit = new THREE.PlaneGeometry(1, 1), cube = new THREE.BoxGeometry(1, 1, 1);
const plane = (m, w, h, x, y, z, to) => { const o = new THREE.Mesh(unit, m); o.scale.set(w, h, 1); o.position.set(x, y, z); to.add(o); return o };
const box = (m, w, h, d, x, y, z, to) => { const o = new THREE.Mesh(cube, m); o.scale.set(w, h, d); o.position.set(x, y, z); to.add(o); return o };

// Where each frame hangs: wall, x, y
const slots = []; let n = 0;
for (let w = 0; w < 4; w++) {
  const count = Math.floor(N / 4) + (w < N % 4 ? 1 : 0), cols = Math.ceil(count / ROWS);
  for (let k = 0; k < count; k++) { const c = Math.floor(k / ROWS); slots[n++] = { w, x: (c - (cols - 1) / 2) * GAP, y: ROWY[k % ROWS] } }
}

// Painted light: no real-time lights, so phones stay cool
function wallTexture(w) {
  const [c, g] = canvas(2048, Math.round(2048 * H / W)), s = 2048 / W, hh = c.height;
  g.fillStyle = '#1b3b94'; g.fillRect(0, 0, 2048, hh);
  const xs = [...new Set(slots.filter(p => p.w === w).map(p => p.x))];
  g.globalCompositeOperation = 'lighter';
  xs.forEach(x => { g.save(); g.translate((x + W / 2) * s, hh * .3); g.scale(1, 1.75);
    const r = 1.35 * s, l = g.createRadialGradient(0, 0, 0, 0, 0, r);
    l.addColorStop(0, 'rgba(92,112,130,.62)'); l.addColorStop(.5, 'rgba(60,78,100,.34)'); l.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = l; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore() });
  g.globalCompositeOperation = 'source-over';
  [[0, 1], [2048, -1]].forEach(([x, d]) => { const l = g.createLinearGradient(x, 0, x + d * .9 * s, 0);
    l.addColorStop(0, 'rgba(5,12,50,.6)'); l.addColorStop(1, 'rgba(5,12,50,0)'); g.fillStyle = l; g.fillRect(0, 0, 2048, hh) });
  const t = (G.wallText || [])[w];
  if (t) { g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${.36 * s}px ${FONT}`; g.fillText(t, 1024, hh - (H - .58) * s, 1800) }
  return tex(c);
}
function samplePhoto(i) {
  const [c, g] = canvas(640, 480), P = ['#f2b8a0', '#9fd0d8', '#f3d27a', '#b9c7f0', '#a9d3b0', '#e7b3cb'], v = venues.indexOf(people[i].venue) % 6;
  g.fillStyle = P[v]; g.fillRect(0, 0, 640, 480);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(90 + i * 97 % 460, 150, 190, 0, 7); g.fill();
  const skin = ['#c98d63', '#a86f48', '#dba77c'][i % 3];
  g.fillStyle = ['#fff', '#26356b', '#c4161c'][i % 3]; g.beginPath(); g.ellipse(320, 500, 170, 165, 0, 0, 7); g.fill();
  g.fillStyle = skin; g.fillRect(286, 285, 68, 75); g.beginPath(); g.arc(320, 360, 34, 0, 7); g.fill();
  g.fillStyle = '#1d1715'; g.beginPath(); g.ellipse(320, 205, 94, 106, 0, 0, 7); g.fill();
  if (i % 2) g.fillRect(228, 205, 184, 130);
  g.fillStyle = skin; g.beginPath(); g.ellipse(320, 235, 74, 90, 0, 0, 7); g.fill();
  return tex(c);
}
function plaque(p) {
  const [c, g] = canvas(640, 128); g.fillStyle = '#fff'; g.fillRect(0, 0, 640, 128);
  const fit = (s, px, wt, y, col) => { do g.font = `${wt} ${px}px ${FONT}`; while (g.measureText(s).width > 608 && (px -= 2) > 22); g.fillStyle = col; g.fillText(s, 320, y, 608) };
  g.textAlign = 'center'; g.textBaseline = 'middle';
  fit(p.name, 56, 800, 46, '#10193a'); fit(p.venue, 34, 400, 97, '#3c4663');
  return tex(c);
}

const side = flat({ color: 0x2a2a30 }), top = flat({ color: 0x55555e }), face = flat({ color: 0x131318 });
const frameMat = [side, side, top, side, face, face], white = flat({ color: 0xf6f5f1 }), trim = flat({ color: 0xeef0f6 }), rail = flat({ color: 0x30333d });
const pics = people.map(() => ({ map: flat({ color: 0xffffff }), parts: [], hang: null }));
const hit = [];
const shade = (() => { const [c, g] = canvas(256, 256); g.filter = 'none'; g.shadowColor = 'rgba(4,10,40,.8)'; g.shadowBlur = 30; g.shadowOffsetX = 400; g.fillRect(-400 + 36, 36, 184, 184); return flat({ map: tex(c), transparent: true, depthWrite: false }) })();

function buildWalls(parent, real) {
  for (let w = 0; w < 4; w++) {
    const g = new THREE.Group(); g.rotation.y = -w * Math.PI / 2; parent.add(g);
    plane(wallMats[w], W, H, 0, H / 2, -W / 2, g);
    box(trim, W, .2, .05, 0, .1, -W / 2 + .025, g);
    if (real) box(trim, W, .12, .12, 0, H - .06, -W / 2 + .06, g);
    slots.forEach((s, i) => { if (s.w !== w) return;
      const h = new THREE.Group(); h.position.set(s.x, s.y, -W / 2); g.add(h);
      const f = box(frameMat, 1, 1, .08, 0, 0, .04, h), m = plane(white, 1, 1, 0, 0, .0815, h), p = plane(pics[i].map, 1, 1, 0, 0, .083, h);
      const c = plane(plaques[i], 1.3, .26, 0, -.715, .012, h);
      const d = plane(shade, 1, 1, 0, -.07, .006, h);
      pics[i].parts.push([f, m, p, d, c]);
      if (real) { pics[i].hang = h; f.userData.i = i; hit.push(f) } });
    if (real) { const r = W / 2 - 1.5; box(rail, W - 3, .04, .04, 0, H - .1, -r, g);
      [...new Set(slots.filter(s => s.w === w).map(s => s.x))].forEach(x => { if (Math.abs(x) > r) return; const l = box(rail, .1, .1, .26, x, H - .24, -r, g); l.rotation.x = .75 }) }
  }
}
function setPhoto(i, t, ar) {
  const w = ar > 1.36 ? 1.28 : .94 * ar, h = ar > 1.36 ? 1.28 / ar : .94; // keep each photo's own shape
  pics[i].map.map = t; pics[i].map.needsUpdate = true; pics[i].w = w + .2; pics[i].h = h + .2;
  pics[i].parts.forEach(([f, m, p, d, c]) => { c.position.y = -(h + .2) / 2 - .145; d.scale.set((w + .2) * 1.32, (h + .2) * 1.36, 1); p.scale.set(w, h, 1); m.scale.set(w + .12, h + .12, 1); f.scale.set(w + .2, h + .2, .08) });
  dirty = true;
}
let wallMats, plaques, dirty = true;
function build() {
  wallMats = [0, 1, 2, 3].map(w => flat({ map: wallTexture(w) })); plaques = people.map(p => flat({ map: plaque(p) }));
  buildWalls(scene, true);
  const under = new THREE.Group(); under.scale.y = -1; scene.add(under); buildWalls(under, false); // floor reflection
  const [c, g] = canvas(1024, 1024), tones = ['#c49a6c', '#b98e60', '#cda577', '#bf9566', '#c8a071'];
  for (let r = 0; r < 8; r++) for (let k = -1; k < 3; k++) { const x = k * 512 + r * 197 % 512, y = r * 128;
    g.fillStyle = tones[(r * 3 + k * 2 + 5) % 5]; g.fillRect(x, y, 512, 128);
    g.strokeStyle = 'rgba(95,60,28,.16)'; g.lineWidth = 2; for (let q = 0; q < 5; q++) { g.beginPath(); g.moveTo(x, y + 14 + q * 25); g.bezierCurveTo(x + 170, y + 4 + q * 27, x + 340, y + 26 + q * 22, x + 512, y + 14 + q * 25); g.stroke() }
    g.strokeStyle = 'rgba(60,35,15,.6)'; g.lineWidth = 3; g.strokeRect(x, y, 512, 128) }
  const ft = tex(c); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(W / 2.6, W / 2.6);
  const fl = plane(flat({ map: ft, transparent: true, opacity: .9 }), W, W, 0, 0, 0, scene); fl.rotation.x = -Math.PI / 2;
  const [c2, g2] = canvas(1024, 1024); g2.fillStyle = '#dfe4f0'; g2.fillRect(0, 0, 1024, 1024);
  g2.fillStyle = '#b8c2d8'; g2.fillRect(312, 312, 400, 400); g2.fillStyle = '#fff'; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) g2.fillRect(324 + a * 96, 324 + b * 96, 88, 88);
  const ce = plane(flat({ map: tex(c2) }), W, W, 0, H, 0, scene); ce.rotation.x = Math.PI / 2;
  people.forEach((p, i) => {
    setPhoto(i, samplePhoto(i), 4 / 3);
    if (!p.photo) return;
    const im = new Image(); im.onload = () => { const k = Math.min(1, 900 / Math.max(im.width, im.height)), [c, g] = canvas(Math.round(im.width * k), Math.round(im.height * k));
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      try { g.getImageData(0, 0, 1, 1) } catch { return } // opened by double-click: browsers block local photos
      setPhoto(i, tex(c), im.width / im.height) };
    im.src = p.photo;
  });
}

/* ---------- Looking around ---------- */
let yaw = 0, pitch = 0, fov = 55, base = 55, vy = 0, vp = 0, inside = false, busy = false, focus = -1, hover = -1, tween = null;
const pos = new THREE.Vector3(0, EYE, 0), home = pos.clone(), V = new THREE.Vector3(), Q = new THREE.Quaternion();
function size() { const w = innerWidth, h = Math.max(200, innerHeight - (inside ? 0 : $('intro').offsetHeight)); cv.style.height = h + 'px'; gl.setSize(w, h, false); cam.aspect = w / h; const b = innerWidth < innerHeight ? 70 : 54; fov += b - base; base = b; dirty = true }
const setFov = f => { fov = clamp(f, 20, base + 14); dirty = true };
const near = a => yaw + Math.atan2(Math.sin(a - yaw), Math.cos(a - yaw));
function go(to, ms, done) { vy = vp = 0; if (calm) ms = 1; tween = { t0: performance.now(), ms, a: { yaw, pitch, fov, p: pos.clone() }, b: { yaw, pitch, fov, p: pos.clone(), ...to }, done }; dirty = true }
const at = i => pics[i].hang.getWorldPosition(new THREE.Vector3());
function aim(i) { const p = at(i); return { yaw: near(Math.atan2(-p.x, -p.z)), pitch: Math.atan2(p.y - EYE, Math.hypot(p.x, p.z)) } }
function closeUp(i) { const s = slots[i], a = -s.w * Math.PI / 2, p = at(i), half = THREE.MathUtils.degToRad(base) / 2;
  const d = Math.max(pics[i].h / 2 / Math.tan(half), pics[i].w / 2 / Math.tan(half) / cam.aspect) * 1.12;
  return { yaw: near(a), pitch: 0, fov: base, p: p.add(V.set(Math.sin(a), 0, Math.cos(a)).multiplyScalar(d + .08).clone()) } }
function open(i) {
  if (busy) return; busy = true; $('bot').hidden = true;
  go(closeUp(i), 1100, () => { const u = safe(people[i].blog);
    if (u) { store.set(i); $('veil').classList.add('on'); setTimeout(() => location.assign(u), calm ? 0 : 220) }
    else { $('demo').querySelector('b').textContent = people[i].name; $('demo').showModal() } });
}
function stepBack(i) { $('veil').classList.remove('on'); $('bot').hidden = false; go({ p: home.clone(), fov: base, ...(i == null ? {} : aim(i)) }, 900, () => busy = false) }
$('back').onclick = () => $('demo').close(); $('demo').onclose = () => stepBack();
addEventListener('pageshow', e => { if (e.persisted && busy) { store.set(null); stepBack() } });
showOnWall = i => { enter(); go({ ...aim(i), fov: 34, p: home.clone() }, 1000) };
function enter() { if (inside) return; inside = true; $('intro').hidden = true; $('top').hidden = $('bot').hidden = false; size() }
$('enter').onclick = () => { enter(); go({ yaw: near(0), pitch: 0, fov: base }, 1200); cv.focus({ preventScroll: true }) };
$('findBtn').onclick = () => { $('q').value = ''; list(); $('find').showModal() };
$('zin').onclick = () => setFov(fov - 8); $('zout').onclick = () => setFov(fov + 8);

const ray = new THREE.Raycaster();
const pick = (x, y) => { ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, cam); const h = ray.intersectObjects(hit)[0]; return h ? h.object.userData.i : -1 };
const pts = new Map(); let moved = 0, pinch = 0;
cv.onpointerdown = e => { if (busy || !inside) return; cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; else moved = 99; pinch = 0; vy = vp = 0; tween = null };
cv.onpointermove = e => {
  if (busy || !inside) return;
  const p = pts.get(e.pointerId);
  if (!p) { if (e.pointerType === 'mouse') { hover = pick(e.clientX, e.clientY); cv.classList.toggle('over', hover >= 0); dirty = true } return }
  const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) setFov(fov * pinch / d); pinch = d; return }
  moved += Math.abs(dx) + Math.abs(dy); hover = -1; cv.classList.add('drag');
  const k = THREE.MathUtils.degToRad(fov) / innerHeight * 1.25; vy = dx * k; vp = dy * k; yaw += vy; pitch = clamp(pitch + vp, -.95, .95); dirty = true;
};
const up = e => { if (!pts.delete(e.pointerId)) return; pinch = 0; cv.classList.remove('drag');
  if (e.type === 'pointerup' && moved < 9) { const i = pick(e.clientX, e.clientY); if (i >= 0) open(i) } };
cv.onpointerup = up; cv.onpointercancel = up;
cv.onpointerleave = () => { hover = -1; dirty = true };
cv.addEventListener('wheel', e => { e.preventDefault(); if (inside && !busy) setFov(fov + clamp(e.deltaY, -60, 60) * .06) }, { passive: false });
cv.onkeydown = e => { if (!inside || busy) return; const k = e.key, s = .09;
  if (k === 'ArrowLeft') yaw += s; else if (k === 'ArrowRight') yaw -= s; else if (k === 'ArrowUp') pitch = clamp(pitch + s, -.95, .95); else if (k === 'ArrowDown') pitch = clamp(pitch - s, -.95, .95);
  else if (k === '+' || k === '=') setFov(fov - 6); else if (k === '-') setFov(fov + 6); else if (k === 'Enter' && focus >= 0) open(focus); else return;
  tween = null; hover = -1; e.preventDefault(); dirty = true };

function nearest() { // frame closest to the middle of the view
  let b = -1, bd = .2; cam.getWorldDirection(V); const v = V.clone();
  pics.forEach((p, i) => { const d = at(i).sub(cam.position).normalize().angleTo(v); if (d < bd) { bd = d; b = i } }); return b }
const [capB, capS] = [$('cap').querySelector('b'), $('cap').querySelector('span')];
function frame(now) {
  requestAnimationFrame(frame);
  if (tween) { const k = clamp((now - tween.t0) / tween.ms, 0, 1), e = k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2, { a, b } = tween;
    yaw = a.yaw + (b.yaw - a.yaw) * e; pitch = a.pitch + (b.pitch - a.pitch) * e; fov = a.fov + (b.fov - a.fov) * e; pos.lerpVectors(a.p, b.p, e); dirty = true;
    if (k === 1) { const d = tween.done; tween = null; d && d() } }
  else if (!inside) { if (!calm) { yaw -= .0012; dirty = true } }
  else if (!pts.size && Math.abs(vy) + Math.abs(vp) > .0002) { yaw += vy *= .93; pitch = clamp(pitch + (vp *= .93), -.95, .95); dirty = true }
  if (!dirty) return; dirty = false;
  cam.position.copy(pos); cam.rotation.set(pitch, yaw, 0); cam.fov = fov;
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const f = !inside ? -1 : busy ? focus : hover >= 0 ? hover : nearest();
  if (f !== focus) { if (focus >= 0) pics[focus].hang.scale.setScalar(1); if (f >= 0) pics[f].hang.scale.setScalar(1.07); focus = f }
  const p = people[focus]; capB.textContent = p ? p.name : 'Drag to look around'; capS.textContent = p ? p.venue + ' · select the frame to open the blog' : 'Pinch or scroll to zoom';
  gl.render(scene, cam);
}
(document.fonts ? Promise.race([Promise.all([document.fonts.load('800 20px "Albert Sans"'), document.fonts.load('400 20px "Albert Sans"')]), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).catch(() => {}).then(() => {
  size(); build(); addEventListener('resize', size);
  const last = store.get(); store.set(null);
  if (last !== null && people[last]) { enter(); busy = true; const c = closeUp(+last); yaw = c.yaw; fov = c.fov; pos.copy(c.p); stepBack(+last) } // coming back from a blog
  requestAnimationFrame(frame);
});
})();
