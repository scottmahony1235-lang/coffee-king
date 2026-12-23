// ==================== BUILDING SHELL ====================
const WALL_H = 3.05, TALL = { n: 1, w: 1 }, FACE = { n: 0, w: Math.PI / 2, s: Math.PI, e: -Math.PI / 2 };
const _floorMats = new Map();
function floorMat(style, a, b) {
  const key = style + a + b; let m = _floorMats.get(key);
  if (!m) { m = new THREE.MeshStandardMaterial({ map: floorTex(style, a, b), roughness: { checker: 0.28, terrazzo: 0.3, talavera: 0.4, planks: 0.5, parquet: 0.42, grass: 1, asphalt: 0.95, dirt: 1, concrete: 0.9 }[style] || 0.8 }); _floorMats.set(key, m); }
  return m;
}
function flat(parent, x0, x1, z0, z1, y, mat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0]), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([x0 / 4, -z1 / 4, x1 / 4, -z1 / 4, x1 / 4, -z0 / 4, x0 / 4, -z0 / 4]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const m = new THREE.Mesh(g, mat); m.userData.own = true; m.receiveShadow = true; parent.add(m); return m;
}
function regionFloor(r, th) {
  const main = SHOP_LOOKS[saveData.currentShop].floor, dark = c => mixHex(c, '#3a2015', 0.28);
  switch (r.id) {
    case 'hall': case 'bakery': return floorMat(main, th.floorA, th.floorB);
    case 'patio': return floorMat('pavers', th.patioA, th.patioB);
    case 'sunroom': return floorMat('talavera', mixHex(th.patioA, '#ffffff', 0.35), th.accent);
    case 'garden': return floorMat('deck', '#b98a5a', '#a67645');
    case 'vip': case 'exec': return floorMat('parquet', mixHex(th.vipA, '#c98a5a', 0.22), th.vipB);
    case 'roastery': return floorMat('planks', dark(th.floorA), dark(th.floorB));
    case 'dessert': return floorMat('checker', '#fff3f2', mixHex(th.accent, '#ffe9ea', 0.72));
    case 'merch': return floorMat('terrazzo', mixHex(th.floorA, '#ffffff', 0.3), th.accent);
    case 'courier': return floorMat('asphalt', '#6d7076', '#5b5e64');
    default: return floorMat('concrete', '#c9c2b6', '#b5ada0');
  }
}

function drawPoster(g, W, H, k, a, gold) {
  g.fillStyle = k === 1 ? '#fff3dc' : k === 2 ? mixHex(a, '#1c1420', 0.3) : '#f7e3c4'; g.fillRect(0, 0, W, H); g.lineCap = 'round';
  if (k === 0) { g.fillStyle = gold; g.beginPath(); g.arc(W / 2, H * 0.4, W * 0.3, 0, TAU); g.fill(); g.fillStyle = a; g.fillRect(0, H * 0.58, W, H * 0.42); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(W * 0.3, H * 0.42); g.lineTo(W * 0.7, H * 0.42); g.quadraticCurveTo(W * 0.68, H * 0.7, W * 0.5, H * 0.7); g.quadraticCurveTo(W * 0.32, H * 0.7, W * 0.3, H * 0.42); g.fill(); g.strokeStyle = '#fffaf0'; g.lineWidth = 12; g.beginPath(); g.arc(W * 0.71, H * 0.51, W * 0.07, -1.4, 1.4); g.stroke(); }
  else if (k === 1) { for (const [x, y, r] of [[0.32, 0.34, 0.5], [0.66, 0.5, -0.5], [0.36, 0.68, 0.9]]) { g.save(); g.translate(W * x, H * y); g.rotate(r); g.fillStyle = '#5a3018'; g.beginPath(); g.ellipse(0, 0, W * 0.13, W * 0.19, 0, 0, TAU); g.fill(); g.strokeStyle = '#fff3dc'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, -W * 0.16); g.bezierCurveTo(W * 0.08, -W * 0.05, -W * 0.08, W * 0.05, 0, W * 0.16); g.stroke(); g.restore(); } }
  else { g.fillStyle = gold; const c = W / 2, y = H * 0.56; g.beginPath(); g.moveTo(c - W * 0.28, y); g.lineTo(c - W * 0.34, y - H * 0.24); g.lineTo(c - W * 0.14, y - H * 0.11); g.lineTo(c, y - H * 0.29); g.lineTo(c + W * 0.14, y - H * 0.11); g.lineTo(c + W * 0.34, y - H * 0.24); g.lineTo(c + W * 0.28, y); g.closePath(); g.fill(); g.fillRect(c - W * 0.28, y + 10, W * 0.56, H * 0.05); }
}
function drawMenu(g, W, H, shop, a, gold) {
  g.fillStyle = '#23211f'; g.fillRect(0, 0, W, H); const R = seeded(9); g.globalAlpha = 0.05; g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) g.fillRect(R() * W, R() * H, R() * 90, 3); g.globalAlpha = 1;
  g.textAlign = 'center'; g.fillStyle = gold; g.font = `600 ${H * 0.17}px Fredoka, sans-serif`; g.fillText('Menu', W / 2, H * 0.22); g.strokeStyle = gold; g.lineWidth = 3; g.beginPath(); g.moveTo(W * 0.3, H * 0.28); g.lineTo(W * 0.7, H * 0.28); g.stroke();
  g.font = `500 ${H * 0.115}px Fredoka, sans-serif`; [shop.primaryName, shop.secondaryName, shop.specialtyName].forEach((n, i) => { const y = H * (0.46 + i * 0.19); g.textAlign = 'left'; g.fillStyle = '#fff6e4'; g.fillText(n, W * 0.09, y, W * 0.66); g.textAlign = 'right'; g.fillStyle = gold; g.fillText('$' + [shop.prices.primary, shop.prices.secondary, shop.prices.specialty][i], W * 0.92, y); });
}
function drawNeon(g, W, H, text, col) {
  let s = H * 0.56; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `600 ${s}px Fredoka, sans-serif`; const w = g.measureText(text).width; if (w > W * 0.88) { s *= W * 0.88 / w; g.font = `600 ${s}px Fredoka, sans-serif`; }
  g.shadowColor = col; g.strokeStyle = col; for (const [b, lw] of [[H * 0.2, s * 0.05], [H * 0.09, s * 0.09]]) { g.shadowBlur = b; g.lineWidth = lw; g.strokeText(text, W / 2, H * 0.53); }
  g.shadowBlur = 0; g.fillStyle = '#fffdf2'; g.fillText(text, W / 2, H * 0.53); g.strokeStyle = col; g.lineWidth = s * 0.035; g.strokeText(text, W / 2, H * 0.53);
}

