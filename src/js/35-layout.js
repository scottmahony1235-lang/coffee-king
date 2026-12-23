// Floor plan. Each region is one unlockable part of the building; touching regions join up into one walkable space.
const REGIONS = [
  { id: 'hall', name: 'Main Hall', x0: -11.5, x1: 11.5, z0: -9, z1: 9, indoor: true, on: () => true },
  { id: 'bakery', name: 'Bakery', pad: 'bakeryWing', x0: -23, x1: -11.5, z0: -9, z1: 9, indoor: true },
  { id: 'patio', name: 'Patio', pad: 'patioWing', x0: -11.5, x1: 11.5, z0: 9, z1: 19.4 },
  { id: 'vip', name: 'VIP Lounge', pad: 'vipWing', x0: -11.5, x1: 9.3, z0: -17.8, z1: -9, indoor: true },
  { id: 'exec', name: 'Executive Floor', x0: -11.5, x1: 9.3, z0: -24.8, z1: -17.8, indoor: true, lvl: 7, on: st => !!st.unlockedPads.vipWing && st.lvl >= 7 },
  { id: 'garden', name: 'Sky Garden', pad: 'gardenWing', x0: -23, x1: -11.5, z0: 9, z1: 18.6 },
  { id: 'delivery', name: 'Delivery Hub', pad: 'deliveryWing', x0: -23, x1: -11.5, z0: -17.8, z1: -9, indoor: true },
  { id: 'roastery', name: 'Roastery', pad: 'grandRoasteryWing', x0: -35, x1: -23, z0: -9, z1: 7.6, indoor: true },
  { id: 'dessert', name: 'Dessert Gallery', pad: 'dessertGalleryWing', x0: -35, x1: -23, z0: -19.4, z1: -9, indoor: true },
  { id: 'courier', name: 'Courier Bay', x0: -31, x1: -23, z0: 9, z1: 14.6, lvl: 7, on: st => !!st.unlockedPads.gardenWing && st.lvl >= 7 },
  { id: 'sunroom', name: 'Sunroom', pad: 'sunroomWing', x0: -11.5, x1: 11.5, z0: 19.4, z1: 28.7 },
  { id: 'merch', name: 'Boutique', pad: 'merchWing', x0: 11.5, x1: 22, z0: 5.3, z1: 23.8, indoor: true }
];
REGIONS.forEach(r => { if (r.pad) { r.on = st => !!st.unlockedPads[r.pad]; r.lvl = PAD_DEFS.find(p => p.id === r.pad).reqLvl; } });

// Street doors, as gaps in outside walls: [region, side, from, to]
const DOORS = [['hall', 's', 0.1, 3.7], ['patio', 's', 0.1, 3.5], ['patio', 's', -6.4, -4.8], ['sunroom', 's', 1.7, 5.0], ['sunroom', 's', -5.0, -1.7], ['merch', 's', 13.0, 16.4]];
const ROADS = [{ x0: 13.2, x1: 17.6, z0: -46, z1: 4.6 }, { x0: 13.2, x1: 70, z0: 0.4, z1: 4.6 }];
const SIDEWALK_Z = 31.2, HOLIDAY_SPOT = { x: -10.3, z: 7.9 };

