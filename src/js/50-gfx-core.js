// ==================== GEOMETRY KIT ====================
const _geos = new Map();
function cachedGeo(key, make) { let g = _geos.get(key); if (!g) { g = make(); _geos.set(key, g); } return g; }

// Share identical vertices: about 5x fewer to transform.
function weld(g) {
  const p = g.attributes.position, n = g.attributes.normal, seen = new Map(), P = [], N = [], idx = [];
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)].map(v => Math.round(v * 2000)).join();
    let j = seen.get(k); if (j === undefined) { j = P.length / 3; seen.set(k, j); P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); }
    idx.push(j);
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); o.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); o.setIndex(idx); g.dispose();
  return o;
}
// Roundness follows real size: a 2 cm bead needs far fewer sides than a table.
const sides = (r, want) => Math.min(want, Math.max(6, Math.round(5 + r * 46)));
function rboxGeo(w, h, d, r = 0.05, seg = 1) {
  if (r <= 0.015 && seg === 1) return cachedGeo(`bx${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)}`, () => new THREE.BoxGeometry(w, h, d));
  return cachedGeo(`rb${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r},${seg}`, () => {
    r = Math.min(r, w * 0.499, h * 0.499, d * 0.499);
    const n = seg * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed();
    const p = g.attributes.position.array, nm = g.attributes.normal.array, half = 0.5 / n, bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r, v = new THREE.Vector3();
    for (let i = 0; i < p.length; i += 3) {
      const sx = Math.sign(p[i]), sy = Math.sign(p[i + 1]), sz = Math.sign(p[i + 2]);
      v.set(p[i] - sx * half, p[i + 1] - sy * half, p[i + 2] - sz * half).normalize();
      p[i] = bx * sx + v.x * r; p[i + 1] = by * sy + v.y * r; p[i + 2] = bz * sz + v.z * r;
      nm[i] = v.x; nm[i + 1] = v.y; nm[i + 2] = v.z;
    }
    return weld(g);
  });
}
function cylGeo(rt, rb, h, bev = 0.03, seg = 18) {
  return cachedGeo(`cy${rt.toFixed(3)},${rb.toFixed(3)},${h.toFixed(3)},${bev},${seg}`, () => {
    const b = Math.min(bev, h * 0.45, Math.max(rt, 0.001) * 0.9, Math.max(rb, 0.001) * 0.9), P = (x, y) => new THREE.Vector2(Math.max(0, x), y - h / 2);
    const pts = Math.max(rt, rb) < 0.08 ? [P(0, 0), P(rb - b, 0), P(rb, b), P(rt, h - b), P(rt - b, h), P(0, h)] : [P(0, 0), P(rb - b * 1.6, 0), P(rb - b, 0), P(rb - b * 0.3, b * 0.3), P(rb, b), P(rb + (rt - rb) * 0.05, b + (h - 2 * b) * 0.05), P(rt + (rb - rt) * 0.05, h - b - (h - 2 * b) * 0.05), P(rt, h - b), P(rt - b * 0.3, h - b * 0.3), P(rt - b, h), P(rt - b * 1.6, h), P(0, h)];
    return new THREE.LatheGeometry(pts, seg);
  });
}
function sphGeo(r, ws = 18, hs = 13, th = Math.PI) { return cachedGeo(`sp${r.toFixed(3)},${ws},${hs},${th.toFixed(2)}`, () => new THREE.SphereGeometry(r, ws, hs, 0, TAU, 0, th)); }
function torGeo(R, r, arc = TAU, rs = 8, ts = 22) { return cachedGeo(`to${R.toFixed(3)},${r.toFixed(3)},${arc.toFixed(2)},${rs},${ts}`, () => new THREE.TorusGeometry(R, r, rs, ts, arc)); }
function capGeo(r, len, seg = 12) { return cachedGeo(`ca${r.toFixed(3)},${len.toFixed(3)},${seg}`, () => new THREE.CapsuleGeometry(r, len, r < 0.05 ? 2 : r < 0.12 ? 3 : 5, seg)); }
function coneGeo(r, h, seg = 16) { return cachedGeo(`co${r.toFixed(3)},${h.toFixed(3)},${seg}`, () => new THREE.ConeGeometry(r, h, seg)); }
function latheGeo(key, pts, seg = 24) { return cachedGeo('la' + key, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg)); }
function blobGeo(seed, bump = 0.16) {
  return cachedGeo(`bl${seed},${bump}`, () => {
    const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, v = new THREE.Vector3(), R = seeded(seed + 11);
    const lobes = Array.from({ length: 9 }, () => new THREE.Vector3(R() * 2 - 1, R() * 1.6 - 0.5, R() * 2 - 1).normalize());
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize(); let k = 0;
      for (const l of lobes) k = Math.max(k, Math.pow(Math.max(0, v.dot(l)), 7));
      v.multiplyScalar(1 - bump + k * bump * 2.1); p.setXYZ(i, v.x, v.y, v.z);
    }
    // weld normals by position so the blob shades smoothly
    g.computeVertexNormals();
    const n = g.attributes.normal, acc = new Map(), key = i => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    for (let i = 0; i < p.count; i++) { const k = key(i), a = acc.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); acc.set(k, a); }
    for (let i = 0; i < p.count; i++) { const a = acc.get(key(i)); v.set(a[0], a[1], a[2]).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
    return weld(g);
  });
}

