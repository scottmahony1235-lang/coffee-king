// ==================== FAST DRAWING ====================
// Everything solid shares one material, so a whole room is one draw call. Each vertex carries the
// number of its finish. [roughness, metalness, rim light, reflection strength]; a negative rim marks
// surfaces that glow: -1 house windows, -2 water, -3 glow, -4 lamps, -5 daylight in window panes.
const FINISHES = {
  matte: [0.86, 0, 0, 1], fabric: [0.95, 0, 0.25, 1], satin: [0.48, 0, 0, 1], gloss: [0.16, 0, 0, 1], metal: [0.24, 0.92, 0, 2.1], toy: [0.6, 0, 0.55, 1], item: [0.4, 0, 0.4, 1], leaf: [0.8, 0, 0.45, 1],
  umbrella: [0.9, 0, 0, 1], glass: [0.04, 0, 0, 1], window: [0.12, 0.1, -1, 1], water: [0.06, 0, -2, 1], glow: [1, 0, -3, 1], lamp: [1, 0, -4, 1], pane: [1, 0, -5, 1]
};
const FINISH_ID = Object.fromEntries(Object.keys(FINISHES).map((k, i) => [k, i])), OWN_DRAW = { leaf: 1, umbrella: 1, glass: 1 }, NO_CAST = { glass: 1, window: 1, water: 1, glow: 1, lamp: 1, pane: 1 };
const FX_UNI = {
  uFin: { value: Object.values(FINISHES).map(v => new THREE.Vector4(...v)) }, uLit: { value: [new THREE.Color(1.7, 1.7, 1.7), new THREE.Color(1, 1, 1), new THREE.Color(1, 1, 1)] }, uWin: { value: 0 }, uWater: { value: new THREE.Color(0x2a9cc4).multiplyScalar(0.18) },
  uSunMap: { value: null }, uSunSize: { value: 1024 }, uEnvCube: { value: null }, uBones: { value: null }
};

