// Rain is drawn entirely on the graphics card. Drops that would land inside the building are skipped.
const RAIN_GLSL = `attribute vec4 seed; uniform float time, k; uniform vec2 mid, span; uniform vec4 rects[10]; varying float vA; varying vec2 vUv;
  float dry(vec2 g){ float d = 0.0; for (int i = 0; i < 10; i++) { vec4 r = rects[i]; d = max(d, step(r.x, g.x) * step(g.x, r.y) * step(r.z, g.y) * step(g.y, r.w)); } return d; }
  vec2 wrap(vec2 s){ return mid + mod(s * span - mid, span) - span * 0.5; }`;
class RainFX {
  constructor(scene) {
    this.uni = { time: { value: 0 }, k: { value: 0 }, mid: { value: new THREE.Vector2() }, span: { value: new THREE.Vector2(44, 38) }, rects: { value: Array.from({ length: 10 }, () => new THREE.Vector4()) } };
    const mk = (n, vertexShader, fragmentShader) => {
      const g = new THREE.InstancedBufferGeometry(), base = new THREE.PlaneGeometry(1, 1), seed = new Float32Array(n * 4), R = seeded(n); for (let i = 0; i < seed.length; i++) seed[i] = R();
      g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.uv = base.attributes.uv; g.setAttribute('seed', new THREE.InstancedBufferAttribute(seed, 4)); g.instanceCount = n;
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.uni, vertexShader: RAIN_GLSL + vertexShader, fragmentShader: 'varying float vA; varying vec2 vUv;' + fragmentShader })); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; m.userData.max = n; scene.add(m); return m;
    };
    this.drops = mk(1500, `void main(){ vUv = uv; vec2 g = wrap(seed.xz); float H = 15.0, y = H - mod(seed.y * H + time * (17.0 + seed.w * 6.0), H);
      vec3 q = vec3(g.x + y * 0.13, y, g.y), c = cameraPosition; vec2 seen = (c + (q - c) * c.y / max(0.5, c.y - y)).xz; // the floor this drop would cover on screen
      float on = (1.0 - dry(g)) * (1.0 - dry(seen)) * step(seed.w * 0.98 + 0.01, k); vA = on * smoothstep(15.0, 12.0, y); vec3 p = vec3(g.x + y * 0.13 + position.x * 0.026 + position.y * 0.11, y + position.y * 0.85, g.y);
      gl_Position = on < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    'void main(){ gl_FragColor = vec4(vec3(0.80, 0.89, 1.0), vA * 0.36 * smoothstep(0.0, 0.5, vUv.y) * (1.0 - abs(vUv.x - 0.5) * 2.0)); }');
    this.rings = mk(420, `void main(){ vUv = uv; float c = time * 1.7 + seed.w * 9.0, n = floor(c), u = fract(c); vec2 g = wrap(fract(seed.xz + n * vec2(0.618, 0.367)));
      float on = (1.0 - dry(g)) * step(seed.y, k); vA = on * (1.0 - u); float s = 0.08 + u * 0.4; vec3 p = vec3(g.x + position.x * s, 0.034, g.y - position.y * s);
      gl_Position = on < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    'void main(){ float d = length(vUv - 0.5) * 2.0; float a = smoothstep(0.32, 0.0, abs(d - 0.74)) * vA * 0.6; if (a < 0.01) discard; gl_FragColor = vec4(vec3(0.88, 0.94, 1.0), a); }');
    const b = new Batch(); b.add('umbrella', cachedGeo('brolly', () => new THREE.ConeGeometry(0.66, 0.34, 8, 1, true)), '#ffffff', 0, 0, 0); b.cyl('umbrella', 0.02, 0.02, 1.0, '#6b5145', 0, -0.92, 0); b.sph('umbrella', 0.045, '#fff3c4', 0, 0.18, 0);
    this.brollies = new THREE.InstancedMesh(b.merge('umbrella', 0), MAT.umbrella, 48); this.brollies.count = 0; this.brollies.frustumCulled = false; this.brollies.castShadow = true; for (let i = 0; i < 48; i++) this.brollies.setColorAt(i, _col.set('#ffffff')); scene.add(this.brollies);
  }
  brolly(e, seq, k) {
    const m = this.brollies; if (m.count >= 48) return; const c = Math.cos(e.angle || 0), s = Math.sin(e.angle || 0);
    _e.set(0.05, (e.angle || 0) + 0.3, -0.06, 'YXZ'); _m4.compose(_v3.set(e.x - c * 0.3 + s * 0.12, 1.36 + 0.42 * k, e.z + s * 0.3 + c * 0.12), _q.setFromEuler(_e), _s3.set(0.15 + 0.85 * k, 0.4 + 0.6 * k, 0.15 + 0.85 * k));
    m.setColorAt(m.count, _col.set(['#d8453a', '#2f7fc4', '#f0b030', '#2a9d8f', '#8a5fd3', '#f7efe0'][seq % 6])); m.setMatrixAt(m.count++, _m4);
  }
  update(R, t) {
    const k = Weather.k, on = k > 0.01, U = this.uni; this.drops.visible = this.rings.visible = on; this.brollies.visible = this.brollies.count > 0; this.brollies.instanceMatrix.needsUpdate = true; this.brollies.instanceColor.needsUpdate = true; if (!on) return;
    const few = R.tier === 'low' ? 0.45 : 1; for (const m of [this.drops, this.rings]) m.geometry.instanceCount = Math.round(m.userData.max * few);
    U.time.value = t % 1000; U.k.value = k; U.mid.value.set(R.cx, R.cz + 1); const inn = openRegions.filter(r => r.indoor); U.rects.value.forEach((v, i) => { const r = inn[i]; r ? v.set(r.x0 - 0.1, r.x1 + 0.1, r.z0 - 0.1, r.z1 + 0.1) : v.set(9e3, 9e3, 9e3, 9e3); });
  }
}
const RAIN_TINT = { sun: new THREE.Color('#c3cfdb'), top: new THREE.Color('#6d8094'), hor: new THREE.Color('#a9b6c1'), hs: new THREE.Color('#cfdae6') };
const WET_FLOORS = ['asphalt', 'concrete', 'pavers', 'deck', 'grass', 'dirt'];
let _wetK = -1;
// Grey the daylight and make outdoor ground dark and shiny.
function applyWeather(R) {
  const k = Weather.k, day = 1 - Light.night * 0.85;
  if (k > 0) { for (const c in RAIN_TINT) Light[c].lerp(_col2.copy(RAIN_TINT[c]).multiplyScalar(0.12 + 0.88 * day), k * 0.8); Light.si *= 1 - 0.62 * k; Light.hi *= 1 - 0.1 * k; }
  if (Math.abs(k - _wetK) < 0.004 && R.wetN === _floorMats.size) return; _wetK = k; R.wetN = _floorMats.size;
  for (const [key, m] of _floorMats) { if (!WET_FLOORS.some(s => key.startsWith(s))) continue; if (m.userData.dry === undefined) m.userData.dry = m.roughness; const soft = key.startsWith('grass') || key.startsWith('dirt'); m.roughness = lerp(m.userData.dry, soft ? 0.7 : 0.2, k); m.color.setScalar(1 - (soft ? 0.2 : 0.34) * k); }
}