const _col = new THREE.Color(), _col2 = new THREE.Color(), _v3 = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s3 = new THREE.Vector3(), _m4 = new THREE.Matrix4();
// Shade a hex/CSS colour: k > 0 lightens, k < 0 darkens.
function tint(col, k) { _col.set(col); _col2.set(k > 0 ? 0xffffff : 0x1a0f0a); return '#' + _col.lerp(_col2, Math.abs(k)).getHexString(); }

// Collects coloured primitives, then merges them into one mesh per material so a whole
// espresso machine costs two or three draw calls instead of thirty.
class Batch {
  constructor() { this.parts = {}; this.m = new THREE.Matrix4(); }
  at(x, y, z, ry, fn) { const prev = this.m.clone(); this.m.multiply(new THREE.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z)); fn(this); this.m.copy(prev); return this; }
  add(mat, geo, col, x = 0, y = 0, z = 0, o) {
    _e.set(o && o.rx || 0, o && o.ry || 0, o && o.rz || 0, 'YXZ'); _q.setFromEuler(_e);
    const s = o && o.s; if (Array.isArray(s)) _s3.set(s[0], s[1], s[2]); else _s3.setScalar(s || 1);
    const M = new THREE.Matrix4().compose(_v3.set(x, y, z), _q, _s3).premultiply(this.m);
    (this.parts[mat] || (this.parts[mat] = [])).push({ geo, col, M, top: o && o.top });
    return this;
  }
  // box and cyl are placed by their base; everything else by its centre
  box(mat, w, h, d, r, col, x, y, z, o) { return this.add(mat, rboxGeo(w, h, d, r, o && o.seg || 1), col, x, y + h / 2, z, o); }
  cyl(mat, rt, rb, h, col, x, y, z, o) { return this.add(mat, cylGeo(rt, rb, h, o && o.bev !== undefined ? o.bev : 0.025, sides(Math.max(rt, rb), o && o.seg || 18)), col, x, y + h / 2, z, o); }
  sph(mat, r, col, x, y, z, o) { const k = o && o.s ? (Array.isArray(o.s) ? Math.max(...o.s) : o.s) : 1, n = sides(r * k, o && o.seg || 18); return this.add(mat, sphGeo(r, n, Math.max(5, Math.round(n * 0.7)), o && o.half ? Math.PI * o.half : Math.PI), col, x, y, z, o); }
  tor(mat, R, r, col, x, y, z, o) { return this.add(mat, torGeo(R, r, o && o.arc || TAU, r < 0.025 ? 5 : r < 0.05 ? 6 : 8, Math.min(o && o.seg || 22, Math.max(8, Math.round(8 + R * 40)))), col, x, y, z, o); }
  cap(mat, r, len, col, x, y, z, o) { return this.add(mat, capGeo(r, len, sides(r, 12)), col, x, y, z, o); }
  cone(mat, r, h, col, x, y, z, o) { return this.add(mat, coneGeo(r, h, sides(r, o && o.seg || 16)), col, x, y + h / 2, z, o); }

  merge(mat, ao = 0.3) {
    const list = this.parts[mat]; if (!list) return null;
    let nv = 0, ni = 0;
    for (const p of list) { nv += p.geo.attributes.position.count; ni += p.geo.index ? p.geo.index.count : p.geo.attributes.position.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), nm = new THREE.Matrix3();
    let vo = 0, io = 0;
    for (const p of list) {
      const gp = p.geo.attributes.position, gn = p.geo.attributes.normal, e = p.M.elements; nm.getNormalMatrix(p.M); const ne = nm.elements;
      _col.set(p.col); let y0 = 0, yr = 1;
      if (p.top) { _col2.set(p.top); if (!p.geo.boundingBox) p.geo.computeBoundingBox(); y0 = p.geo.boundingBox.min.y; yr = p.geo.boundingBox.max.y - y0 || 1; }
      const r = _col.r, g = _col.g, b = _col.b, r2 = _col2.r, g2 = _col2.g, b2 = _col2.b, pa = gp.array, na = gn.array;
      for (let i = 0, k = vo * 3; i < gp.count; i++, k += 3) {
        const x = pa[i * 3], y = pa[i * 3 + 1], z = pa[i * 3 + 2], a = na[i * 3], c = na[i * 3 + 1], d = na[i * 3 + 2];
        pos[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        let nx = ne[0] * a + ne[3] * c + ne[6] * d, ny = ne[1] * a + ne[4] * c + ne[7] * d, nz = ne[2] * a + ne[5] * c + ne[8] * d; const l = Math.hypot(nx, ny, nz) || 1;
        nor[k] = nx / l; nor[k + 1] = ny / l; nor[k + 2] = nz / l;
        const f = ao ? 1 - ao * (1 - smooth(-0.02, 0.6, pos[k + 1])) : 1, t = p.top ? (y - y0) / yr : 0;
        col[k] = (r + (p.top ? (r2 - r) * t : 0)) * f; col[k + 1] = (g + (p.top ? (g2 - g) * t : 0)) * f; col[k + 2] = (b + (p.top ? (b2 - b) * t : 0)) * f;
      }
      if (p.geo.index) { const ia = p.geo.index.array; for (let i = 0; i < ia.length; i++) idx[io + i] = ia[i] + vo; io += ia.length; } else { for (let i = 0; i < gp.count; i++) idx[io + i] = vo + i; io += gp.count; }
      vo += gp.count;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.setIndex(new THREE.BufferAttribute(idx, 1));
    return out;
  }
  build(parent, { cast = true, ao = 0.3 } = {}) {
    for (const mat in this.parts) {
      const g = this.merge(mat, UNLIT[mat] ? 0 : ao), m = new THREE.Mesh(g, MAT[mat]);
      m.userData.own = true; m.castShadow = cast && !UNLIT[mat] && mat !== 'window' && mat !== 'water'; m.receiveShadow = !UNLIT[mat]; if (mat === 'glass') m.renderOrder = 2;
      parent.add(m);
    }
    return parent;
  }
}
function disposeTree(o) { o.traverse(m => { if (m.userData.own) { m.geometry.dispose(); if (m.userData.ownMat) { if (m.material.map && m.userData.ownMap) m.material.map.dispose(); m.material.dispose(); } } }); }

// ==================== MATERIALS ====================
const MAT = {}, UNLIT = { glow: 1, lamp: 1, glass: 1, pane: 1 };
// Screen position, radius and depth of the player: leaves and umbrellas in front of them dissolve.
const seeThrough = { value: new THREE.Vector4(-999, -999, 0, 0) };
function makeMaterials() {
  const std = (roughness, metalness = 0, extra = {}, rim = 0) => {
    const m = new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness, metalness }, extra));
    if (rim) { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float rimK = pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), 3.2); outgoingLight += (diffuseColor.rgb * 0.7 + 0.12) * rimK * ${rim.toFixed(2)};\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'rim' + rim; }
    return m;
  };
  Object.assign(MAT, {
    matte: std(0.86), fabric: std(0.95, 0, {}, 0.25), satin: std(0.48), gloss: std(0.16), metal: std(0.24, 0.92), toy: std(0.6, 0, {}, 0.55), item: std(0.4, 0, {}, 0.4), leaf: std(0.8, 0, {}, 0.45),
    glass: std(0.04, 0, { transparent: true, opacity: 0.26, depthWrite: false }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true }), lamp: new THREE.MeshBasicMaterial({ vertexColors: true }), window: std(0.12, 0.1, { emissive: 0xffffff, emissiveIntensity: 0 })
  });
  // windows glow with their own colour at night
  MAT.window.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= mix(vec3(1.0, 0.62, 0.26), vColor.rgb, 0.25) * step(0.42, vColor.r);'); };
  MAT.glow.color.setScalar(1.7);
  MAT.pane = new THREE.MeshBasicMaterial({ vertexColors: true });
  MAT.water = std(0.06, 0, { emissive: 0x2a9cc4, emissiveIntensity: 0.18 });
  MAT.umbrella = std(0.9, 0, { side: THREE.DoubleSide });
  for (const k of ['umbrella', 'leaf']) {
    const prev = MAT[k].onBeforeCompile;
    MAT[k].onBeforeCompile = s => {
      prev(s); s.uniforms.uSee = seeThrough;
      s.fragmentShader = 'uniform vec4 uSee;\n' + s.fragmentShader.replace('void main() {', 'void main() {\n  float seeD = distance(gl_FragCoord.xy, uSee.xy) / max(1.0, uSee.z); if (seeD < 1.0 && gl_FragCoord.z < uSee.w && fract(dot(floor(gl_FragCoord.xy), vec2(0.5, 0.25))) * 0.9 + 0.12 > seeD * seeD) discard;');
    };
    MAT[k].customProgramCacheKey = () => 'see' + k;
  }
}
function makeEnv(gl) {
  const s = new THREE.Scene();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 p; void main(){ float h = p.y; vec3 c = mix(vec3(.62,.5,.4), vec3(.9,.93,1.), smoothstep(-.25,.25,h)); c = mix(c, vec3(.5,.66,.95), smoothstep(.2,1.,h)); gl_FragColor = vec4(c, 1.); }' }));
  s.add(dome);
  [[8, 9, 6, 5], [-9, 6, 3, 2.2], [2, 10, -8, 2.6]].forEach(([x, y, z, k]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k * 0.95, k * 0.86), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); });
  const pm = new THREE.PMREMGenerator(gl), rt = pm.fromScene(s, 0.03); pm.dispose();
  return rt.texture;
}