// ---- packing ----
// Linear 0..1 to an 8-bit screen colour, which is decoded again in the vertex shader.
const TO_SRGB = (() => { const t = new Uint8Array(8193); for (let i = 0; i < 8193; i++) { const v = i / 8192; t[i] = Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); } return t; })();
const srgb8 = v => TO_SRGB[v <= 0 ? 0 : v >= 1 ? 8192 : (v * 8192 + 0.5) | 0];
// While playing, the camera only ever looks from the south at one angle, so faces that point away from every
// possible view are kept at the back of the list and skipped. These are the corners of that range of angles.
const VIEW_DIRS = [], SUN_DIRS = [];
for (const x of [-1, 1]) for (const y of [-0.25, 0.25]) VIEW_DIRS.push([x, Math.sin(0.9) - y * Math.cos(0.9), Math.cos(0.9) + y * Math.sin(0.9)]);
for (const x of [-0.62, 0.64]) for (const y of [0.7, 1.26]) SUN_DIRS.push([x, y, 0.62]);
// all: the camera is free (title screen, photo mode), so draw every side. eye and sun: what each can see this frame.
const View = { all: true, eye: new THREE.Frustum(), sun: new THREE.Frustum(), frame: 0, sunFrame: -1 };
const _nm = new THREE.Matrix3(), _pb = new THREE.Box3();
// Works out how big each part is and which tile of the floor it belongs to. Long walls get a tile of their own.
function sortParts(list, cell) {
  for (const p of list) { if (!p.geo.boundingBox) p.geo.computeBoundingBox(); _pb.copy(p.geo.boundingBox).applyMatrix4(p.M); const w = _pb.max.x - _pb.min.x, h = _pb.max.y - _pb.min.y, d = _pb.max.z - _pb.min.z; p.big = Math.max(w, h, d); p.tile = !cell || Math.max(w, d) > cell * 1.5 ? -1 : (Math.floor((_pb.min.z + d / 2) / cell) + 512) * 1024 + Math.floor((_pb.min.x + w / 2) / cell) + 512; }
  return cell ? list.sort((a, b) => a.tile - b.tile) : list;
}
// Merges parts into one mesh. list: { geo, col, top, M, fin, ao, bone, cast, only }; only = there just for its shadow.
// still: it never moves or turns, so sides that can't be seen are left out. cell: also skip tiles that are off screen.
function pack(list, { still = false, cell = 0 } = {}) {
  sortParts(list, cell); let nv = 0, ni = 0; for (const p of list) { nv += p.geo.attributes.position.count; ni += p.geo.index ? p.geo.index.count : p.geo.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Int16Array(nv * 4), col = new Uint8Array(nv * 4), I = nv > 65535 ? Uint32Array : Uint16Array, A = new I(ni), B = new I(ni), C = still ? new I(ni * 2) : null, tiles = cell ? [] : null;
  let vo = 0, a = 0, b = 0, c = 0, tile = null;
  for (const p of list) {
    const gp = p.geo.attributes.position, pa = gp.array, na = p.geo.attributes.normal.array, e = p.M.elements, ne = _nm.getNormalMatrix(p.M).elements, ao = p.ao, id = FINISH_ID[p.fin] | (p.bone || 0) << 4 | (p.bone ? 128 : 0), thin = p.fin === 'umbrella'; // thin cloth shows both sides
    const cast = p.cast !== false && !NO_CAST[p.fin] && (!still || p.big > 0.06);
    if (tiles && (!tile || tile.id !== p.tile)) tiles.push(tile = { id: p.tile, box: new THREE.Box3(), a0: a, a1: a, c0: c, c1: c });
    _col.set(p.col); let y0 = 0, yr = 1; if (p.top) { _col2.set(p.top); y0 = p.geo.boundingBox.min.y; yr = p.geo.boundingBox.max.y - y0 || 1; }
    const r = _col.r, g = _col.g, bl = _col.b, dr = _col2.r - r, dg = _col2.g - g, db = _col2.b - bl;
    for (let i = 0; i < gp.count; i++) {
      const x = pa[i * 3], y = pa[i * 3 + 1], z = pa[i * 3 + 2], u = na[i * 3], v = na[i * 3 + 1], w = na[i * 3 + 2], k = (vo + i) * 3, q = (vo + i) * 4;
      pos[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const nx = ne[0] * u + ne[3] * v + ne[6] * w, ny = ne[1] * u + ne[4] * v + ne[7] * w, nz = ne[2] * u + ne[5] * v + ne[8] * w, l = 32767 / (Math.hypot(nx, ny, nz) || 1); nor[q] = Math.round(nx * l); nor[q + 1] = Math.round(ny * l); nor[q + 2] = Math.round(nz * l);
      const f = ao ? 1 - ao * (1 - smooth(-0.02, 0.6, pos[k + 1])) : 1, t = p.top ? (y - y0) / yr : 0; col[q] = srgb8((r + (p.top ? dr * t : 0)) * f); col[q + 1] = srgb8((g + (p.top ? dg * t : 0)) * f); col[q + 2] = srgb8((bl + (p.top ? db * t : 0)) * f); col[q + 3] = id;
    }
    if (tile) tile.box.union(_pb.copy(p.geo.boundingBox).applyMatrix4(p.M));
    const ia = p.geo.index ? p.geo.index.array : null, n = ia ? ia.length : gp.count;
    for (let i = 0; i < n; i += 3) {
      const i0 = vo + (ia ? ia[i] : i), i1 = vo + (ia ? ia[i + 1] : i + 1), i2 = vo + (ia ? ia[i + 2] : i + 2), o = i0 * 3, s = i1 * 3, t = i2 * 3;
      const ax = pos[s] - pos[o], ay = pos[s + 1] - pos[o + 1], az = pos[s + 2] - pos[o + 2], bx = pos[t] - pos[o], by = pos[t + 1] - pos[o + 1], bz = pos[t + 2] - pos[o + 2], fx = ay * bz - az * by, fy = az * bx - ax * bz, fz = ax * by - ay * bx, len = Math.abs(fx) + Math.abs(fy) + Math.abs(fz);
      if (len < 1e-10) continue; // a sliver with no area
      if (!still) { if (cast) { A[a++] = i0; A[a++] = i1; A[a++] = i2; } else { B[b++] = i0; B[b++] = i1; B[b++] = i2; } continue; }
      if (!p.only) { if (thin || VIEW_DIRS.some(d => fx * d[0] + fy * d[1] + fz * d[2] > -1e-5 * len)) { A[a++] = i0; A[a++] = i1; A[a++] = i2; } else { B[b++] = i0; B[b++] = i1; B[b++] = i2; } }
      if (cast && (thin || SUN_DIRS.some(d => fx * d[0] + fy * d[1] + fz * d[2] < 1e-5 * len))) { C[c++] = i0; C[c++] = i1; C[c++] = i2; if (thin) { C[c++] = i0; C[c++] = i2; C[c++] = i1; } } // shadows are drawn from the far sides
    }
    vo += gp.count; if (tile) { tile.a1 = a; tile.c1 = c; }
  }
  const idx = new I(a + b + c); idx.set(A.subarray(0, a), 0); idx.set(B.subarray(0, b), a); if (c) idx.set(C.subarray(0, c), a + b);
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); out.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); out.setIndex(new THREE.BufferAttribute(idx, 1));
  Object.assign(out.userData, { view: still ? a : a + b, all: a + b, castFrom: still ? a + b : 0, cast: still ? c : a, tiles, more: [] }); out.setDrawRange(0, a + b);
  return out;
}
// Chooses what to draw: all of it, or the runs of tiles inside the frustum. three draws the first run, drawMore the others.
function pickRuns(geo, from, to, base, whole, fr) {
  const u = geo.userData, R = geo.drawRange, more = u.more; more.length = 0; R.start = base; R.count = whole; if (!fr || !u.tiles) return;
  let s = -1, e = -1, first = true; R.count = 0;
  for (const t of u.tiles) { const p = t[from], q = t[to]; if (q === p || !fr.intersectsBox(t.box)) continue; if (s >= 0 && p - e < 900) { e = q; continue; } if (s >= 0) { if (first) { R.start = base + s; R.count = e - s; first = false; } else more.push(base + s, e - s); } s = p; e = q; }
  if (s >= 0) { if (first) { R.start = base + s; R.count = e - s; } else more.push(base + s, e - s); }
}
function drawMore(r, geo) { const m = geo.userData.more; if (!m.length) return; const c = r.getContext(), big = geo.index.array.BYTES_PER_ELEMENT === 4; for (let i = 0; i < m.length; i += 2) { c.drawElements(c.TRIANGLES, m[i + 1], big ? c.UNSIGNED_INT : c.UNSIGNED_SHORT, m[i] * (big ? 4 : 2)); r.info.update(m[i + 1], c.TRIANGLES, 1); } }
const settled = o => o.matrixWorld.elements[13] === 0; // a room still rising out of the ground is drawn whole
function rangeView(r, s, cam, geo) { const u = geo.userData; if (View.all) pickRuns(geo, 0, 0, 0, u.all); else pickRuns(geo, 'a0', 'a1', 0, u.view, settled(this) && View.eye); }
function rangeCast(r, o, cam, sun, geo) {
  if (View.sunFrame !== View.frame) { View.sunFrame = View.frame; View.sun.setFromProjectionMatrix(_m4.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse)); }
  const u = geo.userData; pickRuns(geo, 'c0', 'c1', u.castFrom, u.cast, settled(this) && View.sun);
}
function moreView(r, s, cam, geo) { drawMore(r, geo); }
function moreCast(r, o, cam, sun, geo) { drawMore(r, geo); }
function solidMesh(geo, mat, cast = true, receive = true) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = cast && geo.userData.cast > 0; m.receiveShadow = receive; m.customDepthMaterial = DEPTH.plain; m.onBeforeRender = rangeView; m.onAfterRender = moreView; m.onBeforeShadow = rangeCast; m.onAfterShadow = moreCast; return m;
}
// ---- shaders ----
function editChunk(name, from, to) { const C = THREE.ShaderChunk; if (!C[name].includes(from)) throw new Error('Shader part not found: ' + name); C[name] = C[name].replace(from, to); }
let _shadersReady = false;
function speedUpShaders() {
  if (_shadersReady) return; _shadersReady = true;
  // The same soft edge as before (a 3 x 3 box, blended between texels) from 4 filtered reads instead of 16 plain ones.
  editChunk('shadowmap_pars_fragment', 'float texture2DCompare(', `uniform highp sampler2DShadow uSunMap; uniform float uSunSize;
    float sunShadow( vec4 c ) {
      vec3 p = c.xyz; p.z -= 0.0005; if ( p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0 || p.z > 1.0 ) return 1.0;
      vec2 t = p.xy * uSunSize + 0.5, f = fract( t ), k = t - f, wa = 2.0 - f, wb = 1.0 + f, a = ( k - 1.5 + 1.0 / wa ) / uSunSize, b = ( k + 0.5 + f / wb ) / uSunSize;
      return ( textureLod( uSunMap, vec3( a, p.z ), 0.0 ) * wa.x * wa.y + textureLod( uSunMap, vec3( b.x, a.y, p.z ), 0.0 ) * wb.x * wa.y + textureLod( uSunMap, vec3( a.x, b.y, p.z ), 0.0 ) * wa.x * wb.y + textureLod( uSunMap, vec3( b, p.z ), 0.0 ) * wb.x * wb.y ) / 9.0;
    }
    float texture2DCompare(`);
  THREE.ShaderChunk.common = '#ifndef ENV_K\n#define ENV_K 1.0\n#define TAKES_SHADOW true\n#endif\n' + THREE.ShaderChunk.common;
  const L = THREE.ShaderChunk.lights_fragment_begin, cut = L.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'), end = L.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )'), RE = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  let sun = L.slice(cut, end); const read = sun.match(/directLight\.color \*= \( directLight\.visible[^;]+;/)[0];
  sun = sun.replace(read, 'if ( directLight.visible && receiveShadow && TAKES_SHADOW ) directLight.color *= sunShadow( vDirectionalShadowCoord[ i ] );').replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.visible = dot( geometryNormal, directLight.direction ) > 0.0;').replace(RE, 'if ( directLight.visible ) { ' + RE + ' }');
  THREE.ShaderChunk.lights_fragment_begin = L.slice(0, cut) + sun + L.slice(end);
  // the evening lamp costs nothing while it is off
  editChunk('lights_fragment_begin', 'getPointLightInfo( pointLight, geometryPosition, directLight );', 'if ( pointLight.color.r > 0.0 ) {\n getPointLightInfo( pointLight, geometryPosition, directLight );'); editChunk('lights_fragment_begin', RE, RE + '\n } ;');
  // reflections: one read of a ready-blurred cube map instead of up to four of three's packed atlas
  editChunk('envmap_physical_pars_fragment', '#ifdef USE_ENVMAP', `#ifdef USE_ENVMAP
    uniform samplerCube uEnvCube; float envLevel( float r ) { return r < 0.21 ? log2( max( r, 0.0525 ) / 0.0525 ) : 2.0 + 1.3325 * log2( r / 0.21 ); }`);
  editChunk('envmap_physical_pars_fragment', 'textureCubeUV( envMap, worldNormal, 1.0 )', 'textureLod( uEnvCube, worldNormal, 5.0 )'); editChunk('envmap_physical_pars_fragment', 'return PI * envMapColor.rgb * envMapIntensity;', 'return PI * envMapColor.rgb * envMapIntensity * ENV_K;');
  editChunk('envmap_physical_pars_fragment', 'textureCubeUV( envMap, reflectVec, roughness )', 'textureLod( uEnvCube, reflectVec, envLevel( roughness ) )'); editChunk('envmap_physical_pars_fragment', 'return envMapColor.rgb * envMapIntensity;', 'return envMapColor.rgb * envMapIntensity * ENV_K;');
  // every lit material needs the shared sun map and cube
  THREE.MeshStandardMaterial.prototype.onBeforeCompile = function (s) { for (const k of ['uSunMap', 'uSunSize', 'uEnvCube']) s.uniforms[k] = FX_UNI[k]; };
}
const BONE_GLSL = `uniform highp sampler2D uBones;
  mat4 boneAt( int b, int row ) { vec4 x = texelFetch( uBones, ivec2( b * 3, row ), 0 ), y = texelFetch( uBones, ivec2( b * 3 + 1, row ), 0 ), z = texelFetch( uBones, ivec2( b * 3 + 2, row ), 0 ); return mat4( x.x, y.x, z.x, 0.0, x.y, y.y, z.y, 0.0, x.z, y.z, z.z, 0.0, x.w, y.w, z.w, 1.0 ); }\n`;
