// ==================== DAY & NIGHT ====================
const DAY = [
  { t: 0, sun: '#ffd6a0', si: 2.5, az: -0.95, el: 0.62, top: '#5fa9e8', hor: '#ffe6c6', hs: '#e4f0ff', hg: '#c9a27a', hi: 1.15, env: 0.40, night: 0, tint: '#fff9ef' },
  { t: 0.16, sun: '#fff1d6', si: 2.95, az: -0.6, el: 0.95, top: '#3f97e6', hor: '#d6eeff', hs: '#e6f2ff', hg: '#cfae88', hi: 1.15, env: 0.42, night: 0, tint: '#ffffff' },
  { t: 0.46, sun: '#fff1d6', si: 2.95, az: 0.25, el: 1.0, top: '#3f97e6', hor: '#d6eeff', hs: '#e6f2ff', hg: '#cfae88', hi: 1.15, env: 0.42, night: 0, tint: '#ffffff' },
  { t: 0.62, sun: '#ffc98c', si: 2.6, az: 0.75, el: 0.62, top: '#5a86cf', hor: '#ffd09a', hs: '#ffe2c4', hg: '#c99a72', hi: 1.05, env: 0.36, night: 0.15, tint: '#fff6ea' },
  { t: 0.74, sun: '#ffa674', si: 1.8, az: 1.0, el: 0.46, top: '#4b4f9c', hor: '#ffa277', hs: '#f3c4c8', hg: '#b0806c', hi: 0.95, env: 0.30, night: 0.62, tint: '#fff6ef' },
  { t: 0.82, sun: '#b9c6ff', si: 0.85, az: -0.5, el: 0.8, top: '#121a42', hor: '#3c4c8c', hs: '#b3b2e8', hg: '#8a6c60', hi: 1.05, env: 0.20, night: 1, tint: '#f3f3ff' },
  { t: 0.94, sun: '#b9c6ff', si: 0.85, az: -0.7, el: 0.8, top: '#121a42', hor: '#3c4c8c', hs: '#b3b2e8', hg: '#8a6c60', hi: 1.05, env: 0.20, night: 1, tint: '#f3f3ff' },
  { t: 1, sun: '#ffd6a0', si: 2.5, az: -0.95, el: 0.62, top: '#5fa9e8', hor: '#ffe6c6', hs: '#e4f0ff', hg: '#c9a27a', hi: 1.15, env: 0.40, night: 0, tint: '#fff9ef' }
];
DAY.forEach(k => { for (const c of ['sun', 'top', 'hor', 'hs', 'hg', 'tint']) k[c] = new THREE.Color(k[c]); });
const Light = { sun: new THREE.Color(), top: new THREE.Color(), hor: new THREE.Color(), hs: new THREE.Color(), hg: new THREE.Color(), tint: new THREE.Color() };
function sampleDay(t) {
  let i = 0; while (i < DAY.length - 2 && DAY[i + 1].t <= t) i++;
  const a = DAY[i], b = DAY[i + 1], k = clamp((t - a.t) / (b.t - a.t), 0, 1);
  for (const c of ['sun', 'top', 'hor', 'hs', 'hg', 'tint']) Light[c].copy(a[c]).lerp(b[c], k);
  for (const c of ['si', 'az', 'el', 'hi', 'env', 'night']) Light[c] = lerp(a[c], b[c], k);
}

