// Every counter keeps a fixed number of each item, so one popular item can never crowd out the rest.
const ITEM_TYPES = ['primary', 'secondary', 'specialty'];
const countOf = (list, it) => { let n = 0; for (const x of list) if (x === it) n++; return n; };
const madeHere = it => world.stations.some(s => s.active && s.itemType === it);
const slotsPerItem = () => [12, 12, 6, 5][ITEM_TYPES.filter(madeHere).length];
const fits = (c, it) => it !== 'trash' && countOf(c.stock, it) < slotsPerItem();
const openCounters = () => { const list = world.registers.filter(r => r.active); if (curState().unlockedPads.driveThruLane) list.push(world.dtCounter); return list; };
function roomLeft(it, me) {
  let n = 0; const cap = slotsPerItem(); for (const c of openCounters()) n += Math.max(0, cap - countOf(c.stock, it));
  for (const w of world.workers) if (w !== me) n -= countOf(w.stack, it);
  return n;
}

// Items guests are waiting for that no counter has yet, most urgent first.
function getMissingDemandOrder() {
  const demand = [], push = it => { if (it && !demand.includes(it)) demand.push(it); };
  const regs = world.registers.filter(r => r.active).map(r => ({ r, q: queueOf(r) }));
  const cars = curState().unlockedPads.driveThruLane ? world.vehicles.filter(v => v.state === 'queue').sort((a, b) => b.z - a.z) : [];
  for (let slot = 0; slot < 5; slot++) {
    for (const { r, q } of regs) {
      const c = q[slot]; if (!c) continue;
      const need = q.slice(0, slot + 1).reduce((n, x) => n + (x.item === c.item ? x.qty - x.servedQty : 0), 0);
      if (r.stock.filter(x => x === c.item).length < need) push(c.item);
    }
    if (cars[slot] && !world.dtCounter.stock.includes(cars[slot].item)) push(cars[slot].item);
  }
  return demand;
}

function chooseStation(w, demand) {
  const claimed = {};
  for (const o of world.workers) if (o !== w && o.src) claimed[o.src] = (claimed[o.src] || 0) + Math.max(1, getWorkerCap() - o.stack.length);
  const free = world.stations.filter(s => s.active && s.ready > 0 && s.ready - (claimed[s.id] || 0) > 0);
  const score = s => s.ready - (claimed[s.id] || 0) - Math.hypot(s.x - w.x, s.z - w.z) * 0.22;
  const best = type => free.filter(s => s.itemType === type).sort((a, b) => score(b) - score(a))[0];
  for (const it of demand) { const s = best(it); if (s) return s; }
  const room = it => roomLeft(it, w) - countOf(w.stack, it), own = w.role === 'baker' ? 'secondary' : 'primary';
  for (const { it } of ITEM_TYPES.map(it => ({ it, r: room(it) + (it === own ? 1.5 : 0) })).filter(q => room(q.it) > 0).sort((a, b) => b.r - a.r)) { const s = best(it); if (s) return s; }
  return null;
}
function chooseCounter(w) {
  const st = curState(), dt = world.dtCounter;
  const front = st.unlockedPads.driveThruLane ? world.vehicles.filter(v => v.state === 'queue').sort((a, b) => b.z - a.z)[0] : null;
  if (front && !dt.stock.includes(front.item) && w.stack.includes(front.item)) return 'dt';
  const open = world.registers.filter(r => r.active && w.stack.some(it => fits(r, it)));
  const need = r => queueOf(r).some(c => w.stack.includes(c.item) && !r.stock.includes(c.item)) ? 1 : 0;
  open.sort((a, b) => need(b) - need(a) || (a.stock.length + Math.hypot(a.x - w.x, a.z - w.z) * 0.15) - (b.stock.length + Math.hypot(b.x - w.x, b.z - w.z) * 0.15));
  if (open[0]) return open[0].id;
  return st.unlockedPads.driveThruLane && w.stack.some(it => fits(dt, it)) ? 'dt' : null;
}