let openRegions = [], wallSegs = [], wallColliders = [];
function refreshLayout() {
  const st = curState();
  openRegions = REGIONS.filter(r => r.on(st));
  wallSegs = [];
  for (const r of openRegions) {
    for (const side of ['n', 's', 'w', 'e']) {
      const horiz = side === 'n' || side === 's';
      const line = side === 'n' ? r.z0 : side === 's' ? r.z1 : side === 'w' ? r.x0 : r.x1;
      let parts = [[horiz ? r.x0 : r.z0, horiz ? r.x1 : r.z1]];
      const cut = (a, b) => { parts = parts.flatMap(([p, q]) => b <= p || a >= q ? [[p, q]] : [[p, a], [b, q]].filter(([u, v]) => v - u > 0.3)); };
      for (const o of openRegions) {
        if (o === r) continue;
        const oLine = side === 'n' ? o.z1 : side === 's' ? o.z0 : side === 'w' ? o.x1 : o.x0;
        if (Math.abs(oLine - line) < 0.06) cut(horiz ? o.x0 : o.z0, horiz ? o.x1 : o.z1);
      }
      for (const [a, b] of parts) wallSegs.push({ region: r, side, horiz, line, a, b });
    }
  }
  wallColliders = [];
  for (const s of wallSegs) {
    let parts = [[s.a, s.b]];
    for (const [rid, side, a, b] of DOORS) if (rid === s.region.id && side === s.side) parts = parts.flatMap(([p, q]) => b <= p || a >= q ? [[p, q]] : [[p, a], [b, q]].filter(([u, v]) => v - u > 0.1));
    s.solid = parts;
    for (const [p, q] of parts) wallColliders.push(s.horiz ? { x: (p + q) / 2, z: s.line, hw: (q - p) / 2, hd: 0.14 } : { x: s.line, z: (p + q) / 2, hw: 0.14, hd: (q - p) / 2 });
  }
  colliderCache = null;
  Nav.build();
}
function frontEdge() { const has = id => openRegions.some(r => r.id === id); return has('sunroom') ? 28.7 : has('patio') ? 19.4 : 9; }

const world = {
  player: { x: 0.4, z: 1.6, vx: 0, vz: 0, angle: 0, stack: [], walkPhase: 0, leanX: 0, leanZ: 0, bounce: 0, serveCd: 0, cleanCd: 0, padCd: 0, billCd: 0, vacCd: 0 },
  stations: [], tables: [],
  registers: [
    { id: 'reg1', x: 2.8, z: -1.5, w: 3.8, d: 1.35, stock: [], checkoutCd: 0, cashMat: REG1_CASH_MAT, active: true, slots: [[2.8, 0.4], [2.75, 1.55], [2.35, 2.6], [1.45, 3.35], [1.0, 4.45]] },
    { id: 'reg2', x: -2.8, z: -1.5, w: 3.0, d: 1.35, stock: [], checkoutCd: 0, cashMat: REG2_CASH_MAT, active: false, slots: [[-2.8, 0.4], [-2.9, 1.55], [-3.4, 2.55], [-4.15, 3.4], [-4.2, 4.6]] },
    { id: 'reg3', x: 13.6, z: 7.4, w: 2.2, d: 1.45, stock: [], checkoutCd: 0, cashMat: { x: 15.6, z: 7.4 }, active: false, slots: [[13.6, 9.3], [13.7, 10.5], [14.2, 11.6], [14.8, 12.6], [15.0, 13.8]] }
  ],
  dtCounter: { x: 9.85, z: DT_WIN_CENTER_Z, w: 1.55, d: 3.6, stock: [], checkoutCd: 0 },
  dtLedge: { x: 12.0, z: DT_WIN_CENTER_Z, w: 0.85, d: 3.6 },
  trash: { x: -9.6, z: -3.2, w: 1.05, d: 1.05 },
  customers: [], vehicles: [], workers: [], cashPiles: [], flyingArcs: [], particles: [], floats: [],
  spawnCustTimer: 0.25, spawnVehTimer: 1.0,
  cat: { x: -5, z: 2, angle: 0, state: 'sit', t: 3, walkAmp: 0, walkPhase: 0, petCd: 0, happy: 0 }
};