function tallWall(b, len, th, slots) {
  const wall = th.wallColor, trim = th.wallTrim;
  b.box('matte', len + 0.22, WALL_H, 0.24, 0.03, tint(wall, -0.05), 0, 0, 0, { top: wall });
  b.box('satin', len, 0.98, 0.06, 0.015, trim, 0, 0.02, 0.13);
  const n = Math.max(1, Math.round(len / 0.95)); for (let i = 0; i < n; i++) b.box('satin', len / n - 0.16, 0.62, 0.04, 0.015, tint(trim, 0.1), -len / 2 + (i + 0.5) * len / n, 0.22, 0.155);
  b.box('satin', len, 0.14, 0.1, 0.02, tint(trim, -0.25), 0, 0, 0.14); b.box('satin', len, 0.07, 0.14, 0.02, tint(trim, 0.18), 0, 0.98, 0.14);
  b.box('satin', len + 0.24, 0.16, 0.42, 0.04, trim, 0, WALL_H - 0.02, 0.02); b.box('metal', len + 0.1, 0.035, 0.06, 0.012, th.gold, 0, WALL_H - 0.1, 0.15);
  for (const [x, kind] of slots) {
    if (kind === 'window') {
      b.box('satin', 1.92, 1.42, 0.14, 0.03, '#fff8ea', x, 1.3, 0.1); b.box('pane', 1.66, 1.16, 0.03, 0.01, '#d9efff', x, 1.43, 0.17); b.box('satin', 0.06, 1.16, 0.05, 0.015, '#fff8ea', x, 1.43, 0.18); b.box('satin', 1.66, 0.06, 0.05, 0.015, '#fff8ea', x, 1.98, 0.18);
      b.box('satin', 2.06, 0.08, 0.3, 0.03, '#ffffff', x, 1.24, 0.2); for (const s of [-1, 1]) b.box('fabric', 0.24, 1.3, 0.09, 0.04, tint(th.accent, 0.12), x + s * 0.94, 1.36, 0.2, { rz: s * 0.04 });
      b.cyl('satin', 0.1, 0.075, 0.14, '#c9754a', x + 0.55, 1.32, 0.24); for (let i = 0; i < 5; i++) b.sph('leaf', 0.08, '#4c9a4c', x + 0.55 + Math.cos(i * 1.3) * 0.07, 1.52 + (i % 2) * 0.06, 0.24 + Math.sin(i * 1.3) * 0.05, { top: '#9ad46e' });
    } else if (kind === 'shelf') {
      for (const y of [1.42, 1.96]) { b.box('satin', 1.8, 0.055, 0.34, 0.02, '#7a4a28', x, y, 0.28); for (let i = 0; i < 6; i++) { const q = x - 0.7 + i * 0.28, k = (i + (y > 1.6 ? 1 : 0)) % 4; if (k === 0) { b.cyl('glass', 0.085, 0.085, 0.22, '#ffffff', q, y + 0.055, 0.3); b.cyl('matte', 0.07, 0.07, 0.15, '#4a2612', q, y + 0.06, 0.3); b.cyl('metal', 0.088, 0.088, 0.03, BRASS, q, y + 0.27, 0.3); } else if (k === 1) b.cyl('gloss', 0.075, 0.06, 0.13, i % 2 ? th.accent : '#fff6e2', q, y + 0.055, 0.3); else if (k === 2) b.box('satin', 0.16, 0.24, 0.12, 0.02, tint(trim, 0.2), q, y + 0.055, 0.3); else { b.cyl('satin', 0.07, 0.055, 0.1, '#f3e6d2', q, y + 0.055, 0.3); b.sph('leaf', 0.1, '#4c9a4c', q, y + 0.23, 0.3, { top: '#9ad46e' }); } } }
    } else if (kind === 'lamp') { b.cyl('metal', 0.05, 0.05, 0.24, BRASS, x, 1.86, 0.2, { rx: Math.PI / 2 }); b.cyl('metal', 0.09, 0.17, 0.16, BRASS, x, 1.98, 0.34); b.sph('lamp', 0.09, '#ffd99a', x, 1.96, 0.34); }
    else { const [w, h] = kind === 'menu' ? [1.9, 1.24] : kind === 'sign' ? [4.5, 1.16] : [0.96, 1.24]; if (kind === 'sign') { b.box('metal', w + 0.16, h + 0.16, 0.1, 0.04, th.gold, x, 1.38, 0.14); b.box('satin', w, h, 0.1, 0.03, '#33180f', x, 1.46, 0.17); } else b.box('satin', w + 0.14, h + 0.14, 0.07, 0.02, kind === 'menu' ? '#6b4327' : '#e8bb52', x, 1.36, 0.14); }
  }
}
function lowWall(b, len, th) {
  b.box('matte', len + 0.2, 0.8, 0.22, 0.02, th.wallColor, 0, 0, 0); for (const s of [-1, 1]) { b.box('satin', len, 0.62, 0.04, 0.012, th.wallTrim, 0, 0.06, s * 0.12); const n = Math.max(1, Math.round(len / 0.95)); for (let i = 0; i < n; i++) b.box('satin', len / n - 0.18, 0.36, 0.03, 0.012, tint(th.wallTrim, 0.12), -len / 2 + (i + 0.5) * len / n, 0.18, s * 0.14); }
  b.box('satin', len + 0.26, 0.09, 0.36, 0.03, '#8a5833', 0, 0.79, 0); b.box('metal', len + 0.1, 0.02, 0.38, 0.008, th.gold, 0, 0.8, 0);
  const cols = ['#ff7a94', '#ffd05a', '#ffffff', th.accent]; for (let i = 0, n = Math.floor(len / 3.4); i < n; i++) { const x = -len / 2 + (i + 0.5) * len / n; b.box('satin', 1.1, 0.16, 0.24, 0.03, tint(th.wallTrim, 0.2), x, 0.88, 0); for (let k = 0; k < 7; k++) { b.sph('leaf', 0.12, '#3f8f4a', x - 0.45 + k * 0.15, 1.07 + (k % 2) * 0.04, (k % 3 - 1) * 0.05, { top: '#8fd06a' }); if (k % 2) b.sph('leaf', 0.055, cols[(k + i) % 4], x - 0.45 + k * 0.15, 1.19, 0.03); } }
}
function hedge(b, len, th, seed) {
  b.box('satin', len + 0.1, 0.34, 0.5, 0.04, '#f1e7d6', 0, 0, 0, { top: '#fffaf0' }); b.box('satin', len + 0.14, 0.05, 0.54, 0.02, '#8a5833', 0, 0.32, 0);
  const n = Math.max(2, Math.round(len / 0.5)), cols = ['#ff8fae', '#ffd36a', '#ffffff', '#b99af0'];
  for (let i = 0; i < n; i++) { const x = -len / 2 + (i + 0.5) * len / n; b.add('leaf', blobGeo((i + seed) % 6), '#3a7a3e', x, 0.55, 0, { s: [0.36, 0.32, 0.3], ry: i * 1.9, top: '#8cc65c' }); if ((i + seed) % 3 === 0) b.sph('leaf', 0.06, cols[(i + seed) % 4], x, 0.84, 0.1); }
}
// Posts with sagging bulbs between them, from a to b along x.
function stringLights(b, len, th, h = 2.75) {
  const n = Math.max(1, Math.round(len / 4)), cols = th.holidayLights || ['#ffd99a', '#ffe9bf'], step = len / n;
  for (let i = 0; i <= n; i++) { const x = -len / 2 + i * step; b.cyl('satin', 0.045, 0.06, h, '#5a3822', x, 0, 0, { seg: 8 }); b.sph('metal', 0.075, th.gold, x, h + 0.03, 0); }
  for (let i = 0; i < n; i++) for (let k = 1; k < 9; k++) { const u = k / 9, x = -len / 2 + (i + u) * step, y = h - 0.05 - Math.sin(u * Math.PI) * 0.42; b.sph('lamp', 0.062, cols[(k + i) % cols.length], x, y - 0.06, 0, { seg: 8, s: [1, 1.3, 1] }); b.box('matte', step / 9 + 0.02, 0.018, 0.018, 0.004, '#3a2c22', x - step / 18, y + 0.02, 0, { rz: -Math.cos((u - 0.055) * Math.PI) * 0.33 }); }
}