// ==================== TEXTURES (drawn on canvas) ====================
const _tex = new Map(); let _aniso = 4;
function canvasTex(key, w, h, draw, { repeat = true, srgb = true } = {}) {
  if (_tex.has(key)) return _tex.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = _aniso;
  _tex.set(key, t); return t;
}
function speckle(g, w, h, n, R, cols, a = 0.06, sz = 3) { for (let i = 0; i < n; i++) { g.globalAlpha = a * R(); g.fillStyle = cols[Math.floor(R() * cols.length)]; const s = 1 + R() * sz; g.fillRect(R() * w, R() * h, s, s); } g.globalAlpha = 1; }
function drawPlank(g, x, y, w, h, base, R, vertical) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = base; g.fillRect(x, y, w, h);
  const len = vertical ? h : w, th = vertical ? w : h;
  for (let i = 0; i < 16; i++) {
    const o = R() * th, a = R() * 6, amp = 1 + R() * 2.5; g.strokeStyle = R() < 0.6 ? 'rgba(58,30,12,1)' : 'rgba(255,236,205,1)'; g.globalAlpha = 0.03 + R() * 0.075; g.lineWidth = 0.7 + R() * 2;
    g.beginPath(); for (let k = 0; k <= 12; k++) { const u = k / 12 * len, v = o + Math.sin(a + k * 0.55) * amp; vertical ? g.lineTo(x + v, y + u) : g.lineTo(x + u, y + v); } g.stroke();
  }
  if (R() < 0.18) { const kx = x + R() * w, ky = y + R() * h; g.globalAlpha = 0.16; g.fillStyle = '#4a2812'; g.beginPath(); g.ellipse(kx, ky, vertical ? 4 : 9, vertical ? 9 : 4, 0, 0, TAU); g.fill(); }
  g.globalAlpha = 1; g.fillStyle = 'rgba(255,244,222,.15)'; vertical ? g.fillRect(x + 1.5, y, 2, h) : g.fillRect(x, y + 1.5, w, 2);
  g.fillStyle = 'rgba(38,18,8,.42)'; vertical ? g.fillRect(x + w - 2, y, 2, h) : g.fillRect(x, y + h - 2, w, 2);
  g.fillStyle = 'rgba(38,18,8,.38)'; vertical ? g.fillRect(x, y + h - 2, w, 2) : g.fillRect(x + w - 2, y, 2, h);
  g.restore();
}
function mixHex(a, b, t) { return '#' + _col.set(a).lerp(_col2.set(b), t).getHexString(); }
// Every floor texture covers 4 x 4 world units and tiles seamlessly.
function floorTex(style, a, b) {
  return canvasTex(`fl:${style}:${a}:${b}`, 1024, 1024, (g, W, H) => {
    const R = seeded(style.length * 97 + parseInt(a.slice(1), 16) % 9973), shade = () => mixHex(mixHex(a, b, R()), R() < 0.5 ? '#ffffff' : '#3a1e0c', R() * 0.075);
    if (style === 'planks') {
      const n = 8, h = H / n; for (let i = 0; i < n; i++) { const cut = Math.floor((0.2 + R() * 0.6) * W); drawPlank(g, 0, i * h, cut, h, shade(), R); drawPlank(g, cut, i * h, W - cut, h, shade(), R); }
    } else if (style === 'parquet') {
      const n = 4, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < 4; k++) (i + j) % 2 ? drawPlank(g, i * s, j * s + k * s / 4, s, s / 4, shade(), R) : drawPlank(g, i * s + k * s / 4, j * s, s / 4, s, shade(), R, true);
    } else if (style === 'checker') {
      const n = 4, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const c = (i + j) % 2 ? a : b; g.fillStyle = mixHex(c, '#ffffff', R() * 0.06); g.fillRect(i * s, j * s, s, s);
        const gr = g.createLinearGradient(i * s, j * s, i * s + s, j * s + s); gr.addColorStop(0, 'rgba(255,255,255,.13)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(40,20,10,.07)'); g.fillStyle = gr; g.fillRect(i * s, j * s, s, s);
        g.strokeStyle = 'rgba(60,40,28,.3)'; g.lineWidth = 5; g.strokeRect(i * s, j * s, s, s); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; g.strokeRect(i * s + 5, j * s + 5, s - 10, s - 10);
      }
    } else if (style === 'tatami') {
      const s = W / 2; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
        const vert = (i + j) % 2, x = i * s + (vert ? k * s / 2 : 0), y = j * s + (vert ? 0 : k * s / 2), w = vert ? s / 2 : s, h = vert ? s : s / 2;
        g.fillStyle = shade(); g.fillRect(x, y, w, h); g.globalAlpha = 0.11; g.fillStyle = '#4c4a26'; for (let q = 0; q < (vert ? h : w); q += 5) vert ? g.fillRect(x, y + q, w, 2) : g.fillRect(x + q, y, 2, h); g.globalAlpha = 1;
        g.fillStyle = '#4a5a3c'; if (vert) { g.fillRect(x, y, 9, h); g.fillRect(x + w - 9, y, 9, h); } else { g.fillRect(x, y, w, 9); g.fillRect(x, y + h - 9, w, 9); }
      }
    } else if (style === 'talavera') {
      const n = 4, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        g.save(); g.translate(i * s + s / 2, j * s + s / 2); const alt = (i + j) % 2; g.fillStyle = alt ? mixHex(a, '#fff6e2', 0.55) : a; g.fillRect(-s / 2, -s / 2, s, s);
        const ground = alt ? mixHex(a, '#fff6e2', 0.55) : a, c1 = mixHex(ground, alt ? '#1c7f86' : '#fbeed3', alt ? 0.42 : 0.6), c2 = mixHex(ground, alt ? '#e0742c' : b, 0.55); g.fillStyle = c1; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, -s * 0.24, s * 0.095, s * 0.2, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(s / 2, s / 2, s * 0.2, 0, TAU); g.fill(); }
        g.fillStyle = c2; g.beginPath(); g.arc(0, 0, s * 0.11, 0, TAU); g.fill(); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.arc(s / 2, s / 2, s * 0.1, 0, TAU); g.fill(); }
        g.strokeStyle = 'rgba(70,45,28,.32)'; g.lineWidth = 5; g.strokeRect(-s / 2, -s / 2, s, s); g.restore();
      }
    } else if (style === 'terrazzo') {
      g.fillStyle = mixHex(a, '#ffffff', 0.55); g.fillRect(0, 0, W, H); const cols = [a, b, '#ffffff', '#f0a35a', '#6fb7a8', '#8d72c4'];
      for (let i = 0; i < 420; i++) { const x = R() * W, y = R() * H, r = 4 + R() * 11; g.fillStyle = cols[Math.floor(R() * cols.length)]; g.globalAlpha = 0.26; for (const ox of [0, x < 24 ? W : x > W - 24 ? -W : 0]) for (const oy of [0, y < 24 ? H : y > H - 24 ? -H : 0]) { const S = seeded(i + 5); g.beginPath(); for (let k = 0; k < 6; k++) { const an = k / 6 * TAU + S() * 0.6, rr = r * (0.6 + S() * 0.5); g.lineTo(x + ox + Math.cos(an) * rr, y + oy + Math.sin(an) * rr); } g.closePath(); g.fill(); } } g.globalAlpha = 1;
    } else if (style === 'pavers') {
      const n = 8, s = W / n; for (let j = 0; j < n; j++) for (let i = -1; i < n; i++) { const x = i * s + (j % 2 ? s / 2 : 0); g.fillStyle = shade(); g.fillRect(x, j * s, s, s); g.strokeStyle = 'rgba(70,58,44,.36)'; g.lineWidth = 5; g.strokeRect(x, j * s, s, s); g.strokeStyle = 'rgba(255,250,235,.2)'; g.lineWidth = 2; g.strokeRect(x + 5, j * s + 5, s - 10, s - 10); }
      for (let j = 1; j < n; j += 2) { g.fillStyle = shade(); g.fillRect(-s / 2, j * s + 3, s - 3, s - 6); }
    } else if (style === 'deck') {
      const n = 10, w = W / n; for (let i = 0; i < n; i++) { drawPlank(g, i * w, 0, w, H, shade(), R, true); g.fillStyle = 'rgba(30,16,8,.5)'; g.fillRect(i * w + w - 5, 0, 5, H); for (const y of [H * 0.25, H * 0.75]) { g.fillStyle = 'rgba(40,24,14,.55)'; g.beginPath(); g.arc(i * w + 20, y, 3.5, 0, TAU); g.arc(i * w + w - 24, y, 3.5, 0, TAU); g.fill(); } }
    } else if (style === 'grass') {
      g.fillStyle = a; g.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * H, r = 90 + R() * 170; for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, i % 2 ? b : mixHex(a, '#e8f2a0', 0.35)); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 0.2; g.fillStyle = gr; g.fillRect(0, 0, W, H); } }
      for (let i = 0; i < 5200; i++) { const x = R() * W, y = R() * H; g.globalAlpha = 0.2 + R() * 0.25; g.strokeStyle = R() < 0.5 ? mixHex(a, '#22501a', 0.45) : mixHex(a, '#f2f7a8', 0.4); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + R() * 6 - 3, y - 5 - R() * 7); g.stroke(); } g.globalAlpha = 1;
    } else if (style === 'asphalt') { g.fillStyle = a; g.fillRect(0, 0, W, H); speckle(g, W, H, 14000, R, ['#ffffff', '#000000', '#8d8f98'], 0.2, 2.5); }
    else if (style === 'concrete') {
      g.fillStyle = a; g.fillRect(0, 0, W, H); speckle(g, W, H, 9000, R, ['#ffffff', '#5a5048'], 0.13, 3); const s = W / 2; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.globalAlpha = 0.05; g.fillStyle = R() < 0.5 ? '#000' : '#fff'; g.fillRect(i * s, j * s, s, s); g.globalAlpha = 1; g.strokeStyle = 'rgba(80,70,60,.4)'; g.lineWidth = 6; g.strokeRect(i * s, j * s, s, s); }
    } else if (style === 'dirt') { g.fillStyle = a; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { const x = R() * W, y = R() * H, r = 40 + R() * 110, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 2 ? '#7a5638' : '#c79a6b'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 0.16; g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } speckle(g, W, H, 7000, R, ['#4a321f', '#e2c39b'], 0.35, 5); }
    if (['checker', 'talavera', 'terrazzo', 'pavers'].includes(style)) speckle(g, W, H, 5000, R, ['#ffffff', '#5a4030'], 0.09, 3);
  });
}
const _softTex = {};
function softTex(kind) {
  return _softTex[kind] || (_softTex[kind] = canvasTex('soft:' + kind, 128, 128, (g) => {
    const img = g.createImageData(128, 128);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      const u = Math.abs(x - 63.5) / 63.5, v = Math.abs(y - 63.5) / 63.5; let a;
      if (kind === 'box') { const q = Math.pow(Math.pow(u, 5) + Math.pow(v, 5), 0.2); a = 1 - smooth(0.52, 1, q); } else { const d = Math.hypot(u, v); a = Math.pow(1 - smooth(0, 1, d), kind === 'pool' ? 1.7 : 1.15); }
      const i = (y * 128 + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = a * 255;
    }
    g.putImageData(img, 0, 0);
  }, { repeat: false, srgb: false }));
}
function textTex(key, w, h, draw) { const t = canvasTex(key, w, h, draw, { repeat: false }); return t; }