// Solid decor: pad id -> half extents
const DECOR_SOLID = {
  patioPlanterW: [0.62, 0.62], patioPlanterE: [0.62, 0.62], fountain: [1.05, 1.05], bagRack: [0.75, 0.42], tipJar: [0.48, 0.48], pastryCounter: [1.15, 0.65],
  plantDecor: [0.55, 0.36], loungeBench: [1.15, 0.48], dtPrepCounter: [0.84, 0.7], dtBagStation: [0.84, 0.7], dtFastLane: [0.44, 0.24], dtTipBell: [0.38, 0.38],
  mobileShelf: [1.12, 0.52], courierBell: [0.4, 0.4], expressBoard: [1.0, 0.22], roasteryBaristaPad1: [1.12, 0.66], roasteryBaristaPad2: [1.05, 1.05],
  dessertBakerPad: [1.12, 0.66], sunroomPlanter1: [0.66, 0.66], sunroomPlanter2: [0.66, 0.66], sunroomFountain: [1.65, 1.65], merchMugsShelf: [0.9, 0.4],
  merchBeansShelf: [0.9, 0.4], merchApparelRack: [0.72, 0.32], expressCourierPad1: [1.0, 0.75], expressCourierPad2: [1.0, 0.75], vipPrestigeStatue: [0.82, 0.82], empireCrownPad: [1.15, 1.15]
};
let colliderCache = null;
function getColliders() {
  if (colliderCache) return colliderCache;
  const list = wallColliders.slice(), up = curState().unlockedPads;
  for (const r of world.registers) if (r.active) list.push({ x: r.x, z: r.z, hw: r.w * 0.5, hd: r.d * 0.5 });
  list.push({ x: world.trash.x, z: world.trash.z, hw: 0.45, hd: 0.45 });
  if (getActiveHoliday()) list.push({ x: HOLIDAY_SPOT.x, z: HOLIDAY_SPOT.z, hw: 0.5, hd: 0.5 });
  for (const s of world.stations) if (s.active) list.push({ x: s.x, z: s.z, hw: s.w * 0.5, hd: s.d * 0.5 });
  for (const t of world.tables) if (t.active) list.push({ x: t.x, z: t.z, hw: 0.76, hd: 0.76 });
  if (up.driveThruLane) list.push({ x: world.dtCounter.x, z: world.dtCounter.z, hw: 0.7, hd: 1.6 });
  for (const p of PAD_DEFS) if (up[p.id] && DECOR_SOLID[p.id]) list.push({ x: p.x, z: p.z, hw: DECOR_SOLID[p.id][0], hd: DECOR_SOLID[p.id][1] });
  return colliderCache = list;
}

function resolveCollisions(ent, radius = 0.4) {
  for (const c of getColliders()) {
    const dx = ent.x - c.x, dz = ent.z - c.z, ox = c.hw + radius - Math.abs(dx), oz = c.hd + radius - Math.abs(dz);
    if (ox > 0 && oz > 0) { if (ox < oz) ent.x += dx >= 0 ? ox : -ox; else ent.z += dz >= 0 ? oz : -oz; }
  }
  let bx = 0, bz = 0, bd = Infinity;
  for (const r of openRegions) {
    const cx = clamp(ent.x, r.x0, r.x1), cz = clamp(ent.z, r.z0, r.z1), d = Math.hypot(cx - ent.x, cz - ent.z);
    if (d < bd) { bd = d; bx = cx; bz = cz; }
  }
  if (bd > 0) { ent.x = bx; ent.z = bz; }
}