function updateWorkers(dt) {
  const st = curState(), spd = getWorkerSpeed(), cap = getWorkerCap();
  const act = Math.max(0.14, 0.48 - (st.upgrades.sTrain || 0) * 0.032), demand = getMissingDemandOrder();
  for (const w of world.workers) {
    w.actionCd = Math.max(0, w.actionCd - dt); w.hop = Math.max(0, (w.hop || 0) - dt * 2.5); w.idle = false;
    if (w.role === 'barista' || w.role === 'baker') {
      if (!w.unloading) {
        let s = w.src && world.stations.find(q => q.id === w.src);
        if (!s || s.ready <= 0 || (w.stack.length && roomLeft(s.itemType, w) <= countOf(w.stack, s.itemType) && !demand.includes(s.itemType))) { s = chooseStation(w, demand); w.src = s ? s.id : null; }
        if (s) {
          const tx = s.x + ((w.idx % 3) - 1) * 0.55, tz = s.z + s.d * 0.5 + 0.55;
          if (navMove(w, tx, tz, spd, dt) < 0.5 && w.actionCd <= 0) {
            w.angle = lerpAngle(w.angle, Math.PI, 0.4); s.ready--; s.pulse = 1; w.stack.push(s.itemType); w.actionCd = Math.min(0.16, act * 0.5);
          }
        }
        if (w.stack.length >= cap || (!s && w.stack.length)) { w.unloading = true; w.src = null; w.dest = null; }
        if (!s && !w.stack.length) { w.idle = true; navMove(w, -5.2 + w.idx * 1.25 + (w.role === 'baker' ? 0.6 : 0), -3.7, spd * 0.65, dt); }
      } else {
        if (!w.stack.length) { w.unloading = false; w.dest = null; continue; }
        const full = d => { const c = d === 'dt' ? world.dtCounter : world.registers.find(r => r.id === d); return !c || !w.stack.some(it => fits(c, it)); };
        if (!w.dest || full(w.dest)) w.dest = chooseCounter(w);
        if (!w.dest) { w.idle = true; w.stuck = (w.stuck || 0) + dt; if (w.stuck > 1.5 && demand.length && !w.stack.includes(demand[0])) { w.stack = []; w.unloading = false; w.stuck = 0; } navMove(w, -1 + w.idx * 1.1, -3.4, spd * 0.65, dt); continue; }
        const c = w.dest === 'dt' ? world.dtCounter : world.registers.find(r => r.id === w.dest);
        const tx = w.dest === 'dt' ? c.x - 1.35 : c.x - 0.75 + (w.idx % 3) * 0.55, tz = w.dest === 'dt' ? c.z + ((w.idx % 3) - 1) * 0.7 : c.z - c.d * 0.5 - 0.5;
        if (navMove(w, tx, tz, spd, dt) < 0.5 && w.actionCd <= 0) {
          let i = w.stack.findIndex(it => fits(c, it)); w.stuck = 0;
          const want = w.dest !== 'dt' && queueOf(c).find(q => w.stack.includes(q.item) && !c.stock.includes(q.item)); if (i < 0) { w.dest = null; continue; } if (want) i = w.stack.indexOf(want.item);
          const it = w.stack.splice(i, 1)[0]; c.stock.push(it); w.actionCd = 0.095;
          spawnArc('item', w.x, 1.3, w.z, c.x - 0.45, 1.3, c.z, it, 0.16, 0.45);
        }
      }
    } else if (w.role === 'cashier') {
      const reg = world.registers[w.idx] && world.registers[w.idx].active ? world.registers[w.idx] : world.registers[0];
      if (navMove(w, reg.x + 0.6 + (reg.id !== world.registers[w.idx].id ? w.idx * 0.6 : 0), reg.z - 1.2, spd, dt) < 0.6) {
        w.angle = lerpAngle(w.angle, 0, 1 - Math.exp(-8 * dt)); w.idle = true;
        if (w.actionCd <= 0) for (const c of queueOf(reg)) {
          const i = reg.stock.indexOf(c.item), [sx, sz] = queueSlot(reg, c.queueIdx);
          if (i < 0 || Math.hypot(c.x - sx, c.z - sz) > 1.2) continue;
          reg.stock.splice(i, 1); spawnArc('item', reg.x, 1.35, reg.z, c.x, 1.15, c.z, c.item, 0.2, 0.55);
          serveCustomer(c, reg); w.actionCd = act; w.wave = 0.35; break;
        }
      }
    } else if (w.role === 'busser') {
      const taken = world.workers.filter(o => o !== w && o.role === 'busser').map(o => o.job);
      let job = null;
      const dirty = world.tables.filter(t => t.active && t.dirty && !taken.includes(t.id)).sort((a, b) => Math.hypot(a.x - w.x, a.z - w.z) - Math.hypot(b.x - w.x, b.z - w.z))[0];
      const cash = !dirty && world.cashPiles.filter(c => c.amount > 0 && !taken.includes(c)).sort((a, b) => b.amount - a.amount)[0];
      job = dirty ? dirty.id : cash || null; w.job = job;
      if (dirty) {
        if (navMove(w, dirty.x, dirty.z + 1.2, spd, dt) < 0.35 && w.actionCd <= 0) { cleanTable(dirty, false); w.actionCd = act; }
      } else if (cash) {
        if (navMove(w, cash.x, cash.z, spd, dt) < 0.8 && w.actionCd <= 0) { vacuumCashPile(cash, w.x, w.z, false); w.actionCd = 0.12; if (cash.amount <= 0) world.cashPiles.splice(world.cashPiles.indexOf(cash), 1); }
      } else { w.idle = true; navMove(w, -8.6 + w.idx * 1.3, 1.6, spd * 0.6, dt); }
    } else if (w.role === 'window') {
      if (!st.unlockedPads.driveThruLane) { w.idle = true; navMove(w, 8 + w.idx, -4.4, spd * 0.6, dt); continue; }
      const dtc = world.dtCounter, near = navMove(w, dtc.x - 1.25, dtc.z - 0.6 + w.idx * 1.3, spd, dt) < 0.6;
      if (!near) continue;
      w.idle = true; w.angle = lerpAngle(w.angle, Math.PI / 2, 1 - Math.exp(-8 * dt));
      const car = world.vehicles.find(v => v.state === 'queue' && Math.abs(v.z - DT_WIN_CENTER_Z) < 0.7);
      if (!car || w.actionCd > 0) continue;
      if (!dtc.stock.includes(car.item)) { const donor = world.registers.find(r => r.active && r.stock.includes(car.item) && !queueOf(r).some(c => c.item === car.item)); if (donor) dtc.stock.push(donor.stock.splice(donor.stock.indexOf(car.item), 1)[0]); }
      const i = dtc.stock.indexOf(car.item);
      if (i >= 0) { dtc.stock.splice(i, 1); spawnArc('item', dtc.x, 1.35, dtc.z, car.x - 0.8, 1.25, car.z, car.item, 0.26, 0.6); serveVehicle(car); w.actionCd = act * 1.1; w.wave = 0.35; }
    } else {
      const spot = st.unlockedPads.vipWing ? [2.8, -11.4] : [5.2, 2.2];
      if (navMove(w, spot[0], spot[1], spd * 0.7, dt) < 0.3) { w.idle = true; w.angle = lerpAngle(w.angle, 0, 1 - Math.exp(-6 * dt)); }
    }
    w.wave = Math.max(0, (w.wave || 0) - dt);
  }
}