function buildRegion(r, th, signSeg, ren) {
  const g = new THREE.Group(), b = new Batch(), D = new Decals(), lights = th.holidayLights;
  flat(g, r.x0, r.x1, r.z0, r.z1, 0, regionFloor(r, th));
  const edge = r.indoor ? tint(th.counterColor, 0.05) : '#d9ccb6', cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
  for (const [w, d, x, z] of [[r.x1 - r.x0, 0.12, cx, r.z0 + 0.06], [r.x1 - r.x0, 0.12, cx, r.z1 - 0.06], [0.12, r.z1 - r.z0, r.x0 + 0.06, cz], [0.12, r.z1 - r.z0, r.x1 - 0.06, cz]]) b.box('satin', w, 0.014, d, 0.005, edge, x, 0, z);
  wallSegs.filter(s => s.region === r).forEach((s, si) => {
    for (const [p, q] of s.solid) {
      const len = q - p, mid = (p + q) / 2, x = s.horiz ? mid : s.line, z = s.horiz ? s.line : mid, flip = s.side === 's' || s.side === 'w';
      b.at(x, 0, z, FACE[s.side], w => {
        if (r.indoor && TALL[s.side] && s.b - s.a > 2.4) {
          const n = Math.max(1, Math.floor(len / 3.2)), slots = [];
          for (let i = 0; i < n; i++) {
            let kind = ['window', 'poster', 'window', 'shelf'][(i + si) % 4]; const sx = -len / 2 + (i + 0.5) * len / n;
            if (s === signSeg && i === Math.floor(n / 2)) kind = 'sign'; else if (s === signSeg && i === Math.floor(n / 2) + 2) kind = 'menu'; else if (r.id === 'dessert' && kind === 'poster') kind = 'menu'; if (len / n < 2.4 && kind !== 'sign') kind = 'poster';
            slots.push([sx, kind]); if (i && !(s === signSeg && (i === Math.floor(n / 2) || i === Math.floor(n / 2) + 1))) slots.push([-len / 2 + i * len / n, 'lamp']);
            const put = (tex, tw, h, y, neon) => { const c = Math.cos(FACE[s.side]), sn = Math.sin(FACE[s.side]), dz = neon ? 0.24 : 0.182; ren.sticker(g, tex, tw, h, x + sx * c + dz * sn, y, z - sx * sn + dz * c, FACE[s.side], neon); };
            if (kind === 'poster') { const k = (i + si + r.id.length) % 3; put(textTex(`post${k}${th.accent}${th.gold}`, 256, 332, (q2, W, H) => drawPoster(q2, W, H, k, th.accent, th.gold)), 0.96, 1.24, 1.98); }
            if (kind === 'menu') put(textTex(`menu${saveData.currentShop}`, 512, 334, (q2, W, H) => drawMenu(q2, W, H, SHOPS[saveData.currentShop], th.accent, '#ffcf6a')), 1.9, 1.24, 1.98);
            if (kind === 'sign') put(textTex(`neon${saveData.currentShop}${th.gold}`, 1024, 256, (q2, W, H) => drawNeon(q2, W, H, SHOPS[saveData.currentShop].name, th.gold)), 4.6, 1.15, 2.04, true);
          }
          tallWall(w, len, th, slots); if (lights) for (let i = 0, m = Math.floor(len / 0.42); i < m; i++) w.sph('lamp', 0.06, lights[i % lights.length], -len / 2 + (i + 0.5) * len / m, WALL_H - 0.2 - Math.abs(Math.sin(i * 0.52)) * 0.16, 0.26, { seg: 8, s: [1, 1.35, 1] });
          D.add(x + (s.side === 'w' ? 0.5 : 0), z + (s.side === 'n' ? 0.5 : 0), s.horiz ? len : 1.5, s.horiz ? 1.5 : len, 0.32);
        } else if (r.indoor) lowWall(w, len, th);
        else if (r.id === 'courier') { for (let i = 0, m = Math.max(2, Math.round(len / 1.6)); i < m; i++) { const lx = -len / 2 + (i + 0.5) * len / m; w.cyl('satin', 0.11, 0.13, 0.72, '#3a4148', lx, 0, 0); w.cyl('glow', 0.112, 0.112, 0.08, '#d99a22', lx, 0.5, 0); } }
        else { hedge(w, len, th, si * 3 + r.id.length); if (len > 3) stringLights(w, len, th); }
      });
    }
  });
  if (r.indoor) for (const [x, z, h] of [[r.x0, r.z0, WALL_H + 0.12], [r.x1, r.z0, WALL_H + 0.12], [r.x0, r.z1, 1.0], [r.x1, r.z1, 1.0]]) {
    if (!wallSegs.some(s => s.region.indoor && (s.horiz ? Math.abs(s.line - z) < 0.1 && x > s.a - 0.1 && x < s.b + 0.1 : Math.abs(s.line - x) < 0.1 && z > s.a - 0.1 && z < s.b + 0.1))) continue;
    b.box('satin', 0.46, h, 0.46, 0.04, tint(th.wallTrim, -0.08), x, 0, z, { top: tint(th.wallTrim, 0.1) }); b.box('metal', 0.54, 0.07, 0.54, 0.02, th.gold, x, h - 0.05, z); if (h < 2) { b.cyl('metal', 0.06, 0.08, 0.12, th.gold, x, h, z); b.sph('lamp', 0.17, '#ffe0a4', x, h + 0.26, z); }
  }
  // rugs and doormats
  if (r.id === 'hall') { b.box('fabric', 3.0, 0.02, 1.3, 0.008, th.wallTrim, 1.9, 0, 8.1); b.box('fabric', 2.7, 0.026, 1.0, 0.008, tint(th.wallTrim, 0.25), 1.9, 0, 8.1); }
  if (r.id === 'vip') { b.cyl('fabric', 2.5, 2.5, 0.02, th.gold, 0.4, 0, -11.9, { seg: 40, bev: 0.005 }); b.cyl('fabric', 2.3, 2.3, 0.026, '#8f2a44', 0.4, 0, -11.9, { seg: 40, bev: 0.005 }); b.cyl('fabric', 1.4, 1.4, 0.03, '#a63a56', 0.4, 0, -11.9, { seg: 40, bev: 0.005 }); }
  if (r.id === 'exec') { b.box('fabric', 14, 0.02, 1.5, 0.008, th.gold, -1, 0, -19.4); b.box('fabric', 13.8, 0.026, 1.3, 0.008, '#8f2a44', -1, 0, -19.4); }
  if (r.id === 'garden') { for (const [x, z, s] of [[-22.1, 9.9, 1.1], [-22.2, 17.6, 1.2], [-12.4, 17.7, 0.9]]) plant(b, x, z, s * 1.15, '#c9754a', x + z); tree(b, -16.6, 17.4, 0.62, 3, true); }
  if (r.id === 'roastery') for (let i = 0; i < 5; i++) b.add('matte', cachedGeo('sack', () => new THREE.SphereGeometry(0.42, 14, 10)), i % 2 ? '#c9a878' : '#b8946a', -34.2 + (i % 3) * 0.1, 0.32 + (i > 2 ? 0.5 : 0), 0.4 + (i % 3) * 0.82, { s: [0.9, 0.85, 1] });
  if (r.id === 'delivery') [[-22.2, -10.0], [-22.2, -10.7], [-22.3, -17.0], [-21.6, -17.1]].forEach(([x, z], i) => { parcel(b, x, 0, z, 1.25, i); if (i % 2) parcel(b, x, 0.46, z, 0.95, i + 1); });
  if (r.id === 'hall' || r.id === 'bakery') { plant(b, r.x0 + 0.75, r.z0 + 0.75, 1.2, tint(th.accent, 0.12), 2); D.add(r.x0 + 0.75, r.z0 + 0.75, 1.5, 1.5, 0.5); }
  if (r.id === 'dessert' || r.id === 'merch') plant(b, r.x1 - 0.8, r.z0 + 0.8, 1.15, '#fff4e6', 4);
  return { g, b, D, r };
}