const easeOutBack = t => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
// Every level has shadows, glow and smooth edges. px caps the pixels drawn, in millions, for very large screens.
const TIERS = { high: { dpr: 2, px: 6, msaa: 4, shadow: 2048, tilt: 0.5 }, medium: { dpr: 1.5, px: 3, msaa: 2, shadow: 1536, tilt: 0 }, low: { dpr: 1, px: 1.5, msaa: 2, shadow: 1024, tilt: 0 } };
// Auto starts at the top and only steps down if a device can't hold 60. [detail, share of full resolution, what it costs next to the top step]
const STEPS = [['high', 1, 1], ['high', 0.8, 0.83], ['high', 0.64, 0.69], ['medium', 0.64, 0.52], ['medium', 0.5, 0.43], ['medium', 0.4, 0.37], ['low', 0.4, 0.3], ['low', 0.3, 0.25]], GFX_KEY = 'ck_gfx_step';
const _ball = new THREE.Sphere();
class Renderer3D {
  constructor(canvas) {
    const gl = this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping; // the final pass grades and encodes
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; _aniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
    if (!gl.capabilities.isWebGL2) throw new Error('This browser has no WebGL 2'); makeMaterials(); Bones.init(); this.leanResolve();
    const decal = (kind, o) => new THREE.MeshBasicMaterial(Object.assign({ map: softTex(kind), vertexColors: true, transparent: true, depthWrite: false }, o));
    MAT.shade = decal('box'); MAT.pool = decal('pool', { blending: THREE.AdditiveBlending });
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(28, 1, 1.5, 320); this.scene.environment = makeEnv(gl); makeEnvCube(gl, this.scene.environment);
    this.scene.fog = new THREE.Fog(0xffffff, 60, 170);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); this.sun = new THREE.DirectionalLight(0xffffff, 2); this.sun.castShadow = true; this.sun.shadow.bias = -0.0005; this.sun.shadow.normalBias = 0.035; this.sun.shadow.radius = 3;
    this.warm = new THREE.PointLight(0xffb26b, 0, 15, 1.3); this.scene.add(this.hemi, this.sun, this.sun.target, this.warm);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, night: { value: 0 }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() } },
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 d; uniform vec3 top, hor, sunDir, sunCol; uniform float night; float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
        void main(){ vec3 n = normalize(d); float h = clamp(n.y, 0.0, 1.0); vec3 c = mix(hor, top, pow(h, 0.55)); float s = max(0.0, dot(n, sunDir)); c += sunCol * (pow(s, 380.0) * 2.0 + pow(s, 14.0) * 0.1) * (1.0 - night * 0.7);
          if (night > 0.2) { vec3 q = floor(n * 130.0); float st = step(0.9965, h3(q)); c += vec3(0.8, 0.85, 1.0) * st * (night - 0.2) * smoothstep(0.02, 0.3, h); } gl_FragColor = vec4(c, 1.0); }` }));
    this.sky.frustumCulled = false; this.sky.renderOrder = 9; this.scene.add(this.sky);
    this.fxs = new Particles(1500); this.scene.add(this.fxs.mesh); this.rain = new RainFX(this.scene); this.party = 0;
    this.post = new Post(gl); this.chunks = new Map(); this.pops = new Map(); this.chars = new Map(); this.cars = new Map(); this.frame = 0; this.stickers = new Map();
    this.items = {}; for (const k of ['primary', 'secondary', 'specialty', 'bill', 'trash']) { const m = new THREE.InstancedMesh(itemGeo('coffee', k).geo, MAT.many, k === 'bill' ? 360 : 260); m.customDepthMaterial = DEPTH.many; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = true; m.count = 0; this.scene.add(m); this.items[k] = m; }
    this.blobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: softTex('round'), color: 0x1d0f07, transparent: true, depthWrite: false, opacity: 0.55 }), 220); this.blobs.frustumCulled = false; this.blobs.renderOrder = 1; this.scene.add(this.blobs);
    this.buildPads(); this.buildExtras(); this.clouds(); this.zoom = 1; this.titleK = 1; this.focusT = 0; this.night = 0;
    this.auto = { n: 0, t: 0, skip: 1, good: 0, limit: 0, ceil: -1, retry: 0, wait: 2e4, trial: null }; let step = 0; try { step = clamp(parseInt(localStorage.getItem(GFX_KEY)) || 0, 0, STEPS.length - 1); } catch (_) {} this.step = step; this.applyQuality(); this.watchContext(canvas);
  }

  // Smoothed edges are worked out inside the graphics card. Copying out only the colour, and throwing the rest away, saves a lot of memory traffic on phones.
  leanResolve() {
    const c = this.gl.getContext(), blit = c.blitFramebuffer.bind(c), rest = [c.COLOR_ATTACHMENT0, c.DEPTH_ATTACHMENT];
    c.blitFramebuffer = (a, b, w, h, x, y, x1, y1, mask, filter) => { blit(a, b, w, h, x, y, x1, y1, c.COLOR_BUFFER_BIT, filter); c.invalidateFramebuffer(c.READ_FRAMEBUFFER, rest); };
  }

  // ---- quality ----
  applyQuality() { const q = saveData.settings.quality; if (q === 'auto') this.setStep(this.step); else { this.tier = q; this.share = 1; this.lite = false; this.resize(); } }
  setStep(i) { this.step = i; [this.tier, this.share] = STEPS[i]; this.resize(); try { localStorage.setItem(GFX_KEY, i); } catch (_) {} }
  resize() {
    const w = innerWidth || 1280, h = innerHeight || 720, T = TIERS[this.tier], auto = saveData.settings.quality === 'auto', top = auto ? TIERS.high : T, native = Math.min(devicePixelRatio || 1, 2), full = Math.min(w * h * Math.min(native, top.dpr) ** 2, top.px * 1e6), area = Math.max(full * this.share, Math.min(full, 5.5e5));
    const pr = this.shotPR || Math.sqrt(area / (w * h)), pw = Math.max(64, Math.round(w * pr)), ph = Math.max(64, Math.round(h * pr)); this.w = w; this.h = h; this.pr = pr; this.ph = ph; this.sharpness = Math.min(1, pr / native);
    if (this.sun.shadow.mapSize.x !== T.shadow || !this.sun.shadow.map) { makeSunMap(this.sun, T.shadow); this.gl.shadowMap.needsUpdate = true; }
    this.gl.setPixelRatio(1); this.gl.setSize(pw, ph, false); this.post.setup(pw, ph, this.shotPR ? 4 : T.msaa, true); this.post.out.uniforms.sharp.value = clamp((native / pr - 1) * 0.3, 0, 0.16); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
  }
  // Phones may drop the graphics while the game is in the background. Save, and start again when they come back.
  watchContext(canvas) {
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; persistSave(); setTimeout(() => { if (this.lost && !document.hidden) location.reload(); }, 4000); }); canvas.addEventListener('webglcontextrestored', () => location.reload());
  }  // One sharp frame, whatever the quality setting, copied off the screen for photo mode.
  shoot() {
    this.shotPR = Math.min(2.5, Math.sqrt(7e6 / (this.w * this.h))); this.resize(); this.render(0.0001, performance.now() / 1000); const s = this.gl.domElement, c = document.createElement('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0);
    this.shotPR = 0; this.resize(); this.render(0.0001, performance.now() / 1000); return c;
  }
  // Watches the real frame rate, about once a second.
  autoTune(raw) {
    const a = this.auto; if (saveData.settings.quality !== 'auto' || document.hidden || raw > 250) { a.n = a.t = 0; a.skip = 1; return; }
    a.n++; a.t += raw; if (a.t < 900) return; const avg = a.t / a.n, now = performance.now(), last = STEPS.length - 1; a.n = a.t = 0; if (a.skip > 0) { a.skip--; return; }
    if (a.trial) { // did the step down help? If not, pixels aren't the problem (a phone saving battery, say), so give the detail back
      const b = a.trial; a.trial = null; if (avg > b.avg * 0.93) { a.limit = avg * 1.12; a.ceil = -1; a.skip = 1; this.lite = true; this.setStep(b.from); return; }
    }
    if (avg > Math.max(18.4, a.limit)) {
      if (this.step >= last) { this.lite = true; return; } const want = STEPS[this.step][2] * 17.2 / avg; let i = this.step + 1; while (i < last && STEPS[i][2] > want) i++;
      a.trial = { from: this.step, avg }; a.ceil = this.step; a.retry = now + a.wait; a.wait = Math.min(a.wait * 2, 3e5); a.good = 0; a.skip = 1; this.setStep(i);
    } else if (avg < 17.4 && this.step > 0 && ++a.good >= 4 && (this.step - 1 > a.ceil || now > a.retry)) { a.good = 0; a.skip = 1; this.setStep(this.step - 1); }
  }
  // ---- static scene ----
  sticker(parent, tex, w, h, x, y, z, ry, neon) {
    const key = tex.uuid + (neon ? 'n' : ''); let mat = this.stickers.get(key);
    if (!mat) { mat = neon ? new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }); mat.userData.neon = !!neon; this.stickers.set(key, mat); }
    const m = new THREE.Mesh(cachedGeo(`pl${w},${h}`, () => new THREE.PlaneGeometry(w, h)), mat); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = !neon; parent.add(m); return m;
  }
  buildPads() {
    const g = new THREE.InstancedBufferGeometry(), base = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.uv = base.attributes.uv;
    this.padPos = new THREE.InstancedBufferAttribute(new Float32Array(40 * 4), 4).setUsage(THREE.DynamicDrawUsage); this.padDat = new THREE.InstancedBufferAttribute(new Float32Array(40 * 3), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aPos', this.padPos); g.setAttribute('aDat', this.padDat); g.instanceCount = 0;
    const m = this.padMesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: { value: 0 } },
      vertexShader: 'attribute vec4 aPos; attribute vec3 aDat; varying vec2 vP; varying vec2 vS; varying vec3 vD; void main(){ vS = aPos.zw; vP = (uv - 0.5) * (aPos.zw + 0.7); vD = aDat; vec3 p = vec3(aPos.x + vP.x, 0.024, aPos.y - vP.y); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }',
      fragmentShader: `varying vec2 vP; varying vec2 vS; varying vec3 vD; uniform float time; float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
        void main(){ float hot = vD.y, d = box(vP, vS * 0.5, 0.26); vec3 gold = vec3(1.0, 0.66, 0.12), green = vec3(0.16, 0.82, 0.32), idle = vec3(1.0, 0.95, 0.86); float pulse = 0.5 + 0.5 * sin(time * 4.0);
          float inside = smoothstep(0.02, -0.02, d), fill = step(vP.y / vS.y + 0.5, vD.x) * inside; float line = smoothstep(0.035, 0.0, abs(d + 0.06) - 0.028);
          float per = atan(vP.y, vP.x) * 5.0; float dash = smoothstep(0.35, 0.5, abs(fract(per - time * 0.55) - 0.5) * 2.0); line *= mix(dash, 1.0, max(hot * 0.7, vD.z)); float glow = exp(-abs(d) * 5.5) * (0.12 + hot * (0.3 + 0.2 * pulse));
          vec3 edge = mix(idle, gold, hot); vec3 c = mix(mix(vec3(0.13, 0.07, 0.035), gold * 0.42, hot), green, fill); float a = max(inside * (0.5 + hot * 0.06), fill * 0.82); c = mix(c, edge * (1.0 + hot * 0.7), line); a = max(a, line * (0.75 + 0.25 * hot)); c = mix(edge * 1.3, c, max(inside, clamp(a + 0.001, 0.0, 1.0))); a = max(a, glow); if (a < 0.01) discard; gl_FragColor = vec4(c, a); }` }));
    m.frustumCulled = false; m.renderOrder = 2; this.scene.add(m);
  }
  buildExtras() {
    const mk = fn => { const b = new Batch(), g = new THREE.Group(); fn(b); b.build(g, { ao: 0 }); g.visible = false; this.scene.add(g); return g; };
    this.bag = mk(b => { b.add('metal', latheGeo('bagx', [[0, 0], [0.26, 0], [0.36, 0.08], [0.38, 0.24], [0.28, 0.42], [0.12, 0.52], [0.2, 0.66], [0, 0.6]], 20), '#ffc227', 0, 0, 0); b.tor('fabric', 0.13, 0.035, '#a32036', 0, 0.52, 0, { rx: Math.PI / 2 }); b.cyl('gloss', 0.13, 0.13, 0.03, '#fff0b8', 0, 0.22, 0.34, { rx: Math.PI / 2 - 0.15 }); });
    this.marker = mk(b => { b.cone('glow', 0.24, 0.36, '#ffb41f', 0, -0.36, 0, { rx: Math.PI, seg: 4 }); b.box('glow', 0.17, 0.26, 0.17, 0.03, '#ffb41f', 0, 0, 0); });
    const s = new THREE.Shape(); s.moveTo(0, 0.24); s.lineTo(0.26, -0.04); s.lineTo(0.26, -0.2); s.lineTo(0, 0.07); s.lineTo(-0.26, -0.2); s.lineTo(-0.26, -0.04); s.closePath();
    this.chev = new THREE.InstancedMesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.62, 0.04), transparent: true, opacity: 0.92, depthWrite: false }), 9); this.chev.frustumCulled = false; this.chev.renderOrder = 2; this.scene.add(this.chev);
    this.catM = buildCat(); this.scene.add(this.catM);
  }
  clouds() {
    const g = this.cloudG = new THREE.Group(), geo = blobGeo(3, 0.12), mat = this.cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), R = seeded(14), im = new THREE.InstancedMesh(geo, mat, 60); let n = 0;
    for (let c = 0; c < 12; c++) { const x = -150 + c * 27 + R() * 10, z = -170 - R() * 50, y = 34 + R() * 42, s = 5 + R() * 5; for (let k = 0; k < 5; k++) { _m4.compose(_v3.set(x + (k - 2) * s * 0.85, y + (k % 2) * s * 0.25, z), _q.identity(), _s3.set(s * (1.1 - Math.abs(k - 2) * 0.24), s * (0.66 - Math.abs(k - 2) * 0.16), s * 0.6)); im.setMatrixAt(n++, _m4); } }
    im.frustumCulled = false; g.add(im); this.scene.add(g);
  }
  dropChunk(key) { const c = this.chunks.get(key); if (c) { this.scene.remove(c.g); disposeTree(c.g); this.chunks.delete(key); } }
  itemsIn(r) {
    const up = curState().unlockedPads, inR = (x, z) => x >= r.x0 - 0.05 && x < r.x1 + 0.05 && z >= r.z0 - 0.05 && z < r.z1 + 0.05, out = r.id === 'hall' ? [...DEFAULT_ITEMS] : [];
    for (const p of PAD_DEFS) if (up[p.id] && (p.id === 'driveThruLane' ? r.id === 'hall' : inR(p.x, p.z) && !REGIONS.some(q => q.pad === p.id) && openRegions.find(q => p.x >= q.x0 - 0.05 && p.x < q.x1 + 0.05 && p.z >= q.z0 - 0.05 && p.z < q.z1 + 0.05) === r)) out.push(p.id);
    return out;
  }
  placeItem(id, th, b, D) { const m = itemModel(id, th); if (!m) return; b.at(m.x, 0, m.z, 0, m.fn); if (m.sh) D.add(m.x, m.z, m.sh[0], m.sh[1], 0.62); }
  rebuildShop(full) {
    const th = curShop(), look = [saveData.currentShop, saveData.activeTheme, th.holidayId || ''].join('|'); if (look !== this.look) full = true;
    if (full) {
      for (const k of [...this.chunks.keys()]) this.dropChunk(k); for (const p of this.pops.values()) { this.scene.remove(p.g); disposeTree(p.g); } this.pops.clear(); for (const id of [...this.chars.keys()]) this.dropChar(id); for (const c of this.cars.values()) this.scene.remove(c); this.cars.clear();
      for (const k of ['primary', 'secondary', 'specialty']) this.items[k].geometry = itemGeo(saveData.currentShop, k).geo;
      if (this.town && this.townKey !== th.roadColor) { this.scene.remove(this.town); disposeTree(this.town); this.town = null; } if (!this.town) { this.town = buildTown(this.scene, th); this.townKey = th.roadColor; }
      this.look = look;
    }
    const tall = wallSegs.filter(s => s.side === 'n' && s.region.indoor && s.b - s.a > 8), sign = tall.sort((a, b) => Math.abs((a.a + a.b) / 2) * 0.6 - (a.b - a.a) - (Math.abs((b.a + b.b) / 2) * 0.6 - (b.b - b.a)))[0];
    for (const r of openRegions) {
      const ids = this.itemsIn(r), wallSig = JSON.stringify(wallSegs.filter(s => s.region === r).map(s => [s.side, s.a, s.b, s === sign])); let c = this.chunks.get(r.id); const isNew = !c;
      if (!c || c.wallSig !== wallSig) {
        this.dropChunk(r.id); for (const id of ids) this.dropPop(id);
        const o = buildRegion(r, th, sign, this); ids.forEach(id => this.placeItem(id, th, o.b, o.D)); if (r.id === 'hall' && th.holidayId) { o.b.at(HOLIDAY_SPOT.x, 0, HOLIDAY_SPOT.z, 0, q => holidayProp(q, th.holidayId, th.holidayLights)); o.D.add(HOLIDAY_SPOT.x, HOLIDAY_SPOT.z, 2.4, 2.2, 0.5); }
        o.b.build(o.g, { still: true, cell: 4 }); o.D.build(o.g, MAT.shade);
        const P = new Decals(); for (let x = r.x0 + 3; x < r.x1; x += 5.6) for (let z = r.z0 + 2.6; z < r.z1; z += 5.2) P.add(x, z, 9.5, 8.5, r.indoor ? 0.5 : 0.36, '#ff9d4a', 0.016); P.build(o.g, MAT.pool);
        c = { g: o.g, wallSig, has: new Set(ids), r, rise: isNew && !full ? 0 : 1 }; this.scene.add(o.g); this.chunks.set(r.id, c);
      } else for (const id of ids) if (!c.has.has(id)) { c.has.add(id); this.addPop(id, th); }
    }
    for (const k of [...this.chunks.keys()]) if (k !== 'lots' && !openRegions.some(r => r.id === k)) this.dropChunk(k);
    const lotSig = REGIONS.filter(r => !r.on(curState())).map(r => r.id + (lotTeaser(r) ? 1 : 0)).join() + frontEdge(), L = this.chunks.get('lots'); if (!L || L.sig !== lotSig) { this.dropChunk('lots'); const g = buildLots(th); this.scene.add(g); this.chunks.set('lots', { g, sig: lotSig, rise: 1 }); }
  }
  dropPop(id) { const p = this.pops.get(id); if (p) { this.scene.remove(p.g); disposeTree(p.g); this.pops.delete(id); } }
  addPop(id, th) {
    const m = itemModel(id, th); if (!m) return; const b = new Batch(), g = new THREE.Group(), D = new Decals(); m.fn(b); b.build(g, { still: true }); if (m.sh) D.add(0, 0, m.sh[0], m.sh[1], 0.62); D.build(g, MAT.shade);
    g.position.set(m.x, 0, m.z); g.scale.setScalar(0.01); this.scene.add(g); this.pops.set(id, { g, t: -0.05 });
  }

  // ---- camera ----
  focus(x, z, secs) { this.focusX = x; this.focusZ = z; this.focusT = secs; }
  zoomBy(d) { this.zoom = clamp(this.zoom * (1 - d), 0.62, 1.55); }
  updateCamera(dt, t) {
    const p = world.player, aspect = this.w / this.h; this.titleK = damp(this.titleK, started ? 0 : 1, started ? 2.6 : 8, dt); if (this.titleK < 0.001) this.titleK = 0;
    camSmoothVx = damp(camSmoothVx, p.vx || 0, 4, dt); camSmoothVz = damp(camSmoothVz, p.vz || 0, 4, dt); this.focusT = Math.max(0, this.focusT - dt);
    const f = this.focusT > 0, tx = f ? this.focusX : p.x + camSmoothVx * 0.3, tz = f ? this.focusZ : p.z + camSmoothVz * 0.24 + 0.2; camTargetX = damp(camTargetX, tx, f ? 3.2 : 5.5, dt); camTargetZ = damp(camTargetZ, tz, f ? 3.2 : 5.5, dt);
    this.z = damp(this.z || 1, this.zoom * (f ? 0.82 : 1), 6, dt); const V = Math.max(14.2, 10.2 / aspect) / this.z, k = this.titleK * this.titleK * (3 - 2 * this.titleK), hf = Math.tan(this.cam.fov * Math.PI / 360);
    const Vt = Math.max(16, 17 / aspect), dist = lerp(V, Vt, k) / 2 / hf, pitch = lerp(0.9, 0.44, k), yaw = lerp(0, Math.sin(t * 0.09) * 0.34 - 0.2, k), wide = aspect > 1.15 ? -3.2 : 0;
    const X = lerp(camTargetX, 0.6 + wide, k), Y = lerp(0.5, aspect > 1.15 ? 1.6 : 0.2, k), Z = lerp(camTargetZ, 1.5, k); let sx = 0, sy = 0; camShake = Math.max(0, camShake - dt); if (camShake > 0 && saveData.settings.shake) { sx = Math.sin(t * 61) * camShake * 0.22; sy = Math.cos(t * 53) * camShake * 0.18; }
    const ph = Photo.k = damp(Photo.k, Photo.on ? 1 : 0, 7, dt) < 0.002 ? 0 : damp(Photo.k, Photo.on ? 1 : 0, 7, dt);
    if (ph > 0) { this.photoCam(ph, X, Y, Z, dist, pitch, yaw, hf); return; }
    this.cam.position.set(X + Math.sin(yaw) * Math.cos(pitch) * dist + sx, Y + Math.sin(pitch) * dist + sy, Z + Math.cos(yaw) * Math.cos(pitch) * dist); this.cam.lookAt(X + sx, Y + sy, Z); this.cam.updateMatrixWorld(); this.V = lerp(V, Vt, k); this.cx = X; this.cz = Z; this.viewR = this.V * Math.max(1, aspect) * 0.62 + 5 + k * 14;
    this.scene.fog.near = dist + 26 + k * 16; this.scene.fog.far = dist + 120 + k * 70; this.sky.position.copy(this.cam.position); this.cloudG.position.x = Math.sin(t * 0.004) * 60;
    _v3.set(p.x, 0.75, p.z).project(this.cam); seeThrough.value.set((_v3.x * 0.5 + 0.5) * this.w * this.pr, (_v3.y * 0.5 + 0.5) * this.ph, started ? this.ph / this.V * 1.75 : 0, _v3.z * 0.5 + 0.5 - 0.0008);
  }
  photoCam(k, X0, Y0, Z0, d0, p0, y0, hf) {
    const p = world.player, X = lerp(X0, p.x, k), Y = lerp(Y0, 0.95, k), Z = lerp(Z0, p.z, k), dist = lerp(d0, Photo.v / 2 / hf, k), pitch = lerp(p0, Photo.pitch, k), yaw = lerp(y0, Photo.yaw, k);
    this.cam.position.set(X + Math.sin(yaw) * Math.cos(pitch) * dist, Y + Math.sin(pitch) * dist, Z + Math.cos(yaw) * Math.cos(pitch) * dist); this.cam.lookAt(X, Y, Z); this.cam.updateMatrixWorld(); this.V = Math.max(13, dist * 2 * hf); this.cx = X; this.cz = Z; this.viewR = 60;
    this.scene.fog.near = dist + 26; this.scene.fog.far = dist + 130; this.sky.position.copy(this.cam.position); seeThrough.value.set(-999, -999, 0, 0);
  }
  project(x, y, z) { _v3.set(x, y, z).applyMatrix4(this.cam.matrixWorldInverse); const d = -_v3.z; _v3.applyMatrix4(this.cam.projectionMatrix); return { x: (_v3.x * 0.5 + 0.5) * this.w, y: (0.5 - _v3.y * 0.5) * this.h, zoom: this.h / (2 * Math.tan(this.cam.fov * Math.PI / 360) * Math.max(0.1, d)), behind: d < 1 }; }
  near(x, z, m = 0) { return Math.abs(x - this.cx) < this.viewR + m && Math.abs(z - this.cz) < this.viewR + 4 + m; }

  // Is something this size on screen, counting the shadow it throws?
  seen(x, z, r = 2.6) { return this.near(x, z) && View.eye.intersectsSphere(_ball.set(_v3.set(x, 0.9, z), r)); }

  updateLight(dt, t) {
    sampleDay(dayTime); applyWeather(this); const n = this.night = Math.max(Light.night, Weather.k * 0.4), dir = this.sunDir || (this.sunDir = new THREE.Vector3()); dir.set(Math.sin(Light.az) * 0.75, Light.el + 0.25, 0.62).normalize();
    this.sun.color.copy(Light.sun); this.sun.intensity = Light.si; this.hemi.color.copy(Light.hs); this.hemi.groundColor.copy(Light.hg); this.hemi.intensity = Light.hi;
    const R = this.V * (this.w > this.h ? 1.02 : 0.92) + this.titleK * 7, sc = this.sun.shadow.camera, texel = 2 * R / this.sun.shadow.mapSize.x, tx = Math.round(this.cx / texel) * texel, tz = Math.round((this.cz - this.V * 0.08) / texel) * texel;
    this.sun.target.position.set(tx, 0, tz); this.sun.position.set(tx + dir.x * 50, dir.y * 50, tz + dir.z * 50); if (Math.abs(sc.right - R) > 0.02) { sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 8; sc.far = 95; sc.updateProjectionMatrix(); }
    this.warm.intensity = Math.max(Light.night, Weather.k * 0.12) * 26; this.warm.position.set(world.player.x, 3.4, world.player.z + 0.6);
    const u = this.sky.material.uniforms; u.top.value.copy(Light.top); u.hor.value.copy(Light.hor); u.night.value = Light.night; u.sunDir.value.copy(dir); u.sunCol.value.copy(Light.sun); this.scene.fog.color.copy(Light.hor); this.cloudMat.color.copy(Light.hor).lerp(_col.set('#ffffff'), 0.55 * (1 - n)).multiplyScalar(1.02);
    if (this.envI !== Light.env) { this.envI = Light.env; for (const k in MAT) if (MAT[k].isMeshStandardMaterial) MAT[k].envMapIntensity = Light.env; for (const m of _floorMats.values()) m.envMapIntensity = Light.env * 0.8; }
    FX_UNI.uWin.value = n * 2.4; const lit = FX_UNI.uLit.value; lit[1].setScalar(1.0 + n * 2.6); lit[2].copy(Light.hor).lerp(Light.top, 0.35).multiplyScalar(1.25); MAT.pool.opacity = n * 0.62; const flick = 0.96 + 0.04 * Math.sin(t * 9) * Math.sin(t * 23); for (const m of this.stickers.values()) if (m.userData.neon) m.color.setScalar((1.05 + n * 1.5) * flick);
    const o = this.post.out.uniforms; o.exposure.value = 0.94 + n * 0.12; o.tint.value.copy(Light.tint); o.bloom.value = 0.055 + n * 0.075; o.tilt.value = TIERS[this.tier].tilt * (0.6 + this.titleK * 0.6); o.vig.value = 0.3 + n * 0.16; o.sat.value = 1.1 + (rushActive ? 0.08 : 0); o.time.value = t % 10; if (rushActive) o.tint.value.lerp(_col.set('#fff0d0'), 0.4 + 0.2 * Math.sin(t * 6));
  }

  // ---- things you carry ----
  put(kind, x, y, z, ry = 0, s = 1.3, rx = 0, rz = 0) { const m = this.items[kind] || this.items.primary; if (m.count >= m.instanceMatrix.count) return; _e.set(rx, ry, rz, 'YXZ'); _m4.compose(_v3.set(x, y, z), _q.setFromEuler(_e), _s3.setScalar(s)); m.setMatrixAt(m.count++, _m4); }
  blob(x, z, w, d = w, y = 0.02, ry = 0) { const m = this.blobs; if (m.count >= 220) return; _e.set(0, ry, 0); _m4.compose(_v3.set(x, y, z), _q.setFromEuler(_e), _s3.set(w, 1, d)); m.setMatrixAt(m.count++, _m4); }
  carry(list, e, y0, lx = 0, lz = 0, S = 1.35) {
    const n = list.length; if (!n) return; const cols = n > 16 ? 3 : n > 7 ? 2 : 1, c = Math.cos(e.angle), s = Math.sin(e.angle), h = [y0, y0, y0];
    for (let i = 0; i < n; i++) { const k = i % cols, off = (k - (cols - 1) / 2) * 0.36, g = itemGeo(saveData.currentShop, list[i]), u = h[k] - y0, sw = u * u * 0.4 + u * 0.18, w = Math.sin((e.walkPhase || 0) + u) * 0.018 * u * (e.walkAmp || 0); this.put(list[i], e.x + s * 0.52 + c * (off + w) + lx * sw, h[k], e.z + c * 0.52 - s * (off + w) + lz * sw, e.angle + i * 0.13, S * (i === n - 1 ? 1 + (e.bounce || 0) * 0.22 : 1)); h[k] += g.h * S; }
  }
  drawItems(t) {
    for (const k in this.items) this.items[k].count = 0;
    const p = world.player; if (started) this.carry(p.stack, p, 0.7, p.leanX * 1.6, p.leanZ * 1.6);
    for (const s of world.stations) if (s.active && s.ready > 0 && this.seen(s.x, s.z)) { const cols = s.maxReady > 6 ? 5 : 3, gx = s.w * 0.6 / cols; for (let i = 0; i < s.ready; i++) { const last = i === s.ready - 1; this.put(s.itemType, s.x + (i % cols - (cols - 1) / 2) * gx, 1.035, s.z + s.d * 0.27 + (Math.floor(i / cols) - 0.5) * 0.27, 0.2, 1.12 * (last ? 1 + (s.pulse || 0) * 0.35 : 1)); } }
    for (const r of world.registers) if (r.active && this.seen(r.x, r.z)) r.stock.forEach((it, i) => { const l = Math.floor(i / 8), j = i % 8; this.put(it, r.x - r.w * 0.5 + 0.5 + (j % 4) * 0.3, 1.04 + l * 0.27, r.z - 0.17 + Math.floor(j / 4) * 0.34, 0.15, 1.12); });
    const d = world.dtCounter; if (curState().unlockedPads.driveThruLane && this.seen(d.x, d.z)) d.stock.forEach((it, i) => { const l = Math.floor(i / 8), j = i % 8; this.put(it, d.x - 0.2 + Math.floor(j / 4) * 0.36, 1.04 + l * 0.27, d.z - 0.3 + (j % 4) * 0.38, 0, 1.12); });
    for (const w of world.workers) if (this.seen(w.x, w.z)) this.carry(w.stack, w, 0.66, 0, 0, 1.2);
    for (const c of world.customers) { if (!this.seen(c.x, c.z)) continue; if (c.state === 'sitting') { const s = Math.sin(c.angle), q = c.eatTimer / c.eatMax; this.put(c.item, c.x + s * 0.62, 0.885, c.z + 0.06, 0, 1.15 * (0.55 + 0.45 * q)); } else if (c.carry && c.mood !== 'happy' && c.state === 'toSeat') this.carry([c.item], c, 0.62, 0, 0, 1.2); else if (c.servedQty > 0 && c.state === 'queue') this.carry(Array(c.servedQty).fill(c.item), c, 0.62, 0, 0, 1.1); }
    for (const q of world.cashPiles) if (this.seen(q.x, q.z)) { const n = clamp(Math.ceil(Math.log2(q.amount + 1) * 1.7), 1, 24), b = 1 + (q.pulse || 0) * 0.16; for (let i = 0; i < n; i++) { const l = Math.floor(i / 6), j = i % 6; this.put('bill', q.x + (j % 2 - 0.5) * 0.42 * b, 0.03 + l * 0.092 * b, q.z + (Math.floor(j / 2) - 1) * 0.23 * b, ((i * 37 % 10) - 5) * 0.016, 1.06); } this.blob(q.x, q.z, 1.35, 1.15); }
    for (const tb of world.tables) if (tb.active && tb.dirty && this.seen(tb.x, tb.z)) { this.put('trash', tb.x - 0.25, 0.885, tb.z + 0.15, 1, 1.2); this.put('trash', tb.x + 0.32, 0.885, tb.z - 0.05, 2.6, 1.05); }
    for (const a of world.flyingArcs) { const u = a.t, k = Math.sin(u * Math.PI); this.put(a.kind === 'bill' ? 'bill' : a.itemType, lerp(a.sx, a.tx, u), lerp(a.sy, a.ty, u) + k * a.height, lerp(a.sz, a.tz, u), u * 5, 1.15, a.kind === 'bill' ? u * 6 : k * 0.5); }
    for (const k in this.items) { const m = this.items[k]; m.visible = m.count > 0; sendUsed(m.instanceMatrix, m.count * 16); }
  }

  // ---- people ----
  char(id, look, scale = 1) {
    let c = this.chars.get(id); if (!c || c.key !== look.key) { if (c) this.dropChar(id); c = { g: buildChar(look), key: look.key, pop: 0 }; this.scene.add(c.g.userData.mesh); this.chars.set(id, c); } c.seen = this.frame; c.pop = Math.min(1, c.pop + this.dt * 3.2); c.g.scale.setScalar(scale * (c.pop < 1 ? Math.max(0.01, easeOutBack(c.pop)) : 1)); return c.g;
  }
  dropChar(id) { const c = this.chars.get(id), u = c.g.userData; this.scene.remove(u.mesh); Bones.free.push(u.row); this.chars.delete(id); }
  pose(g, e, o, t) {
    const u = g.userData, A = e.walkAmp || 0, ph = e.walkPhase || 0, s = Math.sin(ph), breathe = Math.sin(t * 2.3 + u.seed); let y = o.y || 0; if (o.hop) y += Math.sin(Math.min(1, o.hop) * Math.PI) * 0.42;
    g.position.set(e.x, y, e.z); g.rotation.y = e.angle || 0; const sq = (o.squash || 0) * 0.12; u.body.scale.set(1 + sq, 1 - sq + breathe * 0.006, 1 + sq); u.body.position.y = Math.abs(Math.cos(ph)) * 0.06 * A; u.body.rotation.set(0.1 * A + (o.lean || 0), s * 0.07 * A, s * 0.05 * A);
    const L = u.legL, R = u.legR; if (o.sit) { L.rotation.x = R.rotation.x = -1.42; L.position.z = R.position.z = 0.12; } else { L.rotation.x = s * 0.95 * A; R.rotation.x = -s * 0.95 * A; L.position.z = R.position.z = 0; L.position.y = 0.235 + Math.max(0, -s) * 0.07 * A; R.position.y = 0.235 + Math.max(0, s) * 0.07 * A; }
    const a = u.armL, b = u.armR; if (o.carry) { a.rotation.x = b.rotation.x = -1.22 + breathe * 0.03; a.rotation.z = 0.12; b.rotation.z = -0.12; } else if (o.sit) { const bite = Math.max(0, Math.sin(t * 2.1 + u.seed)); a.rotation.x = -0.95; b.rotation.x = -1.0 - bite * 0.9; a.rotation.z = -0.1; b.rotation.z = 0.05 - bite * 0.3; } else if (o.brolly) { a.rotation.x = -s * 0.85 * A; a.rotation.z = -0.24; b.rotation.x = -1.15; b.rotation.z = 0.05; } else if (o.wave) { b.rotation.x = -0.2; b.rotation.z = 2.5 + Math.sin(t * 13) * 0.35; a.rotation.x = 0; a.rotation.z = -0.24; } else if (o.angry) { a.rotation.x = b.rotation.x = -0.35; a.rotation.z = -0.9; b.rotation.z = 0.9; } else { a.rotation.x = -s * 0.85 * A; b.rotation.x = s * 0.85 * A; a.rotation.z = -0.24 - 0.02 * breathe; b.rotation.z = 0.24 + 0.02 * breathe; }
    u.head.rotation.set((o.sit ? 0.12 : -0.04) + Math.sin(t * 0.9 + u.seed) * 0.04, A > 0.3 ? 0 : Math.sin(t * 0.55 + u.seed * 3) * 0.34, o.angry ? Math.sin(t * 22) * 0.04 : s * 0.035 * A); u.blink -= this.dt; if (u.blink < 0) u.blink = rand(2, 5.5); u.eyes.scale.y = u.blink < 0.1 ? 0.12 : 1; Bones.write(u.row, g);
    this.blob(e.x, e.z, 0.95, 0.85, 0.022);
  }
  // People out in the rain put up an umbrella, unless their hands are full.
  shelter(e, seq, angle = e.angle) {
    const k = Weather.k; if (k < 0.25 || (e.state && e.state !== 'queue' && e.state !== 'leaving') || e.servedQty > 0 && e.state === 'queue' || isIndoors(e.x, e.z)) { e.wet = Math.max(0, (e.wet || 0) - this.dt * 4); if (!e.wet) return false; } else e.wet = Math.min(1, (e.wet || 0) + this.dt * 3.5);
    this.rain.brolly({ x: e.x, z: e.z, angle }, seq || 0, easeOutBack(e.wet)); return true;
  }
  drawPeople(t) {
    this.blobs.count = 0; this.rain.brollies.count = 0; const th = curShop(), p = world.player, hat = saveData.wardrobe.hat;
    const L = this.heroLook && this.heroLook.key === `hero${hat}${th.apronColor}` ? this.heroLook : (this.heroLook = { key: `hero${hat}${th.apronColor}`, skin: '#f7cda8', hair: 0, hairCol: '#5a321c', top: '#fffaf0', apron: th.apronColor, bottom: '#33415c', shoe: '#8a4a2a', cape: '#a8233b', hat, hatCol: th.apronColor });
    this.pose(this.char('hero', L, 1.08), Photo.on ? { x: p.x, z: p.z, angle: Photo.yaw } : p, { wave: Photo.on && !p.stack.length, carry: p.stack.length > 0 || p.paying > 0, squash: Math.max(0, p.bounce || 0), lean: 0 }, t); if (p.paying > 0) p.paying -= this.dt;
    for (const w of world.workers) { if (!this.seen(w.x, w.z)) continue; const R = ROLE_LOOK[w.role], sd = seeded(w.idx * 7 + w.role.length * 13 + 5), pk = a => a[Math.floor(sd() * a.length)]; if (!w._look) w._look = Object.assign({ key: w.id, skin: pk(SKINS), hair: Math.floor(sd() * 8), hairCol: pk(HAIRS), bottom: '#3a4150', glasses: sd() < 0.25 }, R); this.pose(this.char(w.id, w._look), w, { carry: w.stack.length > 0, wave: w.wave > 0, hop: w.hop }, t); }
    for (const c of world.customers) { if (!this.seen(c.x, c.z)) continue; const look = c._look || (c._look = customerLook(c)), sit = c.state === 'sitting'; this.pose(this.char(c.id, look), c, { y: sit ? 0.29 : 0, sit, carry: (c.state === 'toSeat' && c.carry) || (c.state === 'queue' && c.servedQty > 0), hop: c.hop, wave: c.state === 'queue' && c.patience < 0.35 && c.patience > 0.05, angry: c.mood === 'angry', brolly: this.shelter(c, c.seq) }, t); }
    if (this.near(0, SIDEWALK_Z, 2)) for (const w of sidewalkWalkers) if (this.seen(w.x, w.z)) { const look = w._look || (w._look = customerLook(w)); this.pose(this.char('w' + w.seq, look), { x: w.x, z: w.z, angle: w.dir > 0 ? Math.PI / 2 : -Math.PI / 2, walkPhase: w.phase, walkAmp: 1 }, { brolly: this.shelter(w, w.seq, w.dir > 0 ? Math.PI / 2 : -Math.PI / 2) }, t); }
    if (royalCritic && this.seen(royalCritic.x, royalCritic.z)) { this.criticLook = this.criticLook || { key: 'critic', skin: '#f5c9a3', hair: 8, hairCol: '#3a2a24', style: 'suit', top: '#3b2450', bottom: '#22242e', hat: 'beret', hatCol: '#8f2a44', beard: true, glasses: true }; this.pose(this.char('critic', this.criticLook, 1.05), { x: royalCritic.x, z: royalCritic.z, angle: Math.atan2(p.x - royalCritic.x, p.z - royalCritic.z) }, { wave: Math.sin(t * 0.9) > 0.5 }, t); }
    for (const [id, c] of this.chars) if (c.seen !== this.frame) this.dropChar(id); Bones.tex.needsUpdate = true;
    const k = world.cat, g = this.catM, u = g.userData, asleep = k.state === 'sleep'; g.visible = this.seen(k.x, k.z); if (g.visible) { g.position.set(k.x, Math.abs(Math.sin(k.walkPhase || 0)) * 0.03 * (k.walkAmp || 0), k.z); g.rotation.y = k.angle; g.rotation.x = k.state === 'sit' ? -0.2 : 0; g.scale.set(1.2, asleep ? 0.86 : 1.2, 1.2); u.head.rotation.set(asleep ? 0.5 : k.state === 'sit' ? 0.2 : 0, asleep ? 0.5 : Math.sin(t * 0.7) * 0.4, k.happy > 0 ? Math.sin(t * 7) * 0.16 : 0); u.tail.rotation.set(asleep ? 1.2 : -0.25, 0, Math.sin(t * (k.happy > 0 ? 7 : 2)) * 0.4); this.blob(k.x, k.z, 0.72, 0.9, 0.021, k.angle); if (asleep && Math.random() < this.dt * 0.5) this.fx('puff', k.x + 0.2, 0.7, k.z, { count: 1, spread: 0.05 }); }
  }
  drawCars() {
    for (const v of world.vehicles) { let g = this.cars.get(v.id); if (!g) { g = buildCar(v.color, v.seq % 3); this.scene.add(g); this.cars.set(v.id, g); } const u = g.userData; g.visible = this.seen(v.x, v.z, 4); g.position.set(v.x, -0.03, v.z); g.rotation.y = v.angle; u.chassis.rotation.x = v.pitch; u.chassis.position.y = v.speed < 0.1 ? Math.sin(performance.now() * 0.03) * 0.006 : 0; u.axles.forEach(a => { a.rotation.x = v.wheelSpin; }); if (g.visible) this.blob(v.x, v.z, 2.7, 4.1, 0.0, v.angle); }
    for (const [id, g] of this.cars) if (!world.vehicles.some(v => v.id === id)) { this.scene.remove(g); this.cars.delete(id); }
  }
  drawPads(t) {
    const st = curState(); let n = 0; if (started) for (const p of PAD_DEFS) if (n < 40 && padAvailable(p, st) && this.near(p.x, p.z)) { const cost = padPrice(p), pr = st.padProgress[p.id] || 0, on = world.player.activePadId === p.id; this.padPos.array.set([p.x, p.z, p.w + (on ? 0.12 : 0), p.d + (on ? 0.12 : 0)], n * 4); this.padDat.array.set([pr / cost, st.cash >= cost - pr ? 1 : 0, on ? 1 : 0], n * 3); n++; }
    this.padPos.needsUpdate = this.padDat.needsUpdate = true; this.padMesh.geometry.instanceCount = n; this.padMesh.visible = n > 0; this.padMesh.material.uniforms.time.value = t;
    const tg = started && saveData.showGuideArrow ? getTaskGuideTarget() : null, p = world.player; this.guide = tg; this.chev.count = 0; this.marker.visible = false;
    if (tg) { const dx = tg.x - p.x, dz = tg.z - p.z, d = Math.hypot(dx, dz), a = Math.atan2(-dx, -dz); if (d > 1.1) { this.marker.visible = true; this.marker.position.set(tg.x, 2.35 + Math.sin(t * 5) * 0.14 + (tg.kind === 'pickup' ? 0.4 : 0), tg.z); this.marker.rotation.y = t * 2; }
      if (d > 2.2) { const m = Math.min(9, Math.floor((d - 1.4) / 0.62)), off = (t * 1.5) % 1; for (let i = 0; i < m; i++) { const u = 1.0 + (i + off) * 0.62; if (u > d - 0.7) continue; _e.set(0, a, 0); const s = 0.95 * smooth(0.8, 1.5, u) * smooth(6.8, 5.2, u); _m4.compose(_v3.set(p.x + dx / d * u, 0.035, p.z + dz / d * u), _q.setFromEuler(_e), _s3.set(s, 1, s)); this.chev.setMatrixAt(this.chev.count++, _m4); } this.chev.instanceMatrix.needsUpdate = true; } }
    this.bag.visible = !!goldenSatchel; if (goldenSatchel) { this.bag.position.set(goldenSatchel.x, 0.3 + Math.sin(goldenSatchel.bob) * 0.14, goldenSatchel.z); this.bag.rotation.y = t * 1.8; this.bag.scale.setScalar(goldenSatchel.life < 5 && Math.sin(t * 14) > 0.3 ? 0.9 : 1.15); this.blob(goldenSatchel.x, goldenSatchel.z, 1.1); }
  }

  fx(kind, x, y, z, o) { if (FX[kind] && this.near(x, z, 4)) FX[kind](this.fxs, x, y, z, o); }
  ambientFx(dt, t) {
    for (const s of world.stations) { if (!s.active || !this.near(s.x, s.z)) continue; const k = STEAMY[machineFor(s)]; if (k && Math.random() < dt * k * (s.busy ? 3.2 : 0.9)) FX.steam(this.fxs, s.x + rand(-0.5, 0.5), 1.95, s.z - 0.25, { a: 0.2 }); if (s.busy && Math.random() < dt * 0.5 && this.near(s.x, s.z, -9)) AudioFX.steam(); }
    const up = curState().unlockedPads, spray = (id, R, h) => { const p = PAD_DEFS.find(q => q.id === id); if (!up[id] || !this.near(p.x, p.z)) return; for (let i = 0; i < 2; i++) if (Math.random() < dt * 55) { const a = rand(TAU), s = rand(0.5, 1) * R; this.fxs.emit({ x: p.x, y: h, z: p.z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rand(2.2, 3), g: 7, drag: 0, size: rand(0.07, 0.13), color: '#d4f4ff', type: 1, a: 0.75, life: 0.9 }); } }; spray('fountain', 0.75, 1.3); spray('sunroomFountain', 1.05, 1.65);
    if (up.gardenWing && this.night < 0.6 && Math.random() < dt * 2.2) this.fx('leaf', rand(-22, -12), 3.6, rand(9.5, 18)); if (this.night > 0.7 && Math.random() < dt * 5) { const x = this.cx + rand(-14, 14), z = this.cz + rand(-10, 9); if (!openRegions.some(r => r.indoor && x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1)) FX.firefly(this.fxs, x, rand(0.5, 1.8), z); }
    if (rushActive && Math.random() < dt * 9) FX.sparkle(this.fxs, this.cx + rand(-9, 9), rand(0.4, 3), this.cz + rand(-6, 6), { count: 1, color: '#ffc14d' });
    if (curShop().holidayId === 'newyear' && this.night > 0.5 && Math.random() < dt * 0.8) FX.firework(this.fxs, this.cx + rand(-12, 12), 7, this.cz - rand(6, 12));
    if (this.party > 0) { this.party -= dt; if (Math.random() < dt * 3.4) { FX.firework(this.fxs, this.cx + rand(-9, 9), rand(3.5, 6), this.cz - rand(1, 7)); AudioFX.gate('fw', 260) && AudioFX.hiss(0.5, 900, 0.6, 0.07, 0, 'bandpass', 240); } }
  }

  render(dt, t) {
    if (this.lost) return;
    View.frame = ++this.frame; this.dt = dt; this.updateCamera(dt, t); View.all = this.titleK > 0 || Photo.k > 0; View.eye.setFromProjectionMatrix(_m4.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse)); this.sky.visible = this.cloudG.visible = View.all; // from above, the sky is never in view
    this.updateLight(dt, t); this.drawPeople(t); this.drawItems(t); this.drawCars(); this.drawPads(t);
    sendUsed(this.blobs.instanceMatrix, this.blobs.count * 16); this.ambientFx(dt, t); this.rain.update(this, t); this.fxs.update(dt); this.fxs.mat.uniforms.scale.value = this.ph / (2 * Math.tan(this.cam.fov * Math.PI / 360));
    for (const [id, p] of this.pops) if (p.t < 1) { p.t = Math.min(1, p.t + dt * 1.9); const k = p.t <= 0 ? 0.01 : easeOutBack(p.t); p.g.scale.set(k * (1 + Math.sin(p.t * Math.PI) * 0.06), k, k); p.g.position.y = Math.sin(clamp(p.t, 0, 1) * Math.PI) * 0.28; }
    for (const c of this.chunks.values()) if (c.rise < 1) { c.rise = Math.min(1, c.rise + dt * 1.15); const k = 1 - Math.pow(1 - c.rise, 4); c.g.position.y = (k - 1) * 3.2; if (Math.random() < 0.6 && c.r) FX.puff(this.fxs, rand(c.r.x0, c.r.x1), 0.2, rand(c.r.z0, c.r.z1), { count: 2, color: '#e8d6b8', spread: 0.8 }); }
    for (const c of this.chunks.values()) if (c.r) c.g.visible = c.r.x1 > this.cx - this.viewR - 3 && c.r.x0 < this.cx + this.viewR + 3 && c.r.z1 > this.cz - this.viewR - 6 && c.r.z0 < this.cz + this.viewR + 3;
    MAT.pool.visible = MAT.pool.opacity > 0; this.gl.shadowMap.autoUpdate = !(this.lite && this.frame & 1); // the slowest devices redraw shadows every other frame
    this.post.render(this.scene, this.cam);
  }

  // Gets guests' models ready in quiet moments, so nobody causes a hiccup by walking in.
  warmPeople() {
    const todo = REGULARS.map(r => r.look); for (let i = 1; i <= 48; i++) todo.push(customerLook({ seq: i })); for (let i = 0; i < 8; i++) todo.push(customerLook({ seq: i, isVip: true }));
    const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 3000 }) : f => setTimeout(f, 250), next = d => { do { const L = todo.pop(); if (!L) return; charPack(L); } while (d && d.timeRemaining && d.timeRemaining() > 9); idle(next); }; idle(next);
  }

  // ---- little rendered pictures for the interface ----
  snap(key, w, h, build, view = [0.55, 0.62, 1], fit = 1.06) {
    this.thumbs = this.thumbs || new Map(); if (this.thumbs.has(key)) return this.thumbs.get(key);
    if (!this.studio) { const s = this.studio = new THREE.Scene(); s.environment = this.scene.environment; s.add(new THREE.HemisphereLight(0xffffff, 0xd9b48a, 1.5)); const d = new THREE.DirectionalLight(0xfff2dd, 2.6); d.position.set(-3, 6, 5); s.add(d); this.studioCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60); }
    const g = new THREE.Group(); build(g); this.studio.add(g); g.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(g), c = box.getCenter(new THREE.Vector3()), cam = this.studioCam; cam.position.copy(c).add(_s3.set(...view).normalize().multiplyScalar(20)); cam.lookAt(c); cam.updateMatrixWorld();
    let mx = 0, my = 0; for (let i = 0; i < 8; i++) { _v3.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(cam.matrixWorldInverse); mx = Math.max(mx, Math.abs(_v3.x)); my = Math.max(my, Math.abs(_v3.y)); } const half = Math.max(my, mx * h / w) * fit; cam.top = half; cam.bottom = -half; cam.right = half * w / h; cam.left = -cam.right; cam.updateProjectionMatrix();
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }), gl = this.gl, sh = gl.shadowMap.enabled, env = this.envI; gl.shadowMap.enabled = false; for (const k in MAT) if (MAT[k].isMeshStandardMaterial) MAT[k].envMapIntensity = 0.5; const lit = FX_UNI.uLit.value[1], lamp = lit.r, was = View.all; lit.setScalar(1.2); View.all = true;
    gl.setRenderTarget(rt); gl.setClearColor(0, 0); gl.clear(); gl.render(this.studio, cam); const buf = new Uint16Array(w * h * 4); gl.readRenderTargetPixels(rt, 0, 0, w, h, buf); gl.setRenderTarget(null); rt.dispose(); gl.shadowMap.enabled = sh; this.envI = -1; lit.setScalar(lamp); View.all = was; this.studio.remove(g); disposeTree(g);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x2 = cv.getContext('2d'), im = x2.createImageData(w, h), F = THREE.DataUtils.fromHalfFloat;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((h - 1 - y) * w + x) * 4, o = (y * w + x) * 4, a = Math.min(1, F(buf[i + 3])); if (a < 0.004) continue; for (let k = 0; k < 3; k++) { let v = F(buf[i + k]) / a; v = v < 0.7 ? v : 0.7 + 0.3 * (1 - Math.exp(-(v - 0.7) / 0.3)); im.data[o + k] = 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); } im.data[o + 3] = a * 255; }
    x2.putImageData(im, 0, 0); cv.url = () => cv._u || (cv._u = cv.toDataURL()); this.thumbs.set(key, cv); return cv;
  }
  itemPic(shop, type) { return this.snap(`i:${shop}:${type}`, 128, 128, g => { g.add(solidMesh(itemGeo(shop, type).geo, MAT.solid)); }, [0.35, 0.6, 1]); }
  hatPic(id) { return this.snap('h:' + id + curShop().apronColor, 160, 160, g => { g.add(charStatue({ key: `hat${id}${curShop().apronColor}`, skin: '#f7cda8', hair: 0, hairCol: '#5a321c', top: '#fffaf0', apron: curShop().apronColor, bottom: '#33415c', hat: id, hatCol: curShop().apronColor }, u => u.head.position.set(0, 0, 0), ['head', 'eyes'])); }, [0.3, 0.16, 1], 1.04); }
  staffPic(role) { return this.snap('s:' + role, 144, 160, g => { g.add(charStatue(Object.assign({ key: 'pic' + role, skin: SKINS[role.length % 5], hair: role.length % 7, hairCol: HAIRS[(role.length * 3) % 7], bottom: '#3a4150' }, ROLE_LOOK[role]))); }, [0.35, 0.22, 1]); }
  guestPic(r) { return this.snap('g:' + r.id, 176, 176, g => { g.add(charStatue(r.look, u => { u.armR.rotation.z = 0.5; })); }, [0.3, 0.16, 1], 1.02); }
  shopPic(id) { return this.snap('m:' + id, 300, 220, g => { const b = new Batch(), th = SHOPS[id]; counterBase(b, 2.5, 1.5, th); MACHINES[SHOP_LOOKS[id].machines[0]](b, 2.5, 1.5, th); b.build(g, { ao: 0.2 }); [-0.5, 0, 0.5].forEach((x, i) => { const m = solidMesh(itemGeo(id, ['secondary', 'primary', 'specialty'][i]).geo, MAT.solid); m.position.set(x, 1.035, 0.42); m.scale.setScalar(1.25); g.add(m); }); }, [0.42, 0.42, 1]); }
  padPic(id) { return this.snap('p:' + saveData.currentShop + id, 160, 160, g => { const m = itemModel(id, curShop()); if (!m) return; const b = new Batch(); m.fn(b); b.build(g, { ao: 0.2 }); }); }
}