const BONE_PLACE = 'vec4 worldPosition = bone * vec4( transformed, 1.0 ); vec4 mvPosition = viewMatrix * worldPosition; gl_Position = projectionMatrix * mvPosition;';
// Turns a standard material into one that reads its finish from the vertices.
function finishMaterial(extra = {}, { people = false, see = false } = {}) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 1, metalness: 0 }, extra));
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, FX_UNI); if (see) s.uniforms.uSee = seeThrough;
    s.vertexShader = (people ? BONE_GLSL : '') + 'uniform vec4 uFin[15]; varying vec4 vFin;\n' + s.vertexShader.replace('#include <color_vertex>', `int fin = int( color.a * 255.0 + 0.5 ); vFin = uFin[ fin & 15 ]; if ( fin > 127 ) vFin.w = -vFin.w;
      vColor = vec4( mix( color.rgb / 12.92, pow( ( color.rgb + 0.055 ) / 1.055, vec3( 2.4 ) ), step( 0.04045, color.rgb ) ), 1.0 );
      #ifdef USE_INSTANCING_COLOR
        vColor.rgb *= instanceColor.rgb;
      #endif
      ${people ? 'mat4 bone = boneAt( ( fin >> 4 ) & 7, int( modelMatrix[ 3 ].x + 0.5 ) );' : ''}`);
    if (people) s.vertexShader = s.vertexShader.replace('#include <defaultnormal_vertex>', 'mat3 bm = mat3( bone ); vec3 transformedNormal = mat3( viewMatrix ) * ( bm * ( objectNormal / vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) ) ) );').replace('#include <project_vertex>', BONE_PLACE).replace('#include <worldpos_vertex>', '');
    s.fragmentShader = '#define ENV_K abs( vFin.w )\n#define TAKES_SHADOW ( vFin.w > 0.0 )\nvarying vec4 vFin; uniform vec3 uLit[3]; uniform float uWin; uniform vec3 uWater;\n' + (see ? 'uniform vec4 uSee;\n' : '') + s.fragmentShader
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vFin.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFin.y;')
      .replace('#include <emissivemap_fragment>', 'if ( vFin.z < -0.5 ) { if ( vFin.z > -1.5 ) totalEmissiveRadiance += mix( vec3( 1.0, 0.62, 0.26 ), vColor.rgb, 0.25 ) * step( 0.42, vColor.r ) * uWin; else if ( vFin.z > -2.5 ) totalEmissiveRadiance += uWater; }')
      .replace('#include <opaque_fragment>', `if ( vFin.z > 0.0 ) { float rimK = pow( 1.0 - saturate( dot( normalize( vViewPosition ), normal ) ), 3.2 ); outgoingLight += ( diffuseColor.rgb * 0.7 + 0.12 ) * rimK * vFin.z; }
        else if ( vFin.z < -2.5 ) outgoingLight = diffuseColor.rgb * uLit[ int( 0.5 - vFin.z ) - 3 ];\n#include <opaque_fragment>`);
    if (see) s.fragmentShader = s.fragmentShader.replace('void main() {', 'void main() {\n  float seeD = distance(gl_FragCoord.xy, uSee.xy) / max(1.0, uSee.z); if (seeD < 1.0 && gl_FragCoord.z < uSee.w && fract(dot(floor(gl_FragCoord.xy), vec2(0.5, 0.25))) * 0.9 + 0.12 > seeD * seeD) discard;');
  };
  m.customProgramCacheKey = () => 'finish' + (people ? 'P' : '') + (see ? 'S' : ''); return m;
}
const DEPTH = {};
// Shadows only need depth, so nothing is written but depth.
function makeDepthMaterials() {
  const mk = people => { const m = new THREE.MeshDepthMaterial(); m.colorWrite = false; m.onBeforeCompile = s => { s.fragmentShader = 'void main() {}'; if (people) { s.uniforms.uBones = FX_UNI.uBones; s.vertexShader = 'attribute vec4 color;\n' + BONE_GLSL + s.vertexShader.replace('#include <project_vertex>', 'mat4 bone = boneAt( ( int( color.a * 255.0 + 0.5 ) >> 4 ) & 7, int( modelMatrix[ 3 ].x + 0.5 ) ); ' + BONE_PLACE); } }; m.customProgramCacheKey = () => 'depth' + (people ? 'P' : ''); return m; };
  DEPTH.plain = mk(false); DEPTH.many = mk(false); DEPTH.people = mk(true);
}
// A depth texture the graphics card can compare and smooth by itself.
function makeSunMap(sun, size) {
  const sh = sun.shadow; if (sh.map) { sh.map.depthTexture.dispose(); sh.map.dispose(); } sh.mapSize.set(size, size);
  const rt = sh.map = new THREE.WebGLRenderTarget(size, size), d = rt.depthTexture = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; FX_UNI.uSunMap.value = d; FX_UNI.uSunSize.value = size; return rt;
}
// Unrolls three's reflection atlas into a real cube map, one blur level per mip.
function makeEnvCube(gl, atlas) {
  const N = 256, LEVELS = 6, H = atlas.image.height, maxMip = Math.log2(H) - 2, rt = new THREE.WebGLCubeRenderTarget(N, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false });
  for (let i = 0; i <= Math.log2(N); i++) rt.texture.mipmaps.push({}); // the full set, or the card refuses to read it
  const mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, defines: { ENVMAP_TYPE_CUBE_UV: 1, CUBEUV_TEXEL_WIDTH: 1 / (3 * Math.max(2 ** maxMip, 112)), CUBEUV_TEXEL_HEIGHT: 1 / H, CUBEUV_MAX_MIP: maxMip.toFixed(1) }, uniforms: { envMap: { value: atlas }, face: { value: 0 }, rough: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 vP; uniform sampler2D envMap; uniform int face; uniform float rough;\n#include <common>\n#include <cube_uv_reflection_fragment>
      void main(){ float s = vP.x, t = vP.y; vec3 d = face == 0 ? vec3(1.0, -t, -s) : face == 1 ? vec3(-1.0, -t, s) : face == 2 ? vec3(s, 1.0, t) : face == 3 ? vec3(s, -1.0, -t) : face == 4 ? vec3(s, -t, 1.0) : vec3(-s, -t, -1.0); gl_FragColor = vec4(textureCubeUV(envMap, normalize(d), rough).rgb, 1.0); }` });
  const sc = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; sc.add(q);
  for (let l = 0; l < LEVELS; l++) { mat.uniforms.rough.value = l < 2 ? 0.0525 * 2 ** l : 0.21 * 2 ** ((l - 2) / 1.3325); if (l === LEVELS - 1) mat.uniforms.rough.value = 1; rt.viewport.set(0, 0, N >> l, N >> l); for (let f = 0; f < 6; f++) { mat.uniforms.face.value = f; gl.setRenderTarget(rt, f, l); gl.render(sc, cam); } }
  gl.setRenderTarget(null); mat.dispose(); q.geometry.dispose(); FX_UNI.uEnvCube.value = rt.texture;
}

// Sends only the part of a list that is in use.
function sendUsed(attr, n) { attr.clearUpdateRanges(); if (n) { attr.addUpdateRange(0, n); attr.needsUpdate = true; } }

// ---- people ----
// Each person is one mesh with seven moving parts. The parts' positions live in one small texture, a row per person.
const PARTS = ['body', 'head', 'eyes', 'armL', 'armR', 'legL', 'legR'];
const Bones = {
  rows: 128, free: [], data: null, tex: null,
  init() { this.data = new Float32Array(21 * 4 * this.rows); this.tex = FX_UNI.uBones.value = new THREE.DataTexture(this.data, 21, this.rows, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true; this.free = Array.from({ length: this.rows }, (_, i) => this.rows - 1 - i); },
  write(row, rig) { rig.updateMatrixWorld(true); let o = row * 84; for (const k of PARTS) { const e = rig.userData[k].matrixWorld.elements, d = this.data; for (let r = 0; r < 3; r++) { d[o++] = e[r]; d[o++] = e[r + 4]; d[o++] = e[r + 8]; d[o++] = e[r + 12]; } } }
};