// ==================== PROPS PLACED BY PADS ====================
const DEFAULT_ITEMS = ['primary1', 'reg1', 'table1', 'table2', 'trash'];
const ITEM_SHADOW = { bagRack: [1.9, 1.1], tipJar: [1.3, 1.3], pastryCounter: [3, 1.9], plantDecor: [1.5, 1.1], loungeBench: [2.9, 1.4], fountain: [3, 3], sunroomFountain: [4.3, 4.3], chandelier: null, grandChandelier2: null, vipPrestigeStatue: [2.2, 2.2], empireCrownPad: [3.4, 3.4], roasteryBaristaPad2: [2.8, 2.8] };
function itemModel(id, th) {
  const s = world.stations.find(q => q.id === id); if (s) return { x: s.x, z: s.z, sh: [s.w + 0.7, s.d + 0.7], fn: b => { counterBase(b, s.w, s.d, th); MACHINES[machineFor(s)](b, s.w, s.d, th); } };
  const t = world.tables.find(q => q.id === id); if (t) return { x: t.x, z: t.z, sh: [3.5, 2.1], fn: b => buildTable(b, t, th) };
  const r = world.registers.find(q => q.id === id); if (r) return { x: r.x, z: r.z, sh: [r.w + 0.7, r.d + 0.7], fn: b => { buildRegister(b, r, th); cashMat(b, r.cashMat.x - r.x, r.cashMat.z - r.z); } };
  if (id === 'trash') return { x: world.trash.x, z: world.trash.z, sh: [1.4, 1.4], fn: b => { b.cyl('satin', 0.42, 0.36, 0.82, '#5c6b66', 0, 0, 0, { seg: 22, top: '#82938c' }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.box('satin', 0.05, 0.6, 0.03, 0.01, '#4a5753', Math.cos(a) * 0.4, 0.1, Math.sin(a) * 0.4, { ry: -a + Math.PI / 2 }); } b.cyl('metal', 0.45, 0.45, 0.07, '#c5ccd1', 0, 0.8, 0, { seg: 22 }); b.cyl('matte', 0.3, 0.3, 0.02, '#1c1f1e', 0, 0.865, 0); b.box('satin', 0.34, 0.24, 0.02, 0.01, '#8fd06a', 0, 0.36, 0.4); } };
  const p = PAD_DEFS.find(q => q.id === id);
  if (id === 'driveThruLane') return { x: world.dtCounter.x, z: DT_WIN_CENTER_Z, sh: [2.2, 4.3], fn: b => {
    b.at(0, 0, 0, Math.PI / 2, q => { counterBase(q, 3.4, 1.3, th); q.box('satin', 1.7, 0.03, 0.9, 0.02, '#7a4a28', -0.4, 1.0, 0); q.box('gloss', 0.5, 0.36, 0.05, 0.03, '#23262b', 1.2, 1.15, 0.1, { rx: 0.2 }); q.box('glow', 0.42, 0.28, 0.012, 0.01, '#3ccfc0', 1.2, 1.19, 0.13, { rx: 0.2 }); q.cyl('metal', 0.04, 0.05, 0.18, STEEL, 1.2, 1.0, 0.08); });
    const ox = DT_WALL_X + 0.1 - world.dtCounter.x; b.box('satin', 1.0, 0.1, 3.7, 0.03, '#fff4e0', ox + 0.35, 0.96, 0); b.box('satin', 0.8, 0.96, 3.5, 0.04, tint(th.wallTrim, 0.1), ox + 0.35, 0, 0);
    for (const z of [-1.9, 1.9]) { b.box('satin', 0.2, 2.5, 0.2, 0.03, '#fff8ea', ox, 0, z); b.sph('lamp', 0.12, '#ffe0a4', ox + 0.2, 2.62, z); } b.box('satin', 0.24, 0.22, 4.0, 0.04, th.wallTrim, ox, 2.42, 0);
    for (let i = 0; i < 9; i++) { const c = i % 2 ? '#fffaf0' : th.umbrellaA, z = -1.84 + i * 0.46; b.box('fabric', 1.35, 0.045, 0.46, 0.015, c, ox + 0.62, 2.18, z, { rz: -0.32 }); b.box('fabric', 0.04, 0.2, 0.46, 0.015, c, ox + 1.25, 1.84, z); }
    cashMat(b, DT_CASH_MAT.x - world.dtCounter.x, 0);
    const mz = -5.6; b.cyl('satin', 0.08, 0.1, 1.9, '#2f3338', ox + 1.0, 0, mz); b.box('satin', 0.16, 1.2, 1.7, 0.05, '#2f3338', ox + 1.0, 1.3, mz); for (let i = 0; i < 3; i++) b.box('glow', 0.18, 0.14, 1.2, 0.01, ['#ffb84a', '#ff8f5a', '#6fd6a8'][i], ox + 1.0, 1.46 + i * 0.3, mz);
  } };
  if (!DECOR[id]) return null;
  const so = DECOR_SOLID[id], sh = id in ITEM_SHADOW ? ITEM_SHADOW[id] : so ? [so[0] * 2 + 0.7, so[1] * 2 + 0.7] : null;
  return { x: p.x, z: p.z, sh, fn: b => DECOR[id](b, th) };
}