// Grid A* so guests and staff walk around furniture instead of through it.
const Nav = {
  cs: 0.4, x0: -38, z0: -27, w: 168, h: 152, version: 0,
  build() {
    const n = this.w * this.h;
    if (!this.grid) { this.grid = new Uint8Array(n); this.g = new Float32Array(n); this.from = new Int32Array(n); this.mark = new Int32Array(n); this.run = 0; }
    this.grid.fill(0); this.version++;
    const block = (x0, x1, z0, z1, v = 1) => {
      const i0 = Math.max(0, Math.ceil((x0 - this.x0) / this.cs - 0.5)), i1 = Math.min(this.w - 1, Math.floor((x1 - this.x0) / this.cs - 0.5));
      const j0 = Math.max(0, Math.ceil((z0 - this.z0) / this.cs - 0.5)), j1 = Math.min(this.h - 1, Math.floor((z1 - this.z0) / this.cs - 0.5));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) this.grid[j * this.w + i] = v;
    };
    const st = curState();
    for (const r of REGIONS) if (!r.on(st)) block(r.x0, r.x1, r.z0, r.z1);
    for (const r of ROADS) block(r.x0 - 1.2, r.x1, r.z0, r.z1);
    // keep the front walkway open across lots that aren't built yet
    if (!openRegions.some(r => r.id === 'patio')) block(0.4, 3.4, 9, 19.4, 0);
    if (!openRegions.some(r => r.id === 'sunroom')) block(0.4, 3.4, 19.4, 28.7, 0);
    const pad = 0.33;
    for (const c of getColliders()) block(c.x - c.hw - pad, c.x + c.hw + pad, c.z - c.hd - pad, c.z + c.hd + pad);
  },
  cell(x, z) { return [clamp(Math.floor((x - this.x0) / this.cs), 0, this.w - 1), clamp(Math.floor((z - this.z0) / this.cs), 0, this.h - 1)]; },
  cx(i) { return this.x0 + (i + 0.5) * this.cs; }, cz(j) { return this.z0 + (j + 0.5) * this.cs; },
  nearestFree(i, j) {
    if (!this.grid[j * this.w + i]) return [i, j];
    for (let r = 1; r < 12; r++) {
      let best = null, bd = 1e9;
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= this.w || b >= this.h || this.grid[b * this.w + a]) continue;
        const d = di * di + dj * dj; if (d < bd) { bd = d; best = [a, b]; }
      }
      if (best) return best;
    }
    return [i, j];
  },
  clear(ax, az, bx, bz) {
    const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.18);
    for (let k = 0; k <= n; k++) { const [i, j] = this.cell(ax + (bx - ax) * k / n, az + (bz - az) * k / n); if (this.grid[j * this.w + i]) return false; }
    return true;
  },
  path(ax, az, bx, bz) {
    const end = { x: bx, z: bz };
    if (this.clear(ax, az, bx, bz)) return [end];
    const [si, sj] = this.nearestFree(...this.cell(ax, az)), [gi, gj] = this.nearestFree(...this.cell(bx, bz));
    const W = this.w, start = sj * W + si, goal = gj * W + gi, run = ++this.run, { g, from, mark, grid } = this;
    const heapN = [], heapF = [];
    const push = (n, f) => { let k = heapN.length; heapN.push(n); heapF.push(f); while (k) { const p = (k - 1) >> 1; if (heapF[p] <= f) break; heapN[k] = heapN[p]; heapF[k] = heapF[p]; k = p; } heapN[k] = n; heapF[k] = f; };
    const pop = () => {
      const top = heapN[0], n = heapN.pop(), f = heapF.pop(), len = heapN.length;
      if (len) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= len) break; if (c + 1 < len && heapF[c + 1] < heapF[c]) c++; if (heapF[c] >= f) break; heapN[k] = heapN[c]; heapF[k] = heapF[c]; k = c; } heapN[k] = n; heapF[k] = f; }
      return top;
    };
    const est = n => { const dx = Math.abs(n % W - gi), dz = Math.abs(Math.floor(n / W) - gj); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    g[start] = 0; from[start] = -1; mark[start] = run; push(start, est(start));
    let found = false, guard = 0;
    while (heapN.length && guard++ < 26000) {
      const cur = pop(); if (cur === goal) { found = true; break; }
      const ci = cur % W, cj = Math.floor(cur / W);
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= W || j >= this.h) continue;
        const nx = j * W + i; if (grid[nx]) continue;
        if (di && dj && (grid[cj * W + i] || grid[j * W + ci])) continue;
        const ng = g[cur] + (di && dj ? 1.414 : 1);
        if (mark[nx] !== run || ng < g[nx] - 0.001) { mark[nx] = run; g[nx] = ng; from[nx] = cur; push(nx, ng + est(nx)); }
      }
    }
    if (!found) return [end];
    const cells = []; for (let n = goal; n !== -1; n = from[n]) cells.push({ x: this.cx(n % W), z: this.cz(Math.floor(n / W)) });
    cells.reverse(); cells.push(end);
    const out = []; let px = ax, pz = az, k = 0;
    while (k < cells.length - 1) {
      let far = k; for (let q = Math.min(cells.length - 1, k + 40); q > k; q--) if (this.clear(px, pz, cells[q].x, cells[q].z)) { far = q; break; }
      if (far === k) far = k + 1;
      out.push(cells[far]); px = cells[far].x; pz = cells[far].z; k = far;
    }
    if (!out.length) out.push(end);
    return out;
  }
};