// Flat quads on the ground merged into one mesh: contact shadows, light pools and road paint.
class Decals {
  constructor() { this.q = []; }
  add(x, z, w, d, a = 1, col = 0x1d0f07, y = 0.012) { this.q.push([x, z, w, d, a, col, y]); return this; }
  build(parent, mat) {
    if (!this.q.length) return null;
    const n = this.q.length, pos = new Float32Array(n * 12), uv = new Float32Array(n * 8), col = new Float32Array(n * 16), idx = [];
    this.q.forEach(([x, z, w, d, a, c, y], i) => {
      _col.set(c); const X = [-1, 1, 1, -1], Z = [1, 1, -1, -1];
      for (let k = 0; k < 4; k++) { pos.set([x + X[k] * w / 2, y, z + Z[k] * d / 2], (i * 4 + k) * 3); uv.set([(X[k] + 1) / 2, (1 - Z[k]) / 2], (i * 4 + k) * 2); col.set([_col.r, _col.g, _col.b, a], (i * 4 + k) * 4); }
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setIndex(idx);
    const m = new THREE.Mesh(g, mat); m.userData.own = true; m.renderOrder = 1; parent.add(m); return m;
  }
}

// ==================== PARTICLES ====================
class Particles {
  constructor(cap = 1400) {
    this.cap = cap; this.i = 0; this.p = Array.from({ length: cap }, () => ({ life: 0 }));
    this.pos = new Float32Array(cap * 3); this.colr = new Float32Array(cap * 4); this.dat = new Float32Array(cap * 4);
    const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aCol', new THREE.BufferAttribute(this.colr, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aDat', new THREE.BufferAttribute(this.dat, 4).setUsage(THREE.DynamicDrawUsage));
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, uniforms: { scale: { value: 600 } },
      vertexShader: 'attribute vec4 aCol; attribute vec4 aDat; varying vec4 vC; varying vec4 vD; uniform float scale; void main(){ vC = aCol; vD = aDat; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aDat.x * scale / -mv.z; gl_Position = projectionMatrix * mv; if (aCol.a <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }',
      fragmentShader: `varying vec4 vC; varying vec4 vD;
        void main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; float c = cos(vD.y), s = sin(vD.y); p = mat2(c, -s, s, c) * p; float a = 0.0, add = 0.0; vec3 col = vC.rgb; float t = vD.z;
          if (t < 0.5) { a = pow(max(0.0, 1.0 - length(p)), 1.4); }
          else if (t < 1.5) { a = smoothstep(1.0, 0.8, length(p)); }
          else if (t < 2.5) { float d = abs(p.x) * abs(p.y) * 14.0 + length(p) * 0.9; a = pow(max(0.0, 1.0 - d), 1.5); add = 1.0; col *= 2.6; }
          else if (t < 3.5) { p.x /= max(0.18, abs(vD.w)); a = step(max(abs(p.x), abs(p.y) * 1.5), 0.85); col *= 0.75 + 0.35 * abs(vD.w); }
          else { p.y = -p.y; p *= 1.15; p.y += 0.1; float q = p.x * p.x + p.y * p.y - 0.55; a = smoothstep(0.03, -0.03, q * q * q - p.x * p.x * p.y * p.y * p.y * 1.0); }
          a *= vC.a; if (a < 0.003) discard; gl_FragColor = vec4(col * a, a * (1.0 - add)); }`
    });
    this.mesh = new THREE.Points(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5;
  }
  emit(o) { const p = this.p[this.i]; this.i = (this.i + 1) % this.cap; Object.assign(p, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0.6, size: 0.2, grow: 0, type: 0, rot: 0, vr: 0, life: 1, max: 1, a: 1, floor: false, flip: 1, vf: 0 }, o); p.max = p.life; _col.set(o.color || '#ffffff'); p.r = _col.r; p.gg = _col.g; p.b = _col.b; }
  update(dt) {
    for (let i = 0; i < this.cap; i++) {
      const p = this.p[i]; if (p.life <= 0) { this.colr[i * 4 + 3] = 0; continue; }
      p.life -= dt; const k = Math.exp(-p.drag * dt); p.vx *= k; p.vz *= k; p.vy = p.vy * k - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt; p.size += p.grow * dt; p.flip += p.vf * dt;
      if (p.floor && p.y < 0.06) { p.y = 0.06; p.vy *= -0.2; p.vx *= 0.7; p.vz *= 0.7; p.vr *= 0.6; p.vf *= 0.5; }
      const u = 1 - Math.max(0, p.life) / p.max, a = p.a * Math.min(1, u * 9) * Math.min(1, (1 - u) * 2.6);
      this.pos[i * 3] = p.x; this.pos[i * 3 + 1] = p.y; this.pos[i * 3 + 2] = p.z; this.colr[i * 4] = p.r; this.colr[i * 4 + 1] = p.gg; this.colr[i * 4 + 2] = p.b; this.colr[i * 4 + 3] = a;
      this.dat[i * 4] = p.size; this.dat[i * 4 + 1] = p.rot; this.dat[i * 4 + 2] = p.type; this.dat[i * 4 + 3] = Math.cos(p.flip);
    }
    for (const n of ['position', 'aCol', 'aDat']) this.geo.attributes[n].needsUpdate = true;
  }
}
const FX = {
  burst: (P, x, y, z, { color = '#fff', count = 8, spread = 1.6 } = {}) => { for (let i = 0; i < count; i++) { const a = rand(TAU), s = 0.4 + rand(spread); P.emit({ x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rand(1.4, 3.6), g: 8, size: rand(0.1, 0.22), color, type: 1, life: rand(0.45, 0.85), floor: true }); } },
  sparkle: (P, x, y, z, { count = 6, color = '#ffd76a', spread = 1.3 } = {}) => { for (let i = 0; i < count; i++) { const a = rand(TAU), s = rand(spread); P.emit({ x: x + rand(-0.3, 0.3), y: y + rand(-0.2, 0.3), z: z + rand(-0.3, 0.3), vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rand(0.5, 2), g: 1.2, size: rand(0.25, 0.55), color, type: 2, life: rand(0.4, 0.95), vr: rand(-3, 3) }); } },
  confetti: (P, x, y, z, { count = 60 } = {}) => { const cols = ['#ffd040', '#4fd37a', '#ff6f9f', '#4fb7f2', '#fff3b0', '#b18cff', '#ff8a4c']; for (let i = 0; i < count; i++) { const a = rand(TAU), s = rand(0.6, 4.2); P.emit({ x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rand(3.5, 8), g: 6.5, drag: 1.5, size: rand(0.16, 0.28), color: pick(cols), type: 3, rot: rand(TAU), vr: rand(-7, 7), flip: rand(TAU), vf: rand(6, 15), life: rand(1.3, 2.6), floor: true }); } },
  hearts: (P, x, y, z, { count = 4, gold } = {}) => { for (let i = 0; i < count; i++) P.emit({ x: x + rand(-0.35, 0.35), y: y + rand(0.2), z: z + rand(-0.1, 0.2), vx: rand(-0.4, 0.4), vy: rand(0.9, 1.6), size: rand(0.24, 0.4), color: gold ? '#ffc93d' : '#ff5c7f', type: 4, life: rand(0.7, 1.2), rot: rand(-0.3, 0.3) }); },
  puff: (P, x, y, z, { count = 6, color = '#fff', spread = 0.6 } = {}) => { for (let i = 0; i < count; i++) { const a = rand(TAU), s = rand(0.3, 1) * spread * 2; P.emit({ x: x + Math.cos(a) * 0.3, y, z: z + Math.sin(a) * 0.3, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rand(0.2, 0.8), drag: 2.4, size: rand(0.4, 0.8), grow: 0.8, color, a: 0.5, life: rand(0.5, 1) }); } },
  dust: (P, x, y, z) => P.emit({ x: x + rand(-0.15, 0.15), y, z: z + rand(-0.15, 0.15), vx: rand(-0.2, 0.2), vz: rand(-0.2, 0.2), vy: rand(0.15, 0.4), size: 0.22, grow: 0.5, color: '#efe2cc', a: 0.4, life: 0.5 }),
  steam: (P, x, y, z, { a = 0.3 } = {}) => P.emit({ x: x + rand(-0.12, 0.12), y, z: z + rand(-0.08, 0.08), vx: rand(-0.12, 0.12), vy: rand(0.5, 0.85), vz: rand(-0.05, 0.05), drag: 0.35, size: rand(0.22, 0.36), grow: 0.42, color: '#ffffff', a, life: rand(1.1, 1.9) }),
  leaf: (P, x, y, z, { color = '#ffb3cf' } = {}) => P.emit({ x, y, z, vx: rand(-0.5, 0.2), vy: rand(-0.7, -0.4), vz: rand(-0.2, 0.4), drag: 0, size: rand(0.12, 0.2), color, type: 3, rot: rand(TAU), vr: rand(-1.5, 1.5), vf: rand(1.5, 4), life: 6, a: 0.9 }),
  firefly: (P, x, y, z) => P.emit({ x, y, z, vx: rand(-0.35, 0.35), vy: rand(-0.05, 0.2), vz: rand(-0.35, 0.35), drag: 0, size: rand(0.16, 0.26), color: '#d9ff7a', type: 2, life: rand(2, 4) }),
  firework: (P, x, y, z) => { const c = pick(['#ffd040', '#ff6f9f', '#4fb7f2', '#7dff9a', '#c79bff']); for (let i = 0; i < 40; i++) { const a = rand(TAU), e = rand(-1.2, 1.4), s = 4.6; P.emit({ x, y, z, vx: Math.cos(a) * Math.cos(e) * s, vy: Math.sin(e) * s, vz: Math.sin(a) * Math.cos(e) * s, g: 1.4, drag: 1.4, size: 0.4, color: c, type: 2, life: rand(0.8, 1.4) }); } },
  ring: (P, x, y, z, { color = '#ffd147' } = {}) => { for (let i = 0; i < 34; i++) { const a = i / 34 * TAU; P.emit({ x: x + Math.cos(a) * 0.4, y, z: z + Math.sin(a) * 0.4, vx: Math.cos(a) * 5, vz: Math.sin(a) * 5, vy: 0.35, drag: 2.6, size: 0.42, color, type: 2, life: 0.75 }); } }
};