function holidayProp(b, id, lights) {
  if (id === 'christmas') { b.cyl('matte', 0.12, 0.15, 0.4, '#6b4327', 0, 0.1, 0); b.cyl('satin', 0.4, 0.32, 0.3, '#b8242e', 0, 0, 0); for (let i = 0; i < 4; i++) { const r = 0.95 - i * 0.2, y = 0.4 + i * 0.52; b.cone('leaf', r, 0.86, '#1f5a35', 0, y, 0, { seg: 12, top: '#3f8f52' }); for (let k = 0; k < 8 - i; k++) { const a = k / (8 - i) * TAU + i; b.sph(k % 2 ? 'metal' : 'lamp', 0.07, lights[k % 4], Math.cos(a) * r * 0.86, y + 0.1, Math.sin(a) * r * 0.86); } } b.add('glow', cachedGeo('oct', () => new THREE.OctahedronGeometry(0.035)), '#ffd84a', 0, 2.9, 0, { s: [6, 7.5, 3] }); [[0.75, 0.3, '#d8392f'], [-0.6, 0.6, '#2f8a62'], [0.35, 0.85, '#f5c542']].forEach(([x, z, c], i) => { b.box('satin', 0.42, 0.34, 0.42, 0.02, c, x, 0, z, { ry: i }); b.box('metal', 0.43, 0.345, 0.08, 0.01, '#fff3cf', x, 0, z, { ry: i }); b.box('metal', 0.08, 0.345, 0.43, 0.01, '#fff3cf', x, 0, z, { ry: i }); }); }
  else if (id === 'anzac') {
    b.box('matte', 1.25, 0.2, 0.95, 0.04, '#b3ab9c', 0, 0, 0); b.box('matte', 0.92, 1.2, 0.42, 0.05, '#cdc6b7', 0, 0.2, -0.12, { top: '#ded8cb' }); b.tor('leaf', 0.32, 0.095, '#3f6b3a', 0, 0.86, 0.16);
    const poppy = (x, y, z, r, up) => { b.sph('satin', r, '#c8232c', x, y, z, { s: up ? [1, 0.5, 1] : [1, 1, 0.5], top: '#e0474a' }); b.sph('gloss', r * 0.36, '#1c1414', x, y + (up ? r * 0.42 : 0), z + (up ? 0 : r * 0.42)); };
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; poppy(Math.cos(a) * 0.32, 0.86 + Math.sin(a) * 0.32, 0.255, 0.082); } for (const [x, z] of [[-0.42, 0.3], [-0.2, 0.36], [0.24, 0.34], [0.46, 0.28]]) poppy(x, 0.24, z, 0.075, true);
    for (const s of [-1, 1]) { b.cyl('satin', 0.06, 0.06, 0.2, '#fffaf0', s * 0.34, 1.4, -0.12); b.sph('lamp', 0.04, '#ffc66a', s * 0.34, 1.65, -0.12, { s: [1, 1.7, 1] }); }
  }
  else if (id === 'halloween') { [[0, 0, 0.5], [0.72, 0.3, 0.32], [-0.62, 0.4, 0.28]].forEach(([x, z, r]) => { for (let i = 0; i < 7; i++) b.sph('satin', r * 0.62, i % 2 ? '#e8771f' : '#d9641a', x + Math.cos(i * 0.9) * r * 0.42, r * 0.72, z + Math.sin(i * 0.9) * r * 0.42, { s: [1, 1.15, 1] }); b.cyl('satin', r * 0.09, r * 0.14, r * 0.42, '#4f7a35', x, r * 1.3, z, { rz: 0.2 }); for (const s of [-1, 1]) b.cone('glow', r * 0.15, r * 0.24, '#ffb52e', x + s * r * 0.34, r * 0.8, z + r * 0.94, { seg: 3 }); b.box('glow', r * 0.7, r * 0.12, 0.04, 0.01, '#ffb52e', x, r * 0.45, z + r * 0.98); }); }
  else if (id === 'easter') { [[0, 0, 0.62], [0.75, 0.3, 0.34], [-0.66, 0.35, 0.3]].forEach(([x, z, r], i) => { b.sph('gloss', r, lights[i], x, r * 1.15, z, { s: [0.86, 1.2, 0.86] }); for (const y of [0.7, 1.2, 1.7]) b.tor('gloss', r * (y === 1.2 ? 0.86 : 0.76), r * 0.07, '#fffaf0', x, r * y, z, { rx: Math.PI / 2 }); }); }
  else { b.cyl('satin', 0.3, 0.36, 0.3, '#fffaf0', 0, 0, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 0.42 : 0, y = 1.75 + (i % 3) * 0.38; b.sph('gloss', 0.27, lights[i % lights.length], Math.cos(a) * r, y, Math.sin(a) * r, { s: [1, 1.15, 1] }); b.cap('satin', 0.006, y - 0.5, '#ffffff', Math.cos(a) * r * 0.5, y * 0.55, Math.sin(a) * r * 0.5, { rz: -Math.cos(a) * r / y, rx: Math.sin(a) * r / y }); } }
}