// Walk an entity to a point along a cached path. Returns the remaining straight-line distance.
function navMove(e, tx, tz, spd, dt) {
  const dist = Math.hypot(tx - e.x, tz - e.z);
  if (dist <= 0.07) { e.walkAmp = damp(e.walkAmp || 0, 0, 12, dt); return dist; }
  let n = e.nav;
  if (!n || n.v !== Nav.version || Math.hypot(n.tx - tx, n.tz - tz) > 0.12) n = e.nav = { v: Nav.version, tx, tz, pts: Nav.path(e.x, e.z, tx, tz), i: 0 };
  while (n.i < n.pts.length - 1 && Math.hypot(n.pts[n.i].x - e.x, n.pts[n.i].z - e.z) < 0.2) n.i++;
  const p = n.pts[n.i], last = n.i === n.pts.length - 1, dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || 0.001;
  const v = last && d < 0.7 ? Math.max(0.6, spd * d / 0.7) : spd, step = Math.min(d, v * dt);
  e.x += dx / d * step; e.z += dz / d * step;
  e.angle = lerpAngle(e.angle || 0, Math.atan2(dx, dz), 1 - Math.exp(-11 * dt));
  e.walkPhase = (e.walkPhase || 0) + dt * v * 2.6;
  e.walkAmp = damp(e.walkAmp || 0, 1, 10, dt);
  return dist;
}

const STATION_DEFS = [
  ['primary1', 'primary', -7.4, -6.4, 2.4, 1.5, 6], ['machine2', 'primary', -3.2, -6.4, 2.4, 1.5, 6], ['machine3', 'primary', 1.0, -6.4, 2.4, 1.5, 6],
  ['deckOven1', 'secondary', -19.2, -6.2, 2.5, 1.55, 6], ['deckOven2', 'secondary', -14.8, -6.2, 2.5, 1.55, 6], ['pastryCase', 'secondary', -19.2, -1.0, 2.5, 1.5, 6],
  ['coldTap1', 'specialty', -8.2, 12.0, 2.4, 1.5, 6], ['coldTap2', 'specialty', 8.2, 12.0, 2.4, 1.5, 6], ['masterRoaster', 'specialty', -5.4, -15.2, 2.7, 1.65, 8],
  ['pourOverBar', 'specialty', -19.2, 11.6, 2.5, 1.5, 8], ['roasteryBar', 'primary', -10.0, -15.2, 2.3, 1.5, 8], ['roastDrum1', 'primary', -28.0, -6.4, 2.3, 1.6, 10],
  ['roastDrum2', 'primary', -31.8, -6.4, 2.3, 1.6, 10], ['coldBrewTower', 'specialty', -28.0, -1.6, 2.3, 1.6, 10], ['macaronCase', 'secondary', -28.0, -16.4, 2.3, 1.55, 10],
  ['cakeDisplay', 'secondary', -31.8, -16.4, 2.3, 1.55, 10], ['pastryOven3', 'secondary', -28.0, -11.4, 2.3, 1.55, 10]
];
const TABLE_DEFS = [
  ['table1', -6.8, 4.4], ['table2', -1.6, 4.4], ['table3', 3.6, 4.4], ['table4', 8.2, 4.4], ['table5', -19.0, 4.8], ['table6', -14.6, 4.8],
  ['table7', -7.8, 16.4, 'patio'], ['table8', -3.4, 16.4, 'patio'], ['table9', 3.4, 16.4, 'patio'], ['table10', 7.8, 16.4, 'patio'],
  ['vipBooth1', 0.4, -15.0, 'vip'], ['vipBooth2', 5.4, -15.0, 'vip'], ['gardenTable1', -19.0, 16.0, 'patio'], ['gardenTable2', -14.2, 16.0, 'patio'],
  ['table15', -10.8, 4.8], ['table16', -14.8, 11.6, 'patio'], ['table17', -8.2, 22.8, 'patio'], ['table18', -3.6, 22.8, 'patio'], ['table19', 3.6, 22.8, 'patio'], ['table20', 8.2, 22.8, 'patio'],
  ['roasteryTastingTable1', -28.0, 5.0], ['roasteryTastingTable2', -31.6, 5.0], ['dessertTable1', -24.8, -16.4], ['dessertTable2', -24.8, -10.4], ['merchTable', 13.2, 16.0],
  ['vipLoungeBooth3', -5.4, -21.8, 'vip'], ['vipLoungeBooth4', 0.4, -21.8, 'vip']
];
// Nudge a few pads so their furniture never overlaps walls or neighbours, and wing pads sit on the near side of the wall they open.
Object.entries({ roastDrum2: [-31.8, -6.4], cakeDisplay: [-31.8, -16.4], dessertTable2: [-24.8, -10.4], roasteryBar: [-10.0, -15.2], table15: [-11.0, 4.8], grandRoasteryWing: [-21.7, -3.4], dessertGalleryWing: [-21.6, -12.8], sunroomWing: [0, 18.5], merchWing: [10.1, 7.4] }).forEach(([id, [x, z]]) => { const p = PAD_DEFS.find(q => q.id === id); p.x = x; p.z = z; });

