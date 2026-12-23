// ==================== FOOD & DRINK ====================
// Each model sits on y = 0 and is roughly 0.25 units tall.
const I = 'item';
function takeawayCup(b, body, lid, sleeve) {
  b.cyl(I, 0.135, 0.1, 0.23, body, 0, 0, 0, { bev: 0.015, seg: 20 }); if (sleeve) b.cyl(I, 0.132, 0.114, 0.105, sleeve, 0, 0.065, 0, { bev: 0.01, seg: 20 });
  b.cyl(I, 0.148, 0.146, 0.035, lid, 0, 0.225, 0, { bev: 0.012, seg: 20 }); b.cyl(I, 0.112, 0.126, 0.025, tint(lid, 0.12), 0, 0.255, 0, { bev: 0.01 });
}
function coldCup(b, liquid, top, straw, garnish) {
  b.cyl(I, 0.13, 0.095, 0.21, liquid, 0, 0, 0, { bev: 0.015, seg: 20, top }); b.cyl(I, 0.14, 0.14, 0.02, '#ffffff', 0, 0.2, 0, { bev: 0.008, seg: 20 });
  b.sph(I, 0.125, mixHex(top, '#ffffff', 0.45), 0, 0.215, 0, { half: 0.5, s: [1, 0.62, 1] }); b.cyl(I, 0.014, 0.014, 0.2, straw, 0.035, 0.22, 0, { rz: -0.2, seg: 8 });
  if (garnish) b.sph(I, 0.035, garnish, -0.05, 0.3, 0.03);
}
const croissant = (b, c1, c2) => { for (let i = -3; i <= 3; i++) { const a = i * 0.36, r = 0.085 - Math.abs(i) * 0.014; b.sph(I, r, i % 2 ? c1 : c2, Math.sin(a) * 0.17, r * 0.9, Math.cos(a) * 0.17 - 0.13, { ry: a, s: [0.82, 1, 1.25] }); } };
const bowl = (b, col, fill, r = 0.165) => { b.add(I, latheGeo('bowl' + r, [[0, 0], [r * 0.45, 0], [r * 0.5, 0.015], [r * 0.85, 0.06], [r, 0.12], [r * 0.93, 0.12], [r * 0.8, 0.07], [0, 0.065]]), col); b.cyl(I, r * 0.9, r * 0.86, 0.02, fill, 0, 0.09, 0, { bev: 0.004, seg: 20 }); };