// ==================== POST PROCESSING ====================
const NEUTRAL_GLSL = `vec3 neutralTone(vec3 c){ const float s = 0.76, d = 0.15; float x = min(c.r, min(c.g, c.b)); float o = x < 0.08 ? x - 6.25 * x * x : 0.04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < s) return c; float dd = 1.0 - s; float np = 1.0 - dd * dd / (p + dd - s); c *= np / p; float g = 1.0 - 1.0 / (d * (p - np) + 1.0); return mix(c, vec3(np), g); }`;
class Post {
  constructor(gl) {
    this.gl = gl; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene();
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene.add(this.quad);
    const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', mk = (uniforms, fs, extra) => new THREE.ShaderMaterial(Object.assign({ uniforms, vertexShader: vs, fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: false }, extra));
    this.down = mk({ t: { value: null }, px: { value: new THREE.Vector2() } }, `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; vec3 s(float x, float y){ return min(texture2D(t, vUv + px * vec2(x, y)).rgb, vec3(24.0)); }
      void main(){ vec3 c = s(0., 0.) * 0.25 + (s(-1., -1.) + s(1., -1.) + s(-1., 1.) + s(1., 1.)) * 0.125 + (s(-2., 0.) + s(2., 0.) + s(0., -2.) + s(0., 2.)) * 0.0625; gl_FragColor = vec4(c, 1.0); }`);
    this.up = mk({ t: { value: null }, px: { value: new THREE.Vector2() } }, `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; vec3 s(float x, float y){ return texture2D(t, vUv + px * vec2(x, y)).rgb; }
      void main(){ vec3 c = s(0., 0.) * 0.25 + (s(-1., 0.) + s(1., 0.) + s(0., -1.) + s(0., 1.)) * 0.125 + (s(-1., -1.) + s(1., -1.) + s(-1., 1.) + s(1., 1.)) * 0.0625; gl_FragColor = vec4(c, 1.0); }`, { blending: THREE.AdditiveBlending, transparent: true });
    this.out = mk({ t: { value: null }, b: { value: null }, s: { value: null }, bloom: { value: 0.1 }, tilt: { value: 0 }, exposure: { value: 1 }, sat: { value: 1.08 }, vig: { value: 0.3 }, tint: { value: new THREE.Color(1, 1, 1) }, time: { value: 0 } },
      `varying vec2 vUv; uniform sampler2D t, b, s; uniform float bloom, tilt, exposure, sat, vig, time; uniform vec3 tint; ${NEUTRAL_GLSL}
      void main(){ vec4 src = texture2D(t, vUv); vec3 c = src.rgb;
        if (tilt > 0.0) { float k = tilt * (smoothstep(0.70, 1.0, vUv.y) + smoothstep(0.16, 0.0, vUv.y) * 0.8); c = mix(c, texture2D(s, vUv).rgb, clamp(k, 0.0, 1.0)); }
        if (bloom > 0.0) c = mix(c, texture2D(b, vUv).rgb / 4.0, bloom);
        c *= exposure * tint; c = neutralTone(c); float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(vec3(0.0), mix(vec3(l), c, sat));
        vec2 q = vUv - 0.5; c *= 1.0 - vig * smoothstep(0.18, 0.95, dot(q, q) * 2.2);
        c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
        c += (fract(sin(dot(gl_FragCoord.xy + time, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0; gl_FragColor = vec4(c, 1.0); }`);
  }
  setup(w, h, msaa, bloom) {
    this.dispose(); this.bloomOn = bloom;
    const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.main = new THREE.WebGLRenderTarget(w, h, Object.assign({}, o, { samples: msaa, depthBuffer: true })); this.chain = [];
    if (bloom) for (let i = 0, a = w >> 1, b = h >> 1; i < 5 && a > 8 && b > 8; i++, a >>= 1, b >>= 1) this.chain.push(new THREE.WebGLRenderTarget(a, b, o));
    if (bloom) this.soft = new THREE.WebGLRenderTarget(w >> 1, h >> 1, o);
  }
  dispose() { if (this.main) this.main.dispose(); if (this.soft) this.soft.dispose(); (this.chain || []).forEach(r => r.dispose()); this.soft = null; }
  pass(mat, rt) { this.quad.material = mat; this.gl.setRenderTarget(rt); this.gl.render(this.scene, this.cam); }
  render(scene, cam) {
    const gl = this.gl, C = this.chain, ac = gl.autoClear; gl.setRenderTarget(this.main); gl.clear(); gl.render(scene, cam);
    if (C.length) {
      let src = this.main; for (const r of C) { this.down.uniforms.t.value = src.texture; this.down.uniforms.px.value.set(1 / src.width, 1 / src.height); this.pass(this.down, r); src = r; }
      this.down.uniforms.t.value = C[1].texture; this.down.uniforms.px.value.set(0.6 / C[1].width, 0.6 / C[1].height); this.pass(this.down, this.soft);
      gl.autoClear = false;
      for (let i = C.length - 1; i > 0; i--) { this.up.uniforms.t.value = C[i].texture; this.up.uniforms.px.value.set(1 / C[i].width, 1 / C[i].height); this.pass(this.up, C[i - 1]); }
      gl.autoClear = ac;
    }
    const u = this.out.uniforms; u.t.value = this.main.texture; u.b.value = C.length ? C[0].texture : null; u.s.value = this.soft ? this.soft.texture : null;
    if (!C.length) { u.bloom.value = 0; u.tilt.value = 0; }
    this.pass(this.out, null);
  }
}