function buildWorldForShop() {
  const up = curState().unlockedPads;
  world.stations = STATION_DEFS.map(([id, itemType, x, z, w, d, maxReady]) => ({ id, itemType, x, z, w, d, maxReady, ready: id === 'primary1' ? 4 : 0, timer: 0, active: id === 'primary1' || !!up[id] }));
  for (const r of world.registers) { r.stock = []; r.checkoutCd = 0; r.active = r.id === 'reg1' || !!up[r.id]; }
  world.tables = TABLE_DEFS.map(([id, x, z, kind]) => {
    const t = { id, x, z, dirty: false, guest: null, active: id === 'table1' || id === 'table2' || !!up[id], patio: kind === 'patio', vip: kind === 'vip' };
    t.seats = [-1, 1].map((side, idx) => ({ idx, side, x: x + side * 1.12, z, seatY: 0.50, facing: side < 0 ? Math.PI / 2 : -Math.PI / 2, guest: null }));
    return t;
  });
  world.dtCounter.stock = [];
  Object.assign(world.player, { x: 0.4, z: 1.6, vx: 0, vz: 0, stack: [], angle: 0 });
  world.customers = []; world.vehicles = []; world.cashPiles = []; world.flyingArcs = []; world.particles = []; world.floats = []; world.workers = [];
  Object.assign(world.cat, { x: -5, z: 2, state: 'sit', t: 3, nav: null });
  world.spawnCustTimer = 0.25; world.spawnVehTimer = 1.0;
  rushActive = false; rushTimer = 0; rushCooldown = 40; comboCount = 0; comboTimer = 0; goldenSatchel = null; satchelCooldown = 26;
  royalCritic = null; criticCooldown = 48; cateringOrder = null; cateringCooldown = 62;
  refreshLayout(); syncWorkers();
  spawnFloorCash(REG1_CASH_MAT.x, REG1_CASH_MAT.z, 20);
  if (renderer3D) renderer3D.rebuildShop(true);
}
function syncWorkers() {
  const st = curState(), next = [];
  for (const def of STAFF_ROLES) for (let i = 0; i < Math.min(def.max, st.staff[def.role] || 0); i++) {
    next.push(world.workers.find(w => w.role === def.role && w.idx === i) || {
      id: `${def.role}_${i}`, role: def.role, idx: i, color: def.color, x: { barista: -7 + i * 1.9, cashier: [3.4, -2.2, 14.2][i], busser: -9 + i * 4.6, baker: -9.5 + i * 2.2, window: 8.5, vipHost: 5.2 }[def.role], z: { barista: -4.2, cashier: i === 2 ? 6.2 : -2.75, busser: 2.4, baker: -4.9, window: -3.6 + i * 1.3, vipHost: 2.2 }[def.role], angle: 0, walkPhase: Math.random() * 6, stack: [], actionCd: 0, hop: 1
    });
  }
  world.workers = next;
}