const ITEM_MODELS = {
  coffee: {
    primary: b => takeawayCup(b, '#fffaf0', '#33281f', '#c08a54'),
    secondary: b => croissant(b, '#d98a34', '#eaa64e'),
    specialty: b => { coldCup(b, '#4a260f', '#c98d54', '#2c7a4b'); }
  },
  icecream: {
    primary: b => { b.cone(I, 0.09, 0.17, '#d9a05a', 0, 0, 0, { rx: Math.PI }); b.cyl(I, 0.098, 0.09, 0.03, '#e6b36e', 0, 0.155, 0); [[0.1, 0.19], [0.078, 0.235], [0.05, 0.275]].forEach(([r, y]) => b.tor(I, r * 0.55, r * 0.5, '#fff0f4', 0, y, 0, { rx: Math.PI / 2 })); b.cone(I, 0.03, 0.05, '#fff0f4', 0, 0.29, 0); b.sph(I, 0.028, '#e63950', 0.02, 0.325, 0.01); },
    secondary: b => { b.box(I, 0.3, 0.045, 0.3, 0.02, '#e2a24c', 0, 0, 0); for (const k of [-0.09, 0, 0.09]) { b.box(I, 0.28, 0.02, 0.02, 0.006, '#c07f30', 0, 0.04, k); b.box(I, 0.02, 0.02, 0.28, 0.006, '#c07f30', k, 0.04, 0); } b.sph(I, 0.075, '#ffd9e4', 0, 0.09, 0); b.sph(I, 0.03, '#e63950', 0.06, 0.08, 0.06); b.sph(I, 0.026, '#4a62c9', -0.065, 0.075, 0.05); },
    specialty: b => { b.add(I, latheGeo('sundae', [[0, 0], [0.08, 0], [0.085, 0.015], [0.03, 0.03], [0.03, 0.06], [0.1, 0.11], [0.135, 0.18], [0.125, 0.18], [0, 0.15]]), '#d6f0fb'); b.sph(I, 0.075, '#fff3d6', -0.045, 0.2, 0.03); b.sph(I, 0.075, '#ff9fbb', 0.05, 0.2, 0.02); b.sph(I, 0.07, '#8b5a3a', 0, 0.21, -0.05); b.sph(I, 0.06, '#ffffff', 0, 0.265, 0); b.sph(I, 0.028, '#e02b42', 0, 0.32, 0); b.box(I, 0.02, 0.12, 0.05, 0.006, '#d99a4c', 0.09, 0.22, -0.04, { rz: -0.35 }); }
  },
  pizza: {
    primary: b => { b.box(I, 0.37, 0.03, 0.37, 0.012, '#d9b184', 0, 0, 0); b.cyl(I, 0.155, 0.16, 0.03, '#ffce55', 0, 0.03, 0, { seg: 24 }); b.tor(I, 0.158, 0.026, '#d18a3e', 0, 0.05, 0, { rx: Math.PI / 2 }); [[-0.06, -0.06], [0.07, 0.03], [-0.03, 0.08], [0.03, -0.09], [-0.1, 0.02]].forEach(([x, z]) => b.cyl(I, 0.032, 0.032, 0.012, '#c33425', x, 0.058, z, { seg: 12, bev: 0.004 })); [[0.02, 0.0], [-0.06, 0.05], [0.09, -0.04]].forEach(([x, z]) => b.sph(I, 0.018, '#3f8a3c', x, 0.066, z, { s: [1.3, 0.4, 0.8] })); },
    secondary: b => { b.box(I, 0.32, 0.05, 0.22, 0.02, '#a8713f', 0, 0, 0); [[-0.09, 0.04], [0.02, 0.05], [0.1, 0.0], [-0.03, -0.05], [0.07, -0.06], [-0.1, -0.05]].forEach(([x, z], i) => b.sph(I, 0.062, i % 2 ? '#e0a052' : '#edb96c', x, 0.085 + (i % 3) * 0.012, z, { s: [1.1, 0.8, 0.9] })); },
    specialty: b => { b.sph(I, 0.17, '#dd9c4e', 0, 0.02, 0, { half: 0.5, s: [1.05, 0.62, 0.72], top: '#f0bb70' }); b.tor(I, 0.155, 0.022, '#c47f34', 0, 0.02, 0, { rx: Math.PI / 2, s: [1.08, 0.74, 1] }); for (const x of [-0.06, 0, 0.06]) b.box(I, 0.012, 0.01, 0.08, 0.004, '#9e5d20', x, 0.115 - Math.abs(x) * 0.2, 0, { ry: 0.4 }); }
  },
  burger: {
    primary: b => { b.cyl(I, 0.15, 0.135, 0.05, '#d08c3e', 0, 0, 0, { bev: 0.02 }); b.cyl(I, 0.156, 0.156, 0.045, '#5a2f1b', 0, 0.045, 0, { bev: 0.016 }); b.box(I, 0.27, 0.014, 0.27, 0.005, '#ffc52e', 0, 0.09, 0, { ry: 0.4 }); b.tor(I, 0.135, 0.024, '#69b545', 0, 0.112, 0, { rx: Math.PI / 2 }); b.cyl(I, 0.14, 0.14, 0.02, '#d8402f', 0, 0.115, 0); b.sph(I, 0.155, '#dc9641', 0, 0.13, 0, { half: 0.5, s: [1, 0.72, 1], top: '#eeb15c' }); [[0, 0], [0.06, 0.04], [-0.05, 0.05], [0.03, -0.07], [-0.07, -0.03]].forEach(([x, z]) => b.sph(I, 0.012, '#fff0cc', x, 0.235 - (x * x + z * z) * 2.4, z, { s: [1, 0.6, 1.4] })); },
    secondary: b => { b.box(I, 0.2, 0.15, 0.11, 0.012, '#d5302b', 0, 0, 0, { top: '#ef5145' }); b.box(I, 0.09, 0.05, 0.115, 0.01, '#ffd23f', 0, 0.05, 0); for (let i = 0; i < 9; i++) b.box(I, 0.026, 0.15, 0.026, 0.006, i % 2 ? '#ffce4a' : '#f3b52f', -0.075 + (i % 5) * 0.037, 0.09 + (i * 7 % 4) * 0.014, i < 5 ? 0.025 : -0.025, { rz: (i % 5 - 2) * 0.09 }); },
    specialty: b => { b.add(I, latheGeo('shake', [[0, 0], [0.085, 0], [0.09, 0.02], [0.05, 0.035], [0.075, 0.06], [0.12, 0.21], [0.11, 0.21], [0, 0.2]]), '#ffb6cd'); b.sph(I, 0.1, '#ffffff', 0, 0.215, 0, { s: [1, 0.65, 1] }); b.sph(I, 0.06, '#ffffff', 0, 0.275, 0); b.sph(I, 0.028, '#e02b42', 0.01, 0.325, 0); b.cyl(I, 0.014, 0.014, 0.18, '#e8372c', 0.055, 0.23, 0, { rz: -0.25, seg: 8 }); }
  },
  bakery: {
    primary: b => croissant(b, '#d08431', '#efb35c'),
    secondary: b => { b.cyl(I, 0.17, 0.17, 0.02, '#f2ead8', 0, 0, 0); b.cyl(I, 0.145, 0.145, 0.1, '#ffc9dd', 0, 0.02, 0, { bev: 0.02 }); b.cyl(I, 0.1, 0.1, 0.085, '#fff6ea', 0, 0.12, 0, { bev: 0.02 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.sph(I, 0.022, '#ffffff', Math.cos(a) * 0.13, 0.125, Math.sin(a) * 0.13); } b.sph(I, 0.032, '#e1284d', 0, 0.225, 0); },
    specialty: b => { b.box(I, 0.32, 0.03, 0.16, 0.012, '#f6e8d2', 0, 0, 0); ['#ff9fc0', '#ffe08a', '#9fe6cf', '#c6a8f0'].forEach((c, i) => { const x = -0.105 + i * 0.07; b.cyl(I, 0.058, 0.058, 0.03, c, x, 0.05, 0, { rz: Math.PI / 2 - 0.12, bev: 0.012 }); b.cyl(I, 0.05, 0.05, 0.014, '#fffaf0', x + 0.022, 0.058, 0, { rz: Math.PI / 2 - 0.12, bev: 0.004 }); b.cyl(I, 0.058, 0.058, 0.03, c, x + 0.04, 0.05, 0, { rz: Math.PI / 2 - 0.12, bev: 0.012 }); }); }
  },
  sushi: {
    primary: b => { b.box(I, 0.34, 0.03, 0.2, 0.008, '#7a4a2a', 0, 0, 0); for (const z of [-0.05, 0.05]) { b.box(I, 0.2, 0.06, 0.075, 0.03, '#fffdf6', 0, 0.03, z); b.box(I, 0.23, 0.035, 0.085, 0.017, z < 0 ? '#ff7e4a' : '#f2574a', 0, 0.082, z); b.box(I, 0.035, 0.1, 0.09, 0.008, '#22322b', 0, 0.026, z); } },
    secondary: b => { b.box(I, 0.34, 0.075, 0.26, 0.015, '#2a1f22', 0, 0, 0); b.box(I, 0.3, 0.02, 0.22, 0.004, '#c0322c', 0, 0.06, 0); b.box(I, 0.13, 0.04, 0.19, 0.015, '#fffdf6', -0.075, 0.065, 0); b.sph(I, 0.02, '#d33a3a', -0.075, 0.11, 0); b.box(I, 0.12, 0.04, 0.08, 0.02, '#ff8a4d', 0.075, 0.065, -0.05); b.sph(I, 0.035, '#7cc04f', 0.05, 0.085, 0.055); b.sph(I, 0.035, '#ffd45a', 0.105, 0.085, 0.055); },
    specialty: b => { for (const [x, z] of [[-0.07, -0.02], [0.07, 0.03]]) { b.cyl(I, 0.075, 0.075, 0.09, '#1f2f28', x, 0, z, { bev: 0.012 }); b.cyl(I, 0.062, 0.062, 0.094, '#fbfff4', x, 0, z); b.cyl(I, 0.034, 0.034, 0.1, '#8fd05c', x, 0, z); } b.sph(I, 0.05, '#a5dc6e', 0, 0.12, -0.01, { s: [1, 0.6, 1] }); }
  },
  ramen: {
    primary: b => { bowl(b, '#2c2524', '#e8a63f'); for (let i = 0; i < 5; i++) b.tor(I, 0.045 + i * 0.013, 0.008, '#ffe3a0', -0.03, 0.113, 0.02, { rx: Math.PI / 2, seg: 14 }); b.sph(I, 0.045, '#fffaf0', 0.07, 0.112, 0.04, { s: [1, 0.5, 1.2] }); b.sph(I, 0.02, '#ff9d2e', 0.07, 0.132, 0.04, { s: [1, 0.5, 1] }); b.box(I, 0.07, 0.1, 0.008, 0.003, '#1f3b2c', 0.03, 0.1, -0.1); b.cyl(I, 0.05, 0.05, 0.02, '#c07a55', -0.06, 0.115, -0.05); for (const z of [0.0, 0.03]) b.cyl(I, 0.007, 0.007, 0.36, '#b5763b', 0, -0.03, z, { rz: Math.PI / 2 - 0.08, seg: 6, bev: 0.002 }); },
    secondary: b => { b.cyl(I, 0.18, 0.12, 0.035, '#f4f6fa', 0, 0, 0, { seg: 24 }); for (let i = 0; i < 5; i++) b.sph(I, 0.05, i % 2 ? '#f3d49b' : '#e9bd74', -0.11 + i * 0.055, 0.062, Math.abs(i - 2) * 0.015 - 0.01, { s: [0.62, 0.8, 1.45] }); b.sph(I, 0.03, '#6a2414', 0.12, 0.05, 0.07, { s: [1, 0.5, 1] }); },
    specialty: b => { bowl(b, '#a3231d', '#d8381f'); for (let i = 0; i < 4; i++) b.tor(I, 0.05 + i * 0.014, 0.008, '#ffd890', 0.0, 0.113, 0, { rx: Math.PI / 2, seg: 14 }); [[0.06, 0.05], [-0.07, 0.03], [0.02, -0.08], [-0.03, 0.08]].forEach(([x, z], i) => b.sph(I, 0.024, i % 2 ? '#5fae48' : '#f04a2f', x, 0.122, z)); b.cone(I, 0.02, 0.1, '#e02a18', -0.02, 0.12, -0.02, { rz: 1.2 }); }
  },
  taco: {
    primary: b => { for (const x of [-0.07, 0.07]) { b.add(I, cachedGeo('shell', () => new THREE.CylinderGeometry(0.12, 0.12, 0.055, 18, 1, false, -Math.PI / 2, Math.PI)), '#f2bf45', x, 0.02, 0, { rx: Math.PI / 2, ry: Math.PI / 2 }); b.sph(I, 0.09, '#6b3417', x, 0.1, 0, { s: [0.42, 0.55, 1.15] }); b.sph(I, 0.085, '#6cb842', x + 0.012, 0.122, 0, { s: [0.42, 0.5, 1.12] }); [[0.04], [-0.04], [0]].forEach(([z], i) => b.sph(I, 0.022, i === 2 ? '#fff4d8' : '#e2402c', x, 0.165, z)); } },
    secondary: b => { b.box(I, 0.32, 0.05, 0.22, 0.016, '#c8392d', 0, 0, 0, { top: '#e85946' }); for (let i = 0; i < 9; i++) b.add(I, cachedGeo('chip', () => new THREE.CylinderGeometry(0.07, 0.07, 0.012, 3)), i % 2 ? '#f7c04a' : '#eaa52f', -0.1 + (i % 4) * 0.066, 0.06 + (i % 3) * 0.022, (i % 3 - 1) * 0.055, { ry: i * 1.3, rx: 0.4 * (i % 2 ? 1 : -1) }); b.sph(I, 0.07, '#ffcf3d', 0.01, 0.115, 0, { s: [1.3, 0.35, 1] }); b.sph(I, 0.026, '#d8372a', 0.05, 0.14, 0.02); b.sph(I, 0.026, '#59a53e', -0.05, 0.14, -0.01); },
    specialty: b => { b.cyl(I, 0.105, 0.08, 0.14, '#fff3dd', 0, 0, 0, { top: '#ffffff' }); b.cyl(I, 0.1, 0.09, 0.04, '#e8722c', 0, 0.045, 0); [[-0.04, 0.02, 0.18], [0.0, -0.03, 0.02], [0.045, 0.02, -0.18], [0.01, 0.045, -0.02]].forEach(([x, z, r], i) => { b.cyl(I, 0.022, 0.022, 0.24, i % 2 ? '#c47a34' : '#b2682a', x, 0.06, z, { rz: r, seg: 8 }); }); b.sph(I, 0.035, '#4a2412', 0.05, 0.13, -0.04, { s: [1, 0.5, 1] }); }
  },
  smoothie: {
    primary: b => coldCup(b, '#7c2fc4', '#e86fc0', '#ffd23f', '#e8305a'),
    secondary: b => { bowl(b, '#fff6ea', '#5b1f87'); [[0.07, 0.02, '#ffd45a'], [0.055, 0.06, '#ffd45a'], [0.03, 0.09, '#ffd45a'], [-0.06, 0.03, '#e8305a'], [-0.03, 0.07, '#e8305a'], [-0.07, -0.03, '#3b57c4'], [-0.03, -0.06, '#3b57c4'], [0.02, -0.08, '#3b57c4'], [0.07, -0.05, '#7cc04f']].forEach(([x, z, c]) => b.sph(I, 0.026, c, x, 0.12, z)); b.sph(I, 0.04, '#d9a35a', 0, 0.115, 0, { s: [1.3, 0.5, 1.3] }); },
    specialty: b => coldCup(b, '#0c8f85', '#a5f0c8', '#ff8a3d', '#ffd23f')
  }
};
const _itemGeo = new Map();
function itemGeo(shop, type) {
  const key = type === 'bill' || type === 'trash' ? type : shop + ':' + type;
  let r = _itemGeo.get(key); if (r) return r;
  const b = new Batch();
  if (type === 'bill') { b.box(I, 0.36, 0.085, 0.19, 0.012, '#35b45c', 0, 0, 0, { top: '#5ed783' }); b.box(I, 0.1, 0.092, 0.2, 0.01, '#fff3cf', 0, -0.003, 0); b.cyl(I, 0.05, 0.05, 0.006, '#a8f0bd', -0.11, 0.083, 0, { bev: 0.002 }); b.cyl(I, 0.05, 0.05, 0.006, '#a8f0bd', 0.11, 0.083, 0, { bev: 0.002 }); }
  else if (type === 'trash') { b.cyl(I, 0.12, 0.09, 0.15, '#c9b59d', 0, 0.02, 0, { rz: 0.35, top: '#a78f75' }); b.sph(I, 0.08, '#f4efe6', 0.09, 0.07, 0.04, { s: [1, 0.7, 0.9] }); b.sph(I, 0.06, '#e2d8ca', -0.07, 0.05, 0.08, { s: [1, 0.6, 1] }); }
  else ITEM_MODELS[shop][type](b);
  const geo = pack(b.list([I], 0)); geo.computeBoundingBox(); geo.computeBoundingSphere();
  r = { geo, h: clamp(geo.boundingBox.max.y - geo.boundingBox.min.y, 0.07, 0.3) * (type === 'bill' ? 0.98 : 0.86) };
  _itemGeo.set(key, r); return r;
}

// ==================== MACHINES ====================
// Built around the station centre, facing +z, on a counter whose top is at y = 1.
const STEEL = '#cfd6db', DARK = '#262a2e', BRASS = '#e0ab42';
function counterBase(b, W, D, th, wood = th.counterColor) {
  b.box('matte', W - 0.1, 0.1, D - 0.12, 0.02, '#2a1c14', 0, 0, 0);
  b.box('satin', W, 0.82, D, 0.05, wood, 0, 0.09, 0, { top: tint(wood, 0.12) });
  const n = Math.max(3, Math.round(W / 0.42)); for (let i = 0; i < n; i++) b.box('satin', W / n - 0.07, 0.6, 0.05, 0.02, tint(wood, 0.1), -W / 2 + (i + 0.5) * W / n, 0.2, D / 2 - 0.005);
  b.box('metal', W + 0.02, 0.035, D + 0.02, 0.012, BRASS, 0, 0.88, 0);
  b.box('gloss', W + 0.14, 0.1, D + 0.14, 0.04, th.counterTop, 0, 0.905, 0);
}
const tray = (b, W, D, col = '#8a5a33') => { b.box('satin', W * 0.62, 0.035, 0.56, 0.02, col, 0, 1.0, D * 0.27); b.box('metal', W * 0.62 + 0.03, 0.018, 0.59, 0.01, BRASS, 0, 1.0, D * 0.27); };
const MACHINES = {
  espresso(b, W, D, th) {
    const c = th.accent; b.box('gloss', W * 0.74, 0.2, 0.72, 0.06, STEEL, 0, 1.0, -0.26); b.box('gloss', W * 0.76, 0.42, 0.62, 0.1, c, 0, 1.36, -0.3, { top: tint(c, 0.16) });
    b.box('metal', W * 0.78, 0.05, 0.66, 0.02, BRASS, 0, 1.33, -0.3); b.box('gloss', W * 0.7, 0.1, 0.5, 0.04, '#fbf6ec', 0, 1.77, -0.3); b.box('gloss', W * 0.6, 0.16, 0.16, 0.05, DARK, 0, 1.4, 0.06);
    for (const x of [-0.42, 0.42]) { b.cyl('metal', 0.12, 0.12, 0.1, STEEL, x, 1.3, 0.06); b.cyl('metal', 0.1, 0.075, 0.06, '#8e979d', x, 1.24, 0.06); b.cap('satin', 0.032, 0.16, '#3a2315', x, 1.29, 0.24, { rx: Math.PI / 2 }); b.cyl('metal', 0.022, 0.018, 0.26, STEEL, x * 1.62, 1.12, 0.1, { rx: 0.2, seg: 8 }); }
    b.cyl('gloss', 0.085, 0.085, 0.04, '#fffdf4', 0, 1.47, 0.13, { rx: Math.PI / 2 }); b.tor('metal', 0.088, 0.014, BRASS, 0, 1.49, 0.155); b.box('glow', 0.03, 0.03, 0.02, 0.008, '#54ffa0', -0.18, 1.47, 0.14); b.box('glow', 0.03, 0.03, 0.02, 0.008, '#ffc14d', 0.18, 1.47, 0.14);
    for (let i = 0; i < 5; i++) b.cyl('satin', 0.075, 0.06, 0.09, i % 2 ? '#fffaf0' : tint(c, 0.3), -0.5 + i * 0.17, 1.86, -0.34); // cup warmer
    b.cyl('glass', 0.17, 0.1, 0.3, '#ffffff', W * 0.36, 1.62, -0.32); b.cyl('matte', 0.14, 0.09, 0.2, '#3b2010', W * 0.36, 1.64, -0.32); b.cyl('satin', 0.175, 0.175, 0.04, DARK, W * 0.36, 1.92, -0.32); b.box('gloss', 0.26, 0.6, 0.3, 0.06, DARK, W * 0.36, 1.0, -0.32); tray(b, W, D);
  },
  case(b, W, D, th) {
    const w = W * 0.92, z = -0.2; b.box('satin', w, 0.08, 0.8, 0.03, '#fffaf0', 0, 1.0, z); b.box('glass', w, 0.86, 0.78, 0.05, '#e4f4ff', 0, 1.08, z); b.box('metal', w + 0.04, 0.05, 0.82, 0.02, BRASS, 0, 1.92, z); b.box('gloss', w, 0.12, 0.6, 0.05, th.accent, 0, 1.96, z - 0.04);
    b.box('satin', w * 0.96, 0.025, 0.62, 0.01, '#fffdf6', 0, 1.46, z - 0.05); b.box('glow', w * 0.9, 0.02, 0.03, 0.008, '#fff0c8', 0, 1.88, z + 0.3);
    for (const [y, dz] of [[1.09, 0], [1.485, -0.05]]) for (let i = 0; i < 6; i++) { const x = -w / 2 + (i + 0.5) * w / 6, k = (i + (y > 1.3 ? 2 : 0)) % 4; b.cyl('satin', 0.13, 0.13, 0.015, '#ffffff', x, y, z + dz); if (k === 0) b.sph('satin', 0.1, '#e39a40', x, y + 0.06, z + dz, { s: [1.1, 0.7, 0.8] }); else if (k === 1) { b.cyl('satin', 0.09, 0.09, 0.1, '#ffc4d8', x, y + 0.01, z + dz); b.sph('gloss', 0.03, '#d9284a', x, y + 0.13, z + dz); } else if (k === 2) { b.cyl('satin', 0.075, 0.06, 0.07, '#8a4f2b', x, y + 0.01, z + dz); b.sph('satin', 0.08, '#fff3e2', x, y + 0.1, z + dz, { s: [1, 0.7, 1] }); } else b.tor('gloss', 0.07, 0.036, '#6b3a20', x, y + 0.05, z + dz, { rx: Math.PI / 2 }); }
    tray(b, W, D * 1.15, '#fff6e6');
  },
  taps(b, W, D, th) {
    b.box('satin', W * 0.8, 0.12, 0.5, 0.04, '#3a2417', 0, 1.0, -0.3); b.cap('metal', 0.09, W * 0.52, STEEL, 0, 1.72, -0.3, { rz: Math.PI / 2 }); for (const x of [-W * 0.24, W * 0.24]) b.cyl('metal', 0.07, 0.09, 0.62, STEEL, x, 1.1, -0.3);
    ['#4a2a16', th.accent, '#c78d4d', '#23303a'].forEach((c, i) => { const x = -0.54 + i * 0.36; b.cyl('metal', 0.03, 0.03, 0.14, BRASS, x, 1.56, -0.18, { rx: 0.9 }); b.cap('gloss', 0.048, 0.2, c, x, 1.94, -0.24, { rx: -0.12 }); b.sph('metal', 0.035, BRASS, x, 1.8, -0.25); });
    for (const x of [-W * 0.42, W * 0.42]) { b.cyl('glass', 0.15, 0.15, 0.5, '#fff0dc', x, 1.05, -0.3); b.cyl('gloss', 0.13, 0.13, 0.36, '#5a3014', x, 1.06, -0.3); b.cyl('metal', 0.16, 0.16, 0.05, BRASS, x, 1.55, -0.3); b.sph('metal', 0.04, BRASS, x, 1.63, -0.3); } tray(b, W, D);
  },
  softserve(b, W, D, th) {
    for (const [x, c] of [[-0.42, '#ffd7e4'], [0.42, '#fff4dc']]) { b.box('gloss', 0.74, 0.96, 0.66, 0.1, '#fbfdff', x, 1.0, -0.28, { top: c }); b.box('gloss', 0.62, 0.3, 0.06, 0.03, th.accent, x, 1.5, 0.06); b.box('metal', 0.5, 0.06, 0.24, 0.02, STEEL, x, 1.02, 0.1); b.cyl('metal', 0.06, 0.035, 0.12, STEEL, x, 1.32, 0.13); b.cap('gloss', 0.03, 0.14, '#ff5d8a', x, 1.6, 0.18, { rx: -0.6 }); b.cyl('metal', 0.2, 0.2, 0.05, STEEL, x, 1.96, -0.28); b.tor('gloss', 0.11, 0.1, c, x, 2.08, -0.28, { rx: Math.PI / 2 }); b.tor('gloss', 0.07, 0.075, c, x, 2.2, -0.28, { rx: Math.PI / 2 }); b.cone('gloss', 0.07, 0.14, c, x, 2.25, -0.28); }
    b.box('glow', 0.05, 0.05, 0.02, 0.01, '#ff8fb4', 0, 1.72, 0.05); tray(b, W, D, '#fff0f5');
  },
  waffle(b, W, D, th) {
    for (const x of [-0.6, 0.12]) { b.cyl('metal', 0.27, 0.29, 0.14, '#9aa3a9', x, 1.0, -0.26); b.cyl('gloss', 0.22, 0.22, 0.03, '#e2a24c', x, 1.14, -0.26); b.cyl('metal', 0.26, 0.26, 0.08, STEEL, x, 1.32, -0.44, { rx: -0.95 }); b.cap('satin', 0.03, 0.18, '#3a2315', x, 1.58, -0.24, { rx: 0.5 }); }
    b.cyl('metal', 0.02, 0.02, 0.7, BRASS, 0.8, 1.0, -0.3); for (let i = 0; i < 5; i++) b.cone('satin', 0.09, 0.2, '#dba058', 0.8, 1.05 + i * 0.13, -0.3, { rx: Math.PI }); b.box('gloss', W * 0.82, 0.08, 0.5, 0.03, th.accent, 0, 1.92, -0.36); for (const x of [-W * 0.38, W * 0.38]) b.cyl('metal', 0.03, 0.03, 0.92, STEEL, x, 1.0, -0.5); tray(b, W, D, '#fff0f5');
  },
  tubs(b, W, D, th) {
    b.box('gloss', W * 0.92, 0.3, 0.8, 0.06, '#ffffff', 0, 1.0, -0.2); const cols = ['#ff9fbb', '#fff0cc', '#8b5a3a', '#a8e6c4', '#b89af0', '#ffcc66', '#ff7a6b', '#8fd4ff'];
    for (let i = 0; i < 8; i++) { const x = -W * 0.36 + (i % 4) * W * 0.24, z = i < 4 ? -0.38 : -0.04; b.box('metal', W * 0.21, 0.06, 0.3, 0.02, STEEL, x, 1.29, z); b.sph('satin', W * 0.09, cols[i], x, 1.34, z, { s: [1.05, 0.5, 0.72] }); b.sph('satin', W * 0.05, tint(cols[i], 0.3), x + 0.04, 1.42, z, { s: [1, 0.6, 0.8] }); }
    b.box('glass', W * 0.94, 0.5, 0.04, 0.015, '#e6f6ff', 0, 1.32, 0.2, { rx: -0.35 }); b.box('metal', W * 0.94, 0.05, 0.4, 0.02, th.gold, 0, 1.82, -0.05); tray(b, W, D * 1.3, '#fff6ef');
  },
  dome(b, W, D, th) {
    const w = W * 0.42; b.box('matte', W * 0.9, 0.14, 1.0, 0.04, '#8d8479', 0, 1.0, -0.2); b.sph('matte', w, '#c4573b', 0, 1.14, -0.28, { half: 0.5, s: [1, 0.86, 0.62], seg: 26, top: '#e58d6a' });
    for (let i = 0; i < 9; i++) { const a = Math.PI * (i + 0.5) / 9; b.box('matte', 0.14, 0.13, 0.16, 0.03, i % 2 ? '#f0dcc0' : '#d9bd9a', Math.cos(a) * 0.46, 1.1 + Math.sin(a) * 0.44, 0.24, { rz: a - Math.PI / 2 }); }
    b.sph('matte', 0.4, '#20120c', 0, 1.14, 0.12, { half: 0.5, s: [1, 0.98, 0.5] }); b.sph('glow', 0.24, '#ff7a1c', 0, 1.13, 0.2, { half: 0.5, s: [1.1, 0.5, 0.5] }); b.sph('glow', 0.13, '#ffd35a', 0.02, 1.15, 0.27, { half: 0.5, s: [1.1, 0.8, 0.5] });
    for (const x of [-0.2, 0.2]) b.cyl('matte', 0.05, 0.05, 0.34, '#5a3a22', x, 1.02, 0.24, { rz: Math.PI / 2, ry: 0.5 }); b.cyl('matte', 0.13, 0.16, 0.5, '#b04a30', 0, 1.9, -0.34); b.cyl('metal', 0.17, 0.17, 0.05, '#6c5c50', 0, 2.38, -0.34); tray(b, W, D * 1.25, '#c99a62');
  },
  deck(b, W, D, th) {
    b.box('gloss', W * 0.86, 1.08, 0.78, 0.06, '#d8dee2', 0, 1.0, -0.26, { top: '#f2f5f7' }); for (const y of [1.08, 1.54]) { b.box('gloss', W * 0.72, 0.36, 0.06, 0.03, '#2b2523', 0, y, 0.12); b.box('glow', W * 0.6, 0.2, 0.03, 0.02, '#ff9a3c', 0, y + 0.07, 0.14); for (const x of [-0.4, 0, 0.4]) b.sph('satin', 0.09, '#d98e3c', x * W * 0.42, y + 0.1, 0.17, { s: [1.2, 0.6, 0.4] }); b.cap('metal', 0.022, W * 0.46, BRASS, 0, y + 0.33, 0.2, { rz: Math.PI / 2 }); }
    b.box('gloss', W * 0.86, 0.12, 0.8, 0.04, th.accent, 0, 2.08, -0.26); for (const x of [-0.3, 0, 0.3]) b.cyl('satin', 0.04, 0.04, 0.04, DARK, x, 1.96, 0.14, { rx: Math.PI / 2 }); b.cyl('metal', 0.09, 0.09, 0.32, STEEL, W * 0.26, 2.18, -0.4); tray(b, W, D * 1.1, '#c99a62');
  },
  grill(b, W, D, th) {
    b.box('metal', W * 0.88, 0.16, 0.76, 0.03, '#8d969c', 0, 1.0, -0.24); b.box('satin', W * 0.8, 0.03, 0.62, 0.01, '#2a2523', 0, 1.16, -0.24); for (let i = 0; i < 8; i++) { const x = -W * 0.3 + (i % 4) * W * 0.2, z = i < 4 ? -0.38 : -0.1; b.cyl('satin', 0.12, 0.12, 0.05, i % 3 ? '#6e3a20' : '#8f4a2a', x, 1.185, z); if (i % 3 === 0) b.box('gloss', 0.2, 0.015, 0.2, 0.005, '#ffc52e', x, 1.235, z, { ry: i }); }
    b.box('glow', W * 0.7, 0.03, 0.03, 0.01, '#ff6a1f', 0, 1.06, 0.15); b.box('gloss', W * 0.9, 0.16, 0.6, 0.05, th.accent, 0, 2.02, -0.34); b.box('metal', W * 0.6, 0.16, 0.4, 0.04, STEEL, 0, 2.18, -0.36); for (const x of [-W * 0.42, W * 0.42]) b.box('metal', 0.05, 1.05, 0.05, 0.015, STEEL, x, 1.0, -0.56); b.box('metal', W * 0.86, 0.9, 0.04, 0.01, '#b8c0c5', 0, 1.14, -0.6); tray(b, W, D);
  },
  fryer(b, W, D, th) {
    b.box('metal', W * 0.84, 0.34, 0.72, 0.04, '#aab3b9', 0, 1.0, -0.26); for (const x of [-0.44, 0.44]) { b.box('gloss', 0.66, 0.02, 0.5, 0.01, '#e8a52e', x, 1.33, -0.26); b.box('metal', 0.5, 0.2, 0.4, 0.03, '#6f787e', x, 1.36, -0.26); for (let i = 0; i < 9; i++) b.box('satin', 0.04, 0.2, 0.04, 0.01, i % 2 ? '#ffce4a' : '#eaa62c', x - 0.18 + (i % 5) * 0.09, 1.46, -0.36 + (i % 3) * 0.1, { rz: (i % 3 - 1) * 0.4, rx: (i % 2) * 0.4 }); b.cap('satin', 0.03, 0.3, DARK, x, 1.55, 0.12, { rx: 1.1 }); }
    b.box('metal', W * 0.84, 0.5, 0.05, 0.02, '#c4ccd1', 0, 1.34, -0.6); b.box('gloss', W * 0.84, 0.16, 0.14, 0.05, th.accent, 0, 1.82, -0.56); b.box('glow', 0.06, 0.04, 0.02, 0.01, '#ff5a3c', -0.2, 1.86, -0.48); b.box('glow', 0.06, 0.04, 0.02, 0.01, '#54ffa0', 0.2, 1.86, -0.48); tray(b, W, D);
  },
  roaster(b, W, D, th) {
    b.box('satin', W * 0.8, 0.14, 0.8, 0.04, DARK, -0.02, 1.0, -0.26); b.cyl('gloss', 0.43, 0.43, 0.92, th.accent, -0.3, 1.12, -0.26, { rz: Math.PI / 2, seg: 28, bev: 0.05 }); for (const x of [-0.72, -0.3, 0.12]) b.cyl('metal', 0.445, 0.445, 0.05, BRASS, x, 1.555, -0.26, { rz: Math.PI / 2, seg: 28 });
    b.cyl('metal', 0.38, 0.38, 0.07, STEEL, 0.2, 1.545, -0.26, { rz: Math.PI / 2, seg: 24 }); b.cyl('glass', 0.15, 0.15, 0.03, '#ffd9a0', 0.25, 1.62, -0.2, { rz: Math.PI / 2 }); b.cyl('metal', 0.31, 0.1, 0.36, STEEL, -0.3, 1.98, -0.26, { seg: 22 }); b.cyl('matte', 0.27, 0.27, 0.03, '#5a3218', -0.3, 2.32, -0.26); b.sph('matte', 0.2, '#4a2612', -0.3, 2.33, -0.26, { s: [1, 0.4, 1] });
    b.cyl('metal', 0.07, 0.07, 0.75, STEEL, -W * 0.4, 1.7, -0.5); b.cyl('metal', 0.12, 0.09, 0.08, BRASS, -W * 0.4, 2.44, -0.5); b.cyl('metal', 0.4, 0.34, 0.2, STEEL, W * 0.29, 1.08, -0.2, { seg: 26 }); b.cyl('matte', 0.35, 0.35, 0.02, '#3b2010', W * 0.29, 1.265, -0.2, { seg: 24 }); b.box('metal', 0.62, 0.03, 0.05, 0.01, BRASS, W * 0.29, 1.3, -0.2, { ry: 0.6 }); b.sph('metal', 0.05, BRASS, W * 0.29, 1.34, -0.2);
    b.box('gloss', 0.26, 0.3, 0.08, 0.03, DARK, -W * 0.38, 1.16, 0.14); b.box('glow', 0.18, 0.07, 0.012, 0.004, '#ffb84a', -W * 0.38, 1.35, 0.183); b.box('glow', 0.05, 0.05, 0.012, 0.004, '#54ffa0', -W * 0.38, 1.23, 0.183); tray(b, W, D);
  },
  blender(b, W, D, th) {
    ['#ff7fae', '#7ed36b', '#ffb545', '#9a6ff0'].forEach((c, i) => { const x = -W * 0.33 + i * W * 0.22; b.box('gloss', 0.3, 0.24, 0.32, 0.07, i % 2 ? '#fbf6ec' : th.accent, x, 1.0, -0.3); b.cyl('metal', 0.09, 0.11, 0.05, STEEL, x, 1.24, -0.3); b.cyl('glass', 0.15, 0.1, 0.42, '#ffffff', x, 1.28, -0.3); b.cyl('gloss', 0.128, 0.09, 0.3, c, x, 1.29, -0.3, { top: tint(c, 0.35) }); b.cyl('satin', 0.155, 0.155, 0.05, DARK, x, 1.69, -0.3); b.cyl('satin', 0.05, 0.06, 0.05, DARK, x, 1.74, -0.3); b.box('glow', 0.04, 0.04, 0.02, 0.01, '#54ffa0', x, 1.1, -0.13); });
    b.cyl('satin', 0.2, 0.13, 0.12, '#fff4e0', W * 0.4, 1.0, 0.12); [['#ff9a3d', 0, 0], ['#e33b4e', 0.09, 0.05], ['#ffd23f', -0.08, 0.04]].forEach(([c, x, z]) => b.sph('gloss', 0.085, c, W * 0.4 + x, 1.16, 0.12 + z)); tray(b, W, D, '#fff4e0');
  },
  neta(b, W, D, th) {
    b.box('satin', W * 0.94, 0.12, 0.84, 0.03, '#d9ae72', 0, 1.0, -0.2, { top: '#eccb95' }); b.box('glass', W * 0.88, 0.32, 0.46, 0.1, '#eaf8ff', 0, 1.12, -0.32); ['#ff7e4a', '#f2574a', '#ffe0d0', '#ff9d6b', '#d8392f', '#fff3e4', '#ff7e4a'].forEach((c, i) => b.box('gloss', W * 0.1, 0.08, 0.3, 0.03, c, -W * 0.36 + i * W * 0.12, 1.14, -0.32)); b.box('metal', W * 0.9, 0.04, 0.48, 0.015, STEEL, 0, 1.44, -0.32);
    for (const x of [-W * 0.42, W * 0.42]) b.box('satin', 0.07, 1.1, 0.07, 0.02, '#6b4427', x, 1.0, -0.56); b.box('satin', W, 0.09, 0.2, 0.02, '#6b4427', 0, 2.08, -0.56); for (let i = 0; i < 4; i++) b.box('fabric', W * 0.22, 0.34, 0.02, 0.008, i % 2 ? '#fff8ea' : th.accent, -W * 0.36 + i * W * 0.24, 1.74, -0.5); tray(b, W, D, '#5a3a22');
  },
  steamer(b, W, D, th) {
    for (const [x, n] of [[-W * 0.26, 3], [W * 0.05, 4], [W * 0.33, 2]]) { b.cyl('metal', 0.26, 0.24, 0.12, '#7d868c', x, 1.0, -0.28); for (let i = 0; i < n; i++) { b.cyl('satin', 0.24, 0.24, 0.15, i % 2 ? '#dcae69' : '#e8c284', x, 1.12 + i * 0.16, -0.28, { bev: 0.012 }); b.tor('satin', 0.24, 0.014, '#a5713a', x, 1.14 + i * 0.16, -0.28, { rx: Math.PI / 2 }); } b.cyl('satin', 0.2, 0.25, 0.06, '#d19f58', x, 1.12 + n * 0.16, -0.28); b.sph('satin', 0.035, '#8a5a2c', x, 1.2 + n * 0.16, -0.28); }
    b.box('fabric', W * 0.9, 0.18, 0.03, 0.01, th.accent, 0, 0.72, D / 2 + 0.05); tray(b, W, D, '#5a3a22');
  },
  kettle(b, W, D, th) {
    b.box('satin', W * 0.88, 0.07, 0.66, 0.02, '#6b4427', 0, 1.0, -0.26); b.sph('satin', 0.26, '#2e2b2c', -W * 0.24, 1.3, -0.28, { s: [1, 0.82, 1] }); b.cyl('metal', 0.1, 0.13, 0.05, '#57504c', -W * 0.24, 1.48, -0.28); b.sph('metal', 0.03, BRASS, -W * 0.24, 1.56, -0.28); b.tor('metal', 0.18, 0.018, BRASS, -W * 0.24, 1.52, -0.28, { arc: Math.PI }); b.cap('satin', 0.035, 0.18, '#2e2b2c', -W * 0.24 + 0.28, 1.36, -0.28, { rz: -0.8 });
    for (const [x, c] of [[W * 0.06, '#8dbf55'], [W * 0.22, '#fff3dc'], [W * 0.38, '#7a4a2a']]) { b.cyl('satin', 0.12, 0.12, 0.3, th.accent, x, 1.07, -0.34); b.cyl('metal', 0.125, 0.125, 0.05, BRASS, x, 1.36, -0.34); b.cyl('gloss', 0.09, 0.065, 0.1, '#f5efe2', x, 1.07, 0.0); b.cyl('gloss', 0.075, 0.075, 0.01, c, x, 1.155, 0.0); } b.cyl('satin', 0.045, 0.02, 0.2, '#e3c28e', W * 0.06, 1.18, 0.02, { rz: 0.4 }); tray(b, W, D * 1.2, '#5a3a22');
  },
  pots(b, W, D, th) {
    b.box('metal', W * 0.88, 0.14, 0.76, 0.03, '#8d969c', 0, 1.0, -0.26); for (const [x, c] of [[-W * 0.24, '#f0c376'], [W * 0.24, '#dd5a33']]) { b.tor('glow', 0.24, 0.018, '#4d9dff', x, 1.15, -0.26, { rx: Math.PI / 2 }); b.cyl('metal', 0.34, 0.33, 0.5, STEEL, x, 1.17, -0.26, { seg: 24 }); b.tor('metal', 0.34, 0.025, '#e9eef1', x, 1.67, -0.26, { rx: Math.PI / 2 }); b.cyl('gloss', 0.31, 0.31, 0.02, c, x, 1.63, -0.26); for (const s of [-1, 1]) { b.tor('metal', 0.07, 0.018, '#9aa3a9', x + s * 0.36, 1.5, -0.26, { ry: Math.PI / 2 }); b.cyl('metal', 0.09, 0.07, 0.14, '#b9c1c6', x + s * 0.12, 1.6, -0.2); b.cap('satin', 0.02, 0.3, '#5a3a22', x + s * 0.12, 1.86, -0.02, { rx: 0.9 }); } }
    b.box('fabric', W * 0.9, 0.18, 0.03, 0.01, th.accent, 0, 0.72, D / 2 + 0.05); tray(b, W, D, '#4a2d1c');
  },
  trompo(b, W, D, th) {
    b.box('metal', W * 0.44, 0.14, 0.7, 0.03, '#8d969c', W * 0.2, 1.0, -0.26); b.box('satin', W * 0.4, 0.03, 0.58, 0.01, '#2a2523', W * 0.2, 1.14, -0.26); for (let i = 0; i < 6; i++) b.cyl('satin', 0.13, 0.13, 0.018, i % 2 ? '#f5cd6d' : '#eebb51', W * 0.06 + (i % 3) * W * 0.14, 1.17, i < 3 ? -0.4 : -0.12);
    const x = -W * 0.27; b.cyl('metal', 0.28, 0.3, 0.06, STEEL, x, 1.0, -0.24); b.cyl('metal', 0.025, 0.025, 1.15, STEEL, x, 1.05, -0.24, { seg: 8 }); for (let i = 0; i < 8; i++) b.cyl('satin', 0.12 + i * 0.017, 0.11 + i * 0.017, 0.105, i % 2 ? '#b5482a' : '#cd6438', x, 1.12 + i * 0.1, -0.24, { bev: 0.03 }); b.sph('gloss', 0.14, '#f7c531', x, 1.98, -0.24, { s: [1, 0.85, 1] }); for (let i = 0; i < 5; i++) b.cone('satin', 0.035, 0.18, '#4f9a3f', x + Math.cos(i * 1.26) * 0.05, 2.06, -0.24 + Math.sin(i * 1.26) * 0.05, { rz: -Math.cos(i * 1.26) * 0.5, rx: Math.sin(i * 1.26) * 0.5 });
    b.box('metal', 0.08, 0.95, 0.4, 0.02, '#6f787e', x - 0.34, 1.05, -0.24); for (let i = 0; i < 4; i++) b.box('glow', 0.02, 0.12, 0.3, 0.01, '#ff6a1f', x - 0.29, 1.14 + i * 0.2, -0.24); tray(b, W, D, '#d99a55');
  },
  warmer(b, W, D, th) {
    b.box('gloss', W * 0.86, 0.12, 0.74, 0.04, th.accent, 0, 1.0, -0.24); b.box('glass', W * 0.82, 0.7, 0.66, 0.04, '#fff3dc', 0, 1.12, -0.24); b.box('gloss', W * 0.86, 0.12, 0.74, 0.04, '#d8392f', 0, 1.82, -0.24); b.box('glow', W * 0.6, 0.03, 0.2, 0.01, '#ffb14a', 0, 1.79, -0.24);
    const R = seeded(7); for (let i = 0; i < 44; i++) b.add('satin', cachedGeo('chip', () => new THREE.CylinderGeometry(0.07, 0.07, 0.012, 3)), i % 2 ? '#f7c04a' : '#eaa52f', (R() - 0.5) * W * 0.68, 1.15 + R() * 0.26, -0.24 + (R() - 0.5) * 0.48, { rx: R() * 3, ry: R() * 3, s: 1.5 }); b.cyl('gloss', 0.13, 0.11, 0.24, '#ffd23f', W * 0.36, 1.0, 0.16); b.cyl('gloss', 0.13, 0.11, 0.24, '#d8392f', -W * 0.36, 1.0, 0.16); tray(b, W, D, '#d99a55');
  }
};
const STEAMY = { espresso: 1, roaster: 2.4, pots: 2.2, steamer: 2, kettle: 1.4, grill: 1.2, dome: 0.7, deck: 0.6, trompo: 1, fryer: 0.8, waffle: 0.7 };
const machineFor = s => saveData.currentShop === 'coffee' && ['roastDrum1', 'roastDrum2', 'masterRoaster'].includes(s.id) ? 'roaster' : SHOP_LOOKS[saveData.currentShop].machines[s.itemType === 'primary' ? 0 : s.itemType === 'secondary' ? 1 : 2];
function buildStation(s, th) { const b = new Batch(); counterBase(b, s.w, s.d, th); MACHINES[machineFor(s)](b, s.w, s.d, th); return b; }