// ==================== THE TOWN OUTSIDE ====================
const HOUSE_COLS = ['#f2a07b', '#f6d58e', '#9cc7b8', '#e8b4b8', '#a9c3e0', '#f3e4c8', '#d99a7a', '#c7b5dd'];
function house(b, x, z, ry, seed) {
  const R = seeded(seed + 21), w = 7.2 + R() * 1.8, h = 5.2 + R() * 4.2, d = 6, col = HOUSE_COLS[seed % 8], trim = '#fff6e6', roof = ['#a4553f', '#5b6f86', '#7a5a4a', '#4f7a6c'][seed % 4];
  b.at(x, 0, z, ry, q => {
    q.box('matte', w, h, d, 0.08, col, 0, 0, 0, { top: tint(col, 0.12) }); q.box('matte', w + 0.3, 0.3, d + 0.3, 0.08, trim, 0, h - 0.1, 0); q.box('matte', w + 0.1, 0.4, d + 0.1, 0.05, tint(col, -0.3), 0, 0, 0);
    if (seed % 3) { q.add('matte', cachedGeo('gable', () => { const s = new THREE.CylinderGeometry(0.5774, 0.5774, 1, 3, 1); s.rotateX(Math.PI / 2); s.rotateZ(Math.PI); s.rotateY(Math.PI / 2); return s; }), roof, 0, h + 0.75, 0, { s: [w + 0.5, 1.75, d + 0.9], top: tint(roof, 0.2) }); } else { q.box('matte', w - 0.6, 0.5, d - 0.6, 0.05, tint(roof, 0.15), 0, h + 0.1, 0); q.box('matte', 1.1, 0.9, 1.1, 0.05, tint(col, -0.12), w * 0.25, h + 0.4, -1); }
    const floors = Math.floor((h - 3) / 2.1), n = 3; for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) { const wx = -w / 2 + (i + 0.5) * w / n, y = 3.2 + f * 2.05, lit = R() < 0.7; q.box('satin', 1.3, 1.5, 0.12, 0.03, trim, wx, y - 0.1, d / 2); q.box('window', 1.05, 1.24, 0.06, 0.01, lit ? '#cfe6f4' : '#5f7488', wx, y + 0.03, d / 2 + 0.06); q.box('satin', 1.46, 0.1, 0.24, 0.03, trim, wx, y - 0.14, d / 2 + 0.1); if (R() < 0.4) for (let k = 0; k < 5; k++) q.sph('leaf', 0.16, '#4c9a4c', wx - 0.44 + k * 0.22, y + 0.04, d / 2 + 0.2, { top: ['#ff8fae', '#ffd36a', '#9ad46e'][k % 3], seg: 8 }); }
    q.box('window', w * 0.5, 1.7, 0.1, 0.02, '#cfe6f4', -w * 0.18, 0.6, d / 2 + 0.03); q.box('satin', 1.15, 2.2, 0.12, 0.03, tint(roof, -0.1), w * 0.3, 0.05, d / 2 + 0.03); q.box('window', 0.7, 0.9, 0.05, 0.02, '#cfe6f4', w * 0.3, 1.15, d / 2 + 0.1);
    const aw = Math.round(w * 0.56 / 0.5); for (let i = 0; i < aw; i++) q.box('fabric', 0.5, 0.05, 1.2, 0.015, i % 2 ? trim : roof, -w * 0.18 - aw * 0.25 + 0.25 + i * 0.5, 2.5, d / 2 + 0.6, { rx: 0.4 });
  });
}
function buildTown(parent, th) {
  const g = new THREE.Group(), D = new Decals(), cells = new Map(), R = seeded(77);
  const cell = (x, z) => { const k = Math.floor((x + 200) / 26) + ',' + Math.floor((z + 200) / 26); let c = cells.get(k); if (!c) cells.set(k, c = new Batch()); return c; };
  flat(g, -110, 120, -80, 90, -0.05, floorMat('grass', '#86b857', '#6fa349'));
  const road = floorMat('asphalt', th.roadColor, th.roadColor), walk = floorMat('concrete', '#d9d1c3', '#c9c0b0');
  flat(g, -110, 120, 33.4, 41, -0.035, road); flat(g, -110, 120, 29.8, 33.2, -0.012, walk); flat(g, -110, 120, 41.2, 44.5, -0.012, walk);
  flat(g, 13.2, 17.6, -80, 4.6, -0.034, road); flat(g, 17.6, 120, 0.4, 4.6, -0.034, road); flat(g, 11.7, 13.0, -80, 4.7, -0.02, walk);
  const kerb = (x, z, w, d) => cell(x, z).box('matte', w, 0.09, d, 0.02, '#e9e2d5', x, -0.04, z);
  for (let x = -100; x < 116; x += 12) kerb(x + 6, 33.3, 12, 0.24); for (let z = -76; z < 0; z += 12) { kerb(13.08, z + 6 > 0 ? -1 : z + 6, 0.22, 12); if (z + 12 < 0.4) kerb(17.72, z + 6, 0.22, 12); } for (let x = 17.8; x < 110; x += 12) { kerb(x + 6, 4.72, 12, 0.22); kerb(x + 6, 0.28, 12, 0.22); }
  kerb(15.4, 4.75, 4.7, 0.24); for (let z = -44; z < -6; z += 3) cell(15.4, z).box('satin', 0.13, 0.012, 1.4, 0.004, '#fff1c4', 15.4, -0.034, z); for (let x = 20; x < 90; x += 3.2) cell(x, 2.5).box('satin', 1.5, 0.012, 0.13, 0.004, '#fff1c4', x, -0.034, 2.5); for (let x = -70; x < 90; x += 4) cell(x, 37.2).box('satin', 1.9, 0.012, 0.16, 0.004, '#fff1c4', x, -0.034, 37.2);
  for (let i = 0; i < 6; i++) cell(2, 36).box('satin', 0.6, 0.013, 6.6, 0.004, '#fffaf0', -1.2 + i * 1.2, -0.034, 37.2);
  let n = 0; for (let x = -58; x < 66; x += 9.6) if (x < 9 || x > 21) house(cell(x, -45), x, -45, 0, n++); for (let z = -34; z < 26; z += 9.8) house(cell(-50, z), -50, z, Math.PI / 2, n++); for (let x = 25; x < 66; x += 9.6) house(cell(x, -7), x, -7, 0, n++); for (let x = 34; x < 70; x += 9.6) house(cell(x, 13), x, 13, 0, n++);
  const blocked = (x, z, m) => REGIONS.some(r => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m) || (x > 11 - m && x < 18 + m && z < 5 + m) || (x > 12 && z > -0.5 - m && z < 5 + m) || z > 28.6 || (Math.abs(x - 1.9) < 2.4 + m && z > 8) || z < -39 || x < -44 || (x > 19 && z < -2 && z > -12) || (x > 29 && z > 8 && z < 18);
  const spots = []; for (let i = 0; i < 900 && spots.length < 84; i++) { const x = -44 + R() * 108, z = -39 + R() * 67; if (blocked(x, z, 1.7) || spots.some(s => Math.hypot(s[0] - x, s[1] - z) < 3.3)) continue; spots.push([x, z]); const s = 0.95 + R() * 0.75; tree(cell(x, z), x, z, s, i, R() < 0.1); D.add(x + 0.2, z + 0.1, s * 3, s * 2.6, 0.42); }
  for (let i = 0; i < 130; i++) { const x = -44 + R() * 108, z = -39 + R() * 67; if (blocked(x, z, 0.8)) continue; const s = 0.7 + R() * 0.7; bush(cell(x, z), x, z, s, i, R() < 0.5 ? ['#ffffff', '#ffd36a', '#ff9db8'] : null); D.add(x, z, s * 1.7, s * 1.5, 0.36); }
  for (let x = -40; x < 60; x += 11) { lampPost(cell(x, 32.7), x + 2, 32.7); D.add(x + 2, 29.2, 5, 4, 0, 0); } for (const z of [-34, -22, -12]) lampPost(cell(12.4, z), 12.3, z); for (let x = 24; x < 60; x += 12) lampPost(cell(x, 5.4), x, 5.4);
  const bench = (x, z, ry) => cell(x, z).at(x, 0, z, ry, q => { for (const s of [-1, 1]) { q.box('satin', 0.08, 0.44, 0.44, 0.02, '#2f3b38', s * 0.72, 0, 0); q.box('satin', 0.07, 0.5, 0.07, 0.02, '#2f3b38', s * 0.72, 0.42, -0.2, { rx: -0.2 }); } for (let i = 0; i < 3; i++) { q.box('satin', 1.8, 0.05, 0.13, 0.02, '#a2673a', 0, 0.44, -0.12 + i * 0.15); q.box('satin', 1.8, 0.11, 0.04, 0.02, '#a2673a', 0, 0.56 + i * 0.14, -0.2 - i * 0.025, { rx: -0.2 }); } }); bench(-14, 30.4, 0); bench(20, 30.4, 0); bench(-26, 30.4, 0);
  for (const b of cells.values()) b.build(g, { ao: 0.22 });
  D.build(g, MAT.shade); parent.add(g); return g;
}
// Land that hasn't been bought yet: the next plots are fenced building sites, the rest is garden.
function lotTeaser(r) { const st = curState(), p = r.pad && PAD_DEFS.find(q => q.id === r.pad); return r.id === 'exec' ? !!st.unlockedPads.vipWing : r.id === 'courier' ? !!st.unlockedPads.gardenWing : p ? !p.reqPad || !!st.unlockedPads[p.reqPad] : false; }
function buildLots(th) {
  const g = new THREE.Group(), b = new Batch(), D = new Decals(), st = curState(), pave = floorMat('pavers', '#d8c7a8', '#c9b592'), front = frontEdge();
  flat(g, 0.4, 3.5, front, 29.9, -0.008, pave);
  for (const r of REGIONS) {
    if (r.on(st)) continue;
    const R = seeded(r.id.length * 31 + Math.abs(Math.round(r.x0 * 7 + r.z0))), onPath = r.id === 'patio' || r.id === 'sunroom', free = (x, m) => !onPath || x < 0.2 - m || x > 3.7 + m;
    if (lotTeaser(r)) {
      const m = 0.7, x0 = r.x0 + m, x1 = r.x1 - m, z0 = r.z0 + m, z1 = r.z1 - m;
      for (const [a, c] of onPath ? [[x0, 0.3], [3.6, x1]] : [[x0, x1]]) {
        flat(g, a, c, z0, z1, -0.02, floorMat('dirt', '#a77e55', '#8f683f'));
        const post = (x, z) => { b.cyl('satin', 0.07, 0.09, 0.85, '#8a5833', x, 0, z, { seg: 8 }); b.sph('satin', 0.08, '#ffd36a', x, 0.88, z, { seg: 8 }); }, rope = (xa, za, xb, zb) => { const L = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(L / 2.3)); for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, ax = lerp(xa, xb, u), az = lerp(za, zb, u), bx = lerp(xa, xb, v), bz = lerp(za, zb, v); post(ax, az); const ry = Math.atan2(-(bz - az), bx - ax), hl = Math.hypot(bx - ax, bz - az) / 2; for (const s of [0, 1]) b.cap('matte', 0.028, hl * 0.98, s ? '#f3e6c8' : '#e0574a', lerp(ax, bx, 0.26 + s * 0.48), 0.66, lerp(az, bz, 0.26 + s * 0.48), { ry, rz: Math.PI / 2 + (s ? 0.09 : -0.09) }); } };
        rope(a, z0, c, z0); rope(c, z0, c, z1); rope(c, z1, a, z1); rope(a, z1, a, z0);
        for (let i = 0; i < 4; i++) { const x = a + 1.2 + R() * (c - a - 2.4), z = z0 + 1.2 + R() * (z1 - z0 - 2.4), k = i % 4; D.add(x, z, 2.2, 1.7, 0.4); b.at(x, 0, z, R() * 3, q => { if (k === 0) for (let j = 0; j < 9; j++) q.box('matte', 1.7, 0.09, 0.26, 0.015, j % 2 ? '#d9a869' : '#c8935a', (R() - 0.5) * 0.12, Math.floor(j / 3) * 0.1, (j % 3 - 1) * 0.29); else if (k === 1) for (let j = 0; j < 12; j++) q.box('matte', 0.42, 0.18, 0.22, 0.02, j % 3 ? '#c4573b' : '#b14a31', (j % 3 - 1) * 0.45 + (Math.floor(j / 3) % 2) * 0.12, Math.floor(j / 6) * 0.19, (Math.floor(j / 3) % 2) * 0.26 - 0.13); else if (k === 2) { for (const s of [-0.5, 0.4]) { q.box('satin', 0.46, 0.04, 0.46, 0.01, '#2f3338', s, 0, s * 0.4); q.cone('satin', 0.17, 0.56, '#ef7a2a', s, 0.03, s * 0.4); q.cyl('satin', 0.095, 0.12, 0.1, '#ffffff', s, 0.2, s * 0.4); } } else { q.sph('matte', 0.75, '#a77e55', 0, -0.05, 0, { s: [1, 0.62, 1], top: '#c9a073' }); q.cap('satin', 0.03, 0.9, '#8a5833', 0.2, 0.75, 0, { rz: 0.35 }); } }); }
      }
    } else { const n = Math.round((r.x1 - r.x0) * (r.z1 - r.z0) / 21); for (let i = 0; i < n; i++) { const x = r.x0 + 1 + R() * (r.x1 - r.x0 - 2), z = r.z0 + 1.4 + R() * (r.z1 - r.z0 - 2.4); if (!free(x, 1)) continue; if (i % 3 === 0) { const s = 0.8 + R() * 0.4; tree(b, x, z, s, i + 3, i % 6 === 0); D.add(x, z, s * 3, s * 2.6, 0.42); } else { bush(b, x, z, 0.8 + R() * 0.5, i, i % 2 ? ['#ffffff', '#ffd36a', '#ff9db8'] : null); D.add(x, z, 1.7, 1.4, 0.34); } } }
  }
  b.build(g, { ao: 0.22 }); D.build(g, MAT.shade); return g;
}
