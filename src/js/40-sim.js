// ==================== JUICE & PROGRESSION ====================
function fx(kind, x, y, z, o) { if (renderer3D) renderer3D.fx(kind, x, y, z, o); }
function spawnParticles(x, y, z, colorHex, count = 8, spread = 1.6) {
  if (renderer3D) { renderer3D.fx('burst', x, y, z, { color: colorHex, count, spread }); return; }
  if (world.particles.length > 42) return;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * TAU, spd = 0.7 + Math.random() * spread;
    world.particles.push({ x, y, z, vx: Math.cos(a) * spd, vy: 2.0 + Math.random() * 2.8, vz: Math.sin(a) * spd, size: 0.1 + Math.random() * 0.12, color: colorHex, life: 0.55 + Math.random() * 0.3, maxLife: 0.85 });
  }
}
function spawnConfetti(x, y, z, count = 20) {
  if (renderer3D) { renderer3D.fx('confetti', x, y, z, { count: count * 3 }); return; }
  const cols = ['#ffd040', '#52e373', '#ff7aa2', '#56ccf2', '#fff3b0'];
  for (let i = 0; i < count; i++) spawnParticles(x, y, z, cols[i % cols.length], 1, 2.9);
}
function spawnArc(kind, sx, sy, sz, tx, ty, tz, itemType = 'primary', dur = 0.25, height = 1.35) {
  if (world.flyingArcs.length > 40) return;
  world.flyingArcs.push({ kind, sx, sy, sz, tx, ty, tz, itemType, t: 0, dur, height });
}
let floatSeq = 0;
function addFloat(text, x, y, z, cls = '') {
  if (world.floats.length > 18) world.floats.shift();
  world.floats.push({ id: ++floatSeq, text, x, y, z, cls, life: 1.0, maxLife: 1.0 });
}
function spawnFloorCash(x, z, amount) {
  if (amount <= 0) return;
  for (const p of world.cashPiles) if (Math.hypot(p.x - x, p.z - z) < 0.95) { p.amount += amount; p.pulse = 1.0; return; }
  world.cashPiles.push({ x, z, amount, pulse: 1.0, bob: Math.random() * 6 });
}
let earnAcc = 0, earnTick = 0;
function earn(amount) { const st = curState(); st.cash += amount; st.stats.earned = (st.stats.earned || 0) + amount; earnAcc += amount; }
function changeRep(d) { const st = curState(); st.rep = clamp((st.rep || 3) + d, 1, 5); }

function addXP(amount) {
  const st = curState();
  st.xp += rushActive ? amount * 2 : amount;
  let need = xpForLevel(st.lvl), ups = 0;
  while (st.xp >= need) { st.xp -= need; st.lvl += 1; ups++; need = xpForLevel(st.lvl); }
  if (ups) {
    camShake = 0.3; AudioFX.lvlUp();
    fx('ring', world.player.x, 0.1, world.player.z, { color: '#ffd147' });
    spawnConfetti(world.player.x, 1.6, world.player.z, 26);
    refreshLayout(); if (renderer3D) renderer3D.rebuildShop();
    UI.levelUp(st.lvl); checkTaskComplete();
  }
  saveTimer = Math.min(saveTimer, 0.5);
}
function checkAchievements() {
  const st = curState();
  for (const a of ACHIEVEMENTS) {
    if (saveData.achievements[a.id] || !a.check(st)) continue;
    saveData.achievements[a.id] = true;
    const rew = Math.round(a.reward * saveData.crownMult);
    st.cash += rew; AudioFX.unlockFanfare(); UI.trophy(a, rew); persistSave();
  }
}
function bumpStat(key, amt = 1) { const st = curState(); st.stats[key] = (st.stats[key] || 0) + amt; checkTaskComplete(); checkAchievements(); }
function getTaskProgress(t) {
  const st = curState();
  if (t.type === 'lvl') return st.lvl;
  if (t.type === 'pad') return unlockedPadCount(st);
  if (t.type === 'padId') return st.unlockedPads[t.id] ? 1 : 0;
  if (t.type === 'hire') return totalStaff(st);
  if (t.type === 'combo') return st.stats.maxCombo || 0;
  return st.stats[t.type] || 0;
}
function checkTaskComplete() {
  const st = curState();
  while (st.taskIdx < TASK_TEMPLATES.length) {
    const t = TASK_TEMPLATES[st.taskIdx];
    if (getTaskProgress(t) < t.target) break;
    const reward = Math.round(t.reward * saveData.crownMult);
    st.cash += reward; st.taskIdx += 1;
    AudioFX.unlockFanfare(); UI.taskDone(t, reward); addXP(24);
  }
}
function buyFranchise(id) {
  const o = franchiseOffer(id); if (!o || !o.open || !o.arch || o.cash < o.cost || saveData.unlockedShops[id]) return false;
  saveData.shops[o.prev].cash -= o.cost; saveData.shops[o.prev].completed = true;
  saveData.unlockedShops[id] = true;
  saveData.crownMult = Number((saveData.crownMult + 0.35).toFixed(2));
  checkAchievements(); persistSave();
  return true;
}

function pickOrderItem() {
  const has = t => world.stations.some(s => s.active && s.itemType === t), pool = ['primary', 'primary'];
  if (has('secondary')) pool.push('secondary', 'secondary');
  if (has('specialty')) pool.push('specialty');
  return pick(pool);
}

// ==================== GUESTS ====================
const CUST_SHIRTS = ['#e76f51', '#2a9d8f', '#457b9d', '#e9c46a', '#9b5de5', '#f15bb5', '#52b788'];
const CAR_COLORS = [0xe63946, 0x3b82f6, 0xf59e0b, 0x10b981, 0xec4899, 0x8b5cf6], CAR_HEX = ['#e63946', '#3b82f6', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6'];
const queueOf = reg => world.customers.filter(c => c.state === 'queue' && c.regId === reg.id).sort((a, b) => a.seq - b.seq);
const queueSlot = (reg, i) => reg.slots[Math.min(i, reg.slots.length - 1)];
let nextCustSeq = 1;
function spawnCustomer(near = false) {
  const st = curState(), regs = world.registers.filter(r => r.active);
  const reg = regs.reduce((best, r) => queueOf(r).length < queueOf(best).length ? r : best, regs[0]);
  const waiting = queueOf(reg).length; if (waiting >= 5) return null;
  const vipChance = 0.08 + (st.upgrades.dtVip || 0) * 0.03 + (st.unlockedPads.vipWing ? 0.14 : 0);
  const isVip = started && Math.random() < vipChance, viaMerch = reg.id === 'reg3';
  const front = frontEdge(), sz = Math.min(viaMerch ? 34 : front + 11, 36);
  const c = {
    id: 'c' + nextCustSeq, seq: nextCustSeq++, regId: reg.id,
    x: (viaMerch ? 14.7 : 1.9) + rand(-0.9, 0.9), z: near ? front - 1 : sz, y: 0,
    angle: Math.PI, walkPhase: rand(6), walkAmp: 0,
    shirt: isVip ? '#d4a017' : pick(CUST_SHIRTS), isVip, item: pickOrderItem(),
    qty: isVip ? 2 + (Math.random() < 0.5 ? 1 : 0) : (Math.random() < 0.35 ? 2 : 1),
    servedQty: 0, patience: 1, state: 'queue', tableId: null, eatTimer: 0, eatMax: getEatTime(), queueIdx: waiting, hop: 0, speed: rand(0.92, 1.1), fade: 0
  };
  world.customers.push(c);
  return c;
}
function leaveShop(c, mood) {
  c.state = 'leaving'; c.mood = mood; c.seatedPose = false; c.y = 0; c.nav = null;
  c.exit = { x: rand(1) < 0.5 ? rand(-22, -8) : rand(6, 24), z: SIDEWALK_Z + rand(-0.6, 0.9) };
}
function seatFor(c) {
  const open = world.tables.filter(t => t.active && !t.dirty && t.seats.some(s => !s.guest));
  const pool = c.isVip ? (open.some(t => t.vip) ? open.filter(t => t.vip) : open) : open.filter(t => !t.vip);
  if (!pool.length) return null;
  // prefer empty tables that are close by
  pool.sort((a, b) => (a.guest ? 6 : 0) + Math.hypot(a.x - c.x, a.z - c.z) * 0.5 - (b.guest ? 6 : 0) - Math.hypot(b.x - c.x, b.z - c.z) * 0.5);
  const t = pool[Math.floor(Math.random() * Math.min(3, pool.length))];
  return { t, seat: t.seats.find(s => !s.guest) };
}
// Streaks reward hands-on play: a sale only counts while you are at that counter.
function addCombo(c) {
  const st = curState(), p = world.player; if (Math.hypot(p.x - c.x, p.z - c.z) > 3.1) return;
  comboCount++; comboTimer = 5.5;
  if (comboCount > (st.stats.maxCombo || 0)) { st.stats.maxCombo = comboCount; checkTaskComplete(); checkAchievements(); }
}
function serveCustomer(c, reg) {
  const st = curState();
  c.servedQty++; c.hop = 1; addCombo(reg);
  let price = getItemPrice(c.item, c.isVip);
  const happy = c.patience > 0.72;
  if (happy && Math.random() < (saveData.currentShop === 'sushi' ? 0.4 : 0.25)) { price = Math.round(price * 1.25) + 1; addFloat('+tip', c.x + 0.5, 2.1, c.z, 'xp'); }
  spawnFloorCash(reg.cashMat.x, reg.cashMat.z, price);
  AudioFX.register();
  if (c.servedQty < c.qty) return;
  addXP(c.isVip ? 28 : 11);
  fx('hearts', c.x, 1.9, c.z, { count: happy ? 4 : 2, gold: c.isVip });
  changeRep((happy ? 0.035 : c.patience > 0.4 ? 0.012 : -0.02) * (c.isVip ? 2 : 1));
  if (happy) { st.stats.perfect = (st.stats.perfect || 0) + 1; if (st.stats.perfect % 5 === 0) { AudioFX.perfect(); addFloat('Perfect service!', c.x, 2.7, c.z, 'xp'); } }
  bumpStat('serve', 1); if (Weather.raining) bumpStat('rain', 1); if (c.regular) befriend(c);
  if (c.isVip) { bumpStat('vip', 1); addFloat('VIP served!', c.x, 2.8, c.z, 'banner'); }
  const spot = seatFor(c);
  c.nav = null;
  if (spot) { spot.seat.guest = c.id; spot.t.guest = c.id; c.seatIdx = spot.seat.idx; c.tableId = spot.t.id; c.state = 'toSeat'; }
  else leaveShop(c, 'happy');
  c.carry = c.item;
}
function updateCustomers(dt) {
  const drain = started ? getPatienceDrain() : 0;
  for (const reg of world.registers) {
    if (!reg.active) continue;
    const q = queueOf(reg);
    q.forEach((c, i) => {
      c.queueIdx = i;
      const [tx, tz] = queueSlot(reg, i), far = c.z > frontEdge() + 1;
      const d = navMove(c, tx, tz, (far ? 3.3 : 2.4) * c.speed, dt);
      if (d < 0.25) c.angle = lerpAngle(c.angle, i === 0 ? Math.PI : Math.atan2(queueSlot(reg, i - 1)[0] - c.x, queueSlot(reg, i - 1)[1] - c.z), 1 - Math.exp(-8 * dt));
      if (d < 1.6) c.patience = Math.max(0, c.patience - dt * drain * (c.regular ? 0.5 : c.isVip && curState().staff.vipHost ? 0.6 : 1));
      if (c.patience <= 0) {
        leaveShop(c, 'angry'); curState().stats.angry++; changeRep(c.isVip ? -0.35 : -0.18);
        AudioFX.sad(); addFloat('Too slow!', c.x, 2.6, c.z, 'bad'); fx('puff', c.x, 1.9, c.z, { color: '#8a8a93', count: 5 });
      }
    });
    if (!started) continue;
    // Whoever is first in line gets served first, unless only someone behind them can be.
    const p = world.player, playerHere = Math.hypot(p.x - reg.x, p.z - reg.z) < 2.85;
    if (reg.checkoutCd > 0) continue;
    for (const c of q) {
      if (c.state !== 'queue') continue;
      const [tx, tz] = queueSlot(reg, c.queueIdx);
      if (Math.hypot(c.x - tx, c.z - tz) > 1.2) continue;
      const si = reg.stock.indexOf(c.item);
      if (si >= 0) {
        reg.stock.splice(si, 1); reg.checkoutCd = playerHere ? 0.14 : 1.35;
        spawnArc('item', reg.x - 0.4, 1.35, reg.z, c.x, 1.15, c.z, c.item, 0.2, 0.6);
        serveCustomer(c, reg); break;
      }
      const pi = playerHere && p.serveCd <= 0 ? p.stack.indexOf(c.item) : -1;
      if (pi >= 0) {
        p.stack.splice(pi, 1); p.serveCd = 0.1; reg.checkoutCd = 0.14;
        spawnArc('item', p.x, 1.5, p.z, c.x, 1.15, c.z, c.item, 0.2, 0.75);
        serveCustomer(c, reg); break;
      }
    }
  }
  for (let i = world.customers.length - 1; i >= 0; i--) {
    const c = world.customers[i];
    c.fade = Math.min(1, (c.fade || 0) + dt * 3);
    if (c.hop > 0) c.hop = Math.max(0, c.hop - dt * 2.8); if (c.sayT > 0) c.sayT -= dt;
    if (c.state === 'toSeat') {
      const t = world.tables.find(q => q.id === c.tableId); if (!t) { leaveShop(c); continue; }
      const seat = t.seats[c.seatIdx], stand = seat.x + seat.side * 0.32;
      if (navMove(c, stand, seat.z, 2.3 * c.speed, dt) < 0.2) {
        Object.assign(c, { x: seat.x, z: seat.z, y: seat.seatY, angle: seat.facing, seatedPose: true, state: 'sitting', eatTimer: c.eatMax, walkAmp: 0, sitT: 0 });
      }
    } else if (c.state === 'sitting') {
      const t = world.tables.find(q => q.id === c.tableId), seat = t && t.seats[c.seatIdx];
      c.sitT = (c.sitT || 0) + dt; c.eatTimer -= dt; c.walkAmp = 0;
      if (c.eatTimer <= 0 && started) {
        if (t) {
          seat.guest = null; t.guest = (t.seats.find(s => s.guest) || {}).guest || null;
          if (!t.guest) t.dirty = true;
          spawnFloorCash(t.x + 1.15 * seat.side, t.z + 0.55, Math.max(1, Math.round(getItemPrice(c.item, c.isVip) * 0.55)));
          c.x = seat.x + seat.side * 0.45;
        }
        leaveShop(c, 'happy');
      }
    } else if (c.state === 'leaving') {
      navMove(c, c.exit.x, c.exit.z, 2.7 * c.speed, dt);
      const away = Math.hypot(c.x - world.player.x, c.z - world.player.z);
      if (Math.hypot(c.exit.x - c.x, c.exit.z - c.z) < 0.4 || (c.z > frontEdge() + 9 && away > 19)) world.customers.splice(i, 1);
    }
  }
}

// ==================== DRIVE-THRU ====================
const CAR_LEN = 3.0, CAR_GAP = 1.75, CAR_SLOT_STEP = CAR_LEN + CAR_GAP;
let nextCarSeq = 1;
function spawnVehicle() {
  const up = curState().unlockedPads, spawnZ = -38;
  const active = world.vehicles.filter(v => v.state === 'queue');
  if (active.length >= (up.dtFastLane ? 4 : 3) || active.some(v => v.z < spawnZ + CAR_SLOT_STEP)) return;
  const ci = Math.floor(Math.random() * CAR_COLORS.length);
  world.vehicles.push({ id: 'v' + nextCarSeq, seq: nextCarSeq++, x: DT_LANE_X, z: spawnZ, angle: 0, speed: 5, wheelSpin: 0, pitch: 0, color: CAR_COLORS[ci], colorHex: CAR_HEX[ci], item: pickOrderItem(), qty: 1 + (Math.random() < 0.5 ? 1 : 0), servedQty: 0, state: 'queue', honked: false, wait: 0 });
}
function serveVehicle(v) {
  const st = curState();
  v.servedQty++; addCombo(world.dtCounter);
  const price = Math.round(getItemPrice(v.item, false) * (1.55 + (st.upgrades.dtVip || 0) * 0.12 + (st.unlockedPads.dtTipBell ? 0.25 : 0) + perkSum('dt')));
  spawnFloorCash(DT_CASH_MAT.x, DT_CASH_MAT.z, price); AudioFX.register();
  if (v.servedQty >= v.qty) {
    v.state = 'leaving'; v.dist = 0; v.z0 = v.z; changeRep(0.01);
    addXP(18); bumpStat('serve', 1); bumpStat('dtServe', 1);
    addFloat(`+$${fmt(price)}`, DT_WALL_X, 2.6, DT_WIN_CENTER_Z, 'cash');
  }
}
function updateVehicles(dt) {
  if (!curState().unlockedPads.driveThruLane) return;
  world.spawnVehTimer -= dt;
  if (world.spawnVehTimer <= 0) { spawnVehicle(); world.spawnVehTimer = rushActive ? 2.8 : (curState().unlockedPads.dtFastLane ? 3.5 : 4.6); }
  const queued = world.vehicles.filter(v => v.state === 'queue').sort((a, b) => b.z - a.z), c = world.dtCounter;
  queued.forEach((v, i) => {
    const slotZ = DT_WIN_CENTER_Z - i * CAR_SLOT_STEP, cap = i > 0 ? Math.min(slotZ, queued[i - 1].z - CAR_SLOT_STEP) : slotZ, rem = cap - v.z;
    if (rem > 0.03) {
      const dv = clamp(rem * 1.9, 0.7, 7) - v.speed;
      v.speed += Math.sign(dv) * Math.min(Math.abs(dv), dt * (dv > 0 ? 5.2 : 9));
      v.z = Math.min(cap, v.z + v.speed * dt); v.wheelSpin += dt * v.speed * 3.1;
      v.pitch = damp(v.pitch, dv > 0.2 ? -0.03 : dv < -0.2 ? 0.045 : 0, 8, dt);
    } else { v.z = cap; v.speed = 0; v.pitch = damp(v.pitch, 0, 10, dt); }
    if (i === 0 && Math.abs(v.z - DT_WIN_CENTER_Z) < 0.65) {
      v.wait += dt;
      if (!v.honked && v.wait > 7) { v.honked = true; AudioFX.honk(); }
      const di = c.stock.indexOf(v.item);
      if (di >= 0 && c.checkoutCd <= 0) {
        const staffed = world.player.x > 6.5 && Math.abs(world.player.z - c.z) < 3 || curState().staff.window > 0;
        c.stock.splice(di, 1); c.checkoutCd = staffed ? 0.16 : 1.2;
        spawnArc('item', c.x, 1.35, c.z, v.x - 0.8, 1.25, v.z, v.item, 0.26, 0.6);
        serveVehicle(v);
      }
    }
  });
  for (let i = world.vehicles.length - 1; i >= 0; i--) {
    const v = world.vehicles[i]; if (v.state !== 'leaving') continue;
    v.speed = Math.min(8, v.speed + dt * 5.5); v.dist += v.speed * dt; v.wheelSpin += dt * v.speed * 3.2; v.pitch = damp(v.pitch, -0.035, 8, dt);
    // straight, then a right-hand bend onto the side street
    const straight = 0.9 - v.z0, R = 1.6, arc = R * Math.PI / 2;
    if (v.dist < straight) v.z = v.z0 + v.dist;
    else if (v.dist < straight + arc) { const a = (v.dist - straight) / R; v.x = DT_LANE_X + R - Math.cos(a) * R; v.z = 0.9 + Math.sin(a) * R; v.angle = a; }
    else { v.x = DT_LANE_X + R + v.dist - straight - arc; v.z = 0.9 + R; v.angle = Math.PI / 2; }
    if (Math.random() < dt * 8) fx('puff', v.x - Math.sin(v.angle) * 1.6, 0.3, v.z - Math.cos(v.angle) * 1.6, { color: '#dfe3e6', count: 1 });
    if (v.x > 50) world.vehicles.splice(i, 1);
  }
}

// ==================== PLAYER ====================
function vacuumCashPile(pile, cx, cz, isPlayer = true) {
  const take = Math.min(pile.amount, Math.max(6, Math.ceil(pile.amount * 0.28)));
  pile.amount -= take; earn(take); pile.pulse = 1.0;
  spawnArc('bill', pile.x, 0.35, pile.z, cx, 1.35, cz, 'bill', 0.24, 1.05);
  if (!isPlayer) return;
  cashStreak++; cashStreakTimer = 1.1; cashPopTimer = 0.2; world.player.bounce = Math.max(world.player.bounce, 0.7);
  fx('sparkle', pile.x, 0.5, pile.z, { count: 3 }); AudioFX.cash(cashStreak); UI.cashGained(take);
}
function cleanTable(t, isPlayer = false) {
  t.dirty = false;
  spawnFloorCash(t.x + 1.15, t.z + 0.55, Math.round(10 * saveData.crownMult * Math.sqrt(curShop().priceScale)));
  if (isPlayer && world.player.stack.length < getPlayerMaxStack()) world.player.stack.push('trash');
  addXP(8); changeRep(0.008); bumpStat('clean', 1); AudioFX.wipe();
  fx('sparkle', t.x, 1.0, t.z, { count: 12, color: '#bdf0ff', spread: 1 });
}
function unlockPad(pad) {
  const st = curState(); if (st.unlockedPads[pad.id]) return;
  st.unlockedPads[pad.id] = true; delete st.padProgress[pad.id];
  const s = world.stations.find(x => x.id === pad.id); if (s) { s.active = true; s.ready = 3; }
  const t = world.tables.find(x => x.id === pad.id); if (t) t.active = true;
  const r = world.registers.find(x => x.id === pad.id); if (r) r.active = true;
  refreshLayout(); if (renderer3D) renderer3D.rebuildShop();
  camShake = 0.3; AudioFX.unlockFanfare();
  fx('ring', pad.x, 0.1, pad.z, { color: '#ffd147' }); fx('puff', pad.x, 0.3, pad.z, { color: '#f3e3c4', count: 14, spread: 1.6 });
  spawnConfetti(pad.x, 1.2, pad.z, 22);
  const region = REGIONS.find(q => q.pad === pad.id), perk = PAD_PERKS[pad.id];
  UI.unlocked(pad, region ? 'New area open!' : perk ? perk.txt : pad.kind === 'station' ? 'New machine ready' : pad.kind === 'table' ? 'More seats for guests' : 'Built!');
  if (region && renderer3D) renderer3D.focus((region.x0 + region.x1) / 2, (region.z0 + region.z1) / 2, 2.1);
  if (unlockedPadCount(st) === PAD_DEFS.length) { if (renderer3D) renderer3D.party = 9; AudioFX.lvlUp(); UI.banner({ icon: 'crown', title: `${curShop().name} is complete!`, sub: 'Every last tile is built. This one is a masterpiece', ms: 4600 }); }
  resolveCollisions(world.player); addXP(32); checkTaskComplete(); checkAchievements(); persistSave();
}
function updatePlayer(dt) {
  const st = curState(), p = world.player, mv = Input.vector();
  const ilen = Math.hypot(mv.x, mv.y), moving = ilen > 0.05;
  if (moving) {
    const k = Math.max(1, ilen), spd = getPlayerSpeed();
    p.vx = damp(p.vx, mv.x / k * spd, 13, dt); p.vz = damp(p.vz, mv.y / k * spd, 13, dt);
    const v = Math.hypot(p.vx, p.vz);
    if (v > 0.1) p.angle = lerpAngle(p.angle, Math.atan2(p.vx, p.vz), 1 - Math.exp(-14 * dt));
    p.walkPhase += dt * v * 2.4; p.walkAmp = damp(p.walkAmp || 0, 1, 11, dt);
    if (v > 1.6) { AudioFX.step(); if (Math.random() < dt * 7) fx('dust', p.x, 0.06, p.z); if (speedBoostTimer > 0 && Math.random() < dt * 22) fx('sparkle', p.x, 0.5, p.z, { count: 1 }); }
  } else { p.vx *= Math.exp(-14 * dt); p.vz *= Math.exp(-14 * dt); p.walkAmp = damp(p.walkAmp || 0, 0, 11, dt); }
  p.x += p.vx * dt; p.z += p.vz * dt;
  p.leanX += (-p.vx * 0.04 - p.leanX) * Math.min(1, dt * 9.5); p.leanZ += (-p.vz * 0.04 - p.leanZ) * Math.min(1, dt * 9.5);
  p.bounce = Math.max(0, p.bounce - dt * 5.5);
  resolveCollisions(p, 0.4);

  // Machines and floor pads only trigger once you stop, so nothing is spent by walking past.
  const stopped = !moving && Math.hypot(p.vx, p.vz) < 0.3;
  p.stopTimer = stopped ? (p.stopTimer || 0) + dt : 0;
  for (const k of ['serveCd', 'cleanCd', 'padCd', 'billCd', 'vacCd']) p[k] = Math.max(0, p[k] - dt);
  const max = getPlayerMaxStack();

  for (const s of world.stations) {
    if (!s.active || s.ready <= 0 || p.stopTimer < 0.12 || p.stack.length >= max || p.serveCd > 0) continue;
    if (Math.abs(p.x - s.x) < s.w * 0.5 + 0.9 && p.z > s.z - 0.4 && p.z < s.z + s.d * 0.5 + 1.75) {
      s.ready--; s.pulse = 1; p.stack.push(s.itemType); p.bounce = 1; p.serveCd = 0.075;
      AudioFX.stack(p.stack.length);
      spawnArc('item', s.x, 1.5, s.z + 0.3, p.x, 1.2 + p.stack.length * 0.2, p.z, s.itemType, 0.2, 0.85);
    }
  }
  const dropTo = (counter, wantIdx, x, z, cd) => {
    const stock = counter.stock; let i = wantIdx; if (i < 0) for (let k = p.stack.length - 1; k >= 0; k--) if (fits(counter, p.stack[k])) { i = k; break; }
    if (i < 0) return;
    const it = p.stack.splice(i, 1)[0]; stock.push(it); p.bounce = 0.6; p.serveCd = cd; AudioFX.drop(stock.length);
    spawnArc('item', p.x, 1.6, p.z, x, 1.25 + stock.length * 0.06, z, it, 0.2, 0.8);
  };
  for (const r of world.registers) {
    if (!r.active || !p.stack.length || p.serveCd > 0 || Math.hypot(p.x - r.x, p.z - r.z) > 2.75) continue;
    const want = world.customers.find(c => c.state === 'queue' && c.regId === r.id && !r.stock.includes(c.item) && p.stack.includes(c.item));
    dropTo(r, want ? p.stack.indexOf(want.item) : -1, r.x - 0.5, r.z, 0.075);
  }
  const c = world.dtCounter;
  if (st.unlockedPads.driveThruLane && p.stack.length && p.serveCd <= 0 && Math.abs(p.x - c.x) < c.w * 0.5 + 1.65 && Math.abs(p.z - c.z) < c.d * 0.5 + 1.15) {
    const car = world.vehicles.filter(v => v.state === 'queue').sort((a, b) => b.z - a.z)[0];
    dropTo(c, car && !c.stock.includes(car.item) ? p.stack.indexOf(car.item) : -1, c.x, c.z, Math.max(0.06, 0.11 - st.upgrades.pBag * 0.005));
  }
  if (p.stack.length && p.serveCd <= 0 && Math.hypot(p.x - world.trash.x, p.z - world.trash.z) < 1.6) {
    const it = p.stack.pop(); p.serveCd = 0.08;
    const bonus = it === 'trash' ? 12 : 4;
    st.cash += bonus; addXP(it === 'trash' ? 6 : 2); bumpStat('trash', 1); AudioFX.trash(); world.trash.pulse = 1;
    spawnArc('item', p.x, 1.6, p.z, world.trash.x, 0.9, world.trash.z, it, 0.22, 0.85);
    addFloat(`+$${bonus}`, world.trash.x, 1.6, world.trash.z, 'xp');
  }
  if (p.cleanCd <= 0) for (const t of world.tables) if (t.active && t.dirty && Math.hypot(p.x - t.x, p.z - t.z) < 1.9) { cleanTable(t, true); p.cleanCd = Math.max(0.12, 0.26 - (st.upgrades.pClean || 0) * 0.015); break; }

  const magR = getMagnetRadius();
  for (let i = world.cashPiles.length - 1; i >= 0; i--) {
    const cp = world.cashPiles[i];
    if (p.vacCd <= 0 && Math.hypot(p.x - cp.x, p.z - cp.z) < magR) { vacuumCashPile(cp, p.x, p.z, true); p.vacCd = 0.055; if (cp.amount <= 0) world.cashPiles.splice(i, 1); }
  }

  let onPad = null;
  for (const pad of PAD_DEFS) if (padAvailable(pad, st) && Math.hypot(p.x - pad.x, p.z - pad.z) < 1.75) { onPad = pad; break; }
  if (onPad && stopped) {
    if (p.activePadId !== onPad.id) { p.activePadId = onPad.id; p.padStopTimer = 0; } else p.padStopTimer += dt;
    if (p.padStopTimer >= 0.2) {
      const cost = padPrice(onPad), already = st.padProgress[onPad.id] || 0, remain = cost - already;
      if (remain <= 0.01) unlockPad(onPad);
      else if (st.cash >= 1) {
        const take = Math.min(st.cash, remain, Math.max(125, cost * 1.1) * dt);
        st.cash -= take; st.padProgress[onPad.id] = already + take; p.paying = 0.2;
        if (p.billCd <= 0) { spawnArc('bill', p.x, 1.2, p.z, onPad.x + rand(-0.5, 0.5), 0.12, onPad.z + rand(-0.5, 0.5), 'bill', 0.26, 0.9); p.billCd = 0.05; }
        AudioFX.padTick((already + take) / cost);
        if (st.padProgress[onPad.id] >= cost - 0.5) unlockPad(onPad);
      }
    }
  } else { p.activePadId = null; p.padStopTimer = 0; }
}

// ==================== EVENTS ====================
function updateEvents(dt) {
  const st = curState(), p = world.player;
  if (!royalCritic) {
    criticCooldown -= dt;
    if (criticCooldown <= 0 && st.stats.serve >= 6) {
      const t = world.tables.find(q => q.active && !q.dirty && !q.guest) || world.tables[0];
      royalCritic = { x: t.x, z: t.z + 1.45, tableId: t.id, item: pickOrderItem(), timer: 34, maxTimer: 34, bob: 0 };
      AudioFX.rush(); UI.event('A royal critic is here', 'Bring their order before time runs out', 'crown');
    }
  } else {
    royalCritic.timer -= dt; royalCritic.bob += dt * 4.5;
    const i = Math.hypot(p.x - royalCritic.x, p.z - royalCritic.z) < 1.9 ? p.stack.indexOf(royalCritic.item) : -1;
    if (i >= 0) {
      p.stack.splice(i, 1);
      const bonus = Math.round((120 + st.lvl * 60) * saveData.crownMult * curShop().priceScale);
      st.cash += bonus; saveData.criticStars++; cashPopTimer = 0.3; changeRep(0.25);
      addXP(45); AudioFX.lvlUp(); spawnConfetti(royalCritic.x, 1.6, royalCritic.z, 24);
      addFloat(`5-star review! +$${fmt(bonus)}`, royalCritic.x, 2.8, royalCritic.z, 'banner');
      UI.toast(`Critic loved it! +$${fmt(bonus)} and +2% tips forever`, 'crown');
      royalCritic = null; criticCooldown = 68; persistSave();
    } else if (royalCritic.timer <= 0) { royalCritic = null; criticCooldown = 55; UI.toast('The critic left without a review', 'crown'); }
  }
  if (!cateringOrder) {
    if (st.lvl >= 3) cateringCooldown -= dt;
    if (cateringCooldown <= 0) {
      const need = 4 + Math.min(4, Math.floor((st.lvl - 3) / 2) * 2);
      cateringOrder = { item: pickOrderItem(), have: 0, need, timer: 60 };
      AudioFX.doorbell(); UI.event('Catering order', `Carry ${need} items, then tap the catering button`, 'truck');
      cateringCooldown = 65;
    }
  } else if ((cateringOrder.timer -= dt) <= 0) { cateringOrder = null; UI.toast('The catering van drove off', 'truck'); }

  if (comboTimer > 0 && (comboTimer -= dt) <= 0) comboCount = 0;
  if (bonusCooldown > 0) bonusCooldown -= dt;
  if (speedBoostTimer > 0) speedBoostTimer -= dt;
  if (tipBoostTimer > 0) tipBoostTimer -= dt;
  if (pingBeacon && (pingBeacon.t -= dt) <= 0) pingBeacon = null;

  if (!goldenSatchel) {
    satchelCooldown -= dt;
    if (satchelCooldown <= 0 && st.stats.serve >= 2) {
      for (let k = 0; k < 12; k++) {
        const r = pick(openRegions), x = rand(r.x0 + 1.4, r.x1 - 1.4), z = rand(r.z0 + 1.4, r.z1 - 1.4), [i, j] = Nav.cell(x, z);
        if (Nav.grid[j * Nav.w + i] || Math.hypot(x - p.x, z - p.z) > 18) continue;
        goldenSatchel = { x, z, life: 24, bob: 0 }; UI.toast('A golden tip bag appeared!', 'gift'); AudioFX.perfect(); break;
      }
      if (!goldenSatchel) satchelCooldown = 3;
    }
  } else {
    goldenSatchel.life -= dt; goldenSatchel.bob += dt * 4.2;
    if (Math.random() < dt * 6) fx('sparkle', goldenSatchel.x, 0.7, goldenSatchel.z, { count: 1 });
    if (Math.hypot(p.x - goldenSatchel.x, p.z - goldenSatchel.z) < 1.3) {
      const bonus = rewardCash(0.7);
      st.cash += bonus; cashPopTimer = 0.25; AudioFX.unlockFanfare(); fx('sparkle', goldenSatchel.x, 0.8, goldenSatchel.z, { count: 26, spread: 2.4 });
      addFloat(`+$${fmt(bonus)}`, goldenSatchel.x, 2.4, goldenSatchel.z, 'banner'); UI.cashGained(bonus);
      goldenSatchel = null; satchelCooldown = 38; bumpStat('satchels', 1);
    } else if (goldenSatchel.life <= 0) { goldenSatchel = null; satchelCooldown = 30; }
  }
  if (rushActive) {
    if ((rushTimer -= dt) <= 0) { rushActive = false; rushCooldown = 45; bumpStat('rush', 1); UI.toast('Rush hour done. Great hustle!', 'flame'); }
  } else {
    rushCooldown -= dt;
    if (rushCooldown <= 0 && st.stats.serve >= 5) startRush(30);
  }
}
function startRush(secs) {
  rushActive = true; rushTimer = secs; AudioFX.rush();
  UI.event(getDayPhase().rushName + '!', `Double tips and XP for ${secs} seconds`, 'flame');
}

const sidewalkWalkers = Array.from({ length: 9 }, (_, i) => ({ x: -34 + i * 9 + rand(4), z: SIDEWALK_Z + (i % 3) * 0.8 - 0.4, dir: i % 2 ? 1 : -1, spd: rand(1.2, 1.8), color: CUST_SHIRTS[i % 7], phase: rand(6), seq: 900 + i }));
let passiveAcc = 0, passiveTimer = 0, dirtyTimer = 0;
function updateAmbient(dt) {
  dayTime = (dayTime + dt / 180) % 1; Weather.k = clamp(Weather.k + (Weather.raining ? dt : -dt) / 5, 0, 1); AudioFX.rainLevel(Weather.k);
  for (const w of sidewalkWalkers) { w.x += w.dir * w.spd * dt; w.phase += dt * w.spd * 2.6; if (w.x > 46) w.x = -46; if (w.x < -46) w.x = 46; }
  for (const s of world.stations) {
    if (!s.active) continue;
    s.pulse = Math.max(0, (s.pulse || 0) - dt * 4);
    if (s.ready < s.maxReady) { s.timer += dt; s.busy = 1; if (s.timer >= getBrewDuration(s.itemType)) { s.timer = 0; s.ready++; s.pulse = 1; } } else s.busy = 0;
  }
  world.trash.pulse = Math.max(0, (world.trash.pulse || 0) - dt * 4);
  for (const cp of world.cashPiles) { cp.bob += dt * 3.2; cp.pulse = Math.max(0, cp.pulse - dt * 3.5); }
  for (const r of world.registers) r.checkoutCd = Math.max(0, r.checkoutCd - dt);
  world.dtCounter.checkoutCd = Math.max(0, world.dtCounter.checkoutCd - dt);
  updateCat(dt);
  for (let i = world.flyingArcs.length - 1; i >= 0; i--) { const a = world.flyingArcs[i]; a.t += dt / a.dur; if (a.t >= 1) world.flyingArcs.splice(i, 1); }
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const q = world.particles[i]; q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vy -= 9.5 * dt;
    if (q.y < 0.05) { q.y = 0.05; q.vy *= -0.25; } if (q.life <= 0) world.particles.splice(i, 1);
  }
  for (let i = world.floats.length - 1; i >= 0; i--) { const f = world.floats[i]; f.life -= dt * (f.cls === 'banner' ? 0.6 : 0.95); f.y += dt * 1.1; if (f.life <= 0) world.floats.splice(i, 1); }
}

function updateCat(dt) {
  const c = world.cat, p = world.player;
  c.t -= dt; c.petCd = Math.max(0, c.petCd - dt); c.happy = Math.max(0, c.happy - dt);
  if (c.state === 'walk') {
    if (navMove(c, c.tx, c.tz, 1.5, dt) < 0.12 || c.t < -14) { c.state = Math.random() < 0.45 ? 'sleep' : 'sit'; c.t = rand(8, 18); c.walkAmp = 0; }
  } else if (c.t <= 0) {
    for (let k = 0; k < 10; k++) {
      const r = pick(openRegions), x = rand(r.x0 + 1, r.x1 - 1), z = rand(r.z0 + 1, r.z1 - 1), [i, j] = Nav.cell(x, z);
      if (Nav.grid[j * Nav.w + i] || Math.hypot(x - c.x, z - c.z) > 14) continue;
      Object.assign(c, { state: 'walk', tx: x, tz: z, t: 0 }); break;
    }
    if (c.state !== 'walk') c.t = 2;
  }
  if (started && c.petCd <= 0 && p.stopTimer > 0.35 && Math.hypot(p.x - c.x, p.z - c.z) < 1.25) {
    c.petCd = 40; c.happy = 3; if (c.state === 'walk') { c.state = 'sit'; c.t = 6; }
    AudioFX.meow(); fx('hearts', c.x, 0.9, c.z, { count: 6 });
    tipBoostTimer = Math.max(tipBoostTimer, 10); bumpStat('pets', 1); UI.toast('Mocha purrs: double tips for 10 seconds', 'cat');
  }
}

// Seconds between guests: more machines, tables and registers bring bigger crowds, and so does a good reputation.
function guestGap() {
  const st = curState(), draw = world.stations.filter(s => s.active).length + world.tables.filter(t => t.active).length * 0.6 + world.registers.filter(r => r.active).length * 2;
  return Math.max(0.8, (3.3 - Math.min(draw, 40) * 0.062 - Math.min(st.lvl, 10) * 0.03) * (rushActive ? 0.6 : 1)) * (1.24 - (st.rep || 3) * 0.08);
}
function updateSimulation(dt) {
  const st = curState();
  Weather.update(dt); updateRegulars(dt); updateEvents(dt); updatePlayer(dt); updateAmbient(dt);
  world.spawnCustTimer -= dt;
  if (world.spawnCustTimer <= 0) {
    spawnCustomer();
    world.spawnCustTimer = guestGap() * rand(0.75, 1.25);
  }
  updateCustomers(dt); updateVehicles(dt); updateWorkers(dt);

  const pr = getPassiveRate();
  if (pr > 0) {
    passiveAcc += pr * dt; passiveTimer += dt;
    if (passiveTimer > 4) {
      earn(Math.round(passiveAcc)); passiveTimer = 0;
      const src = PAD_DEFS.filter(p => st.unlockedPads[p.id] && PAD_PERKS[p.id] && PAD_PERKS[p.id].passive), s = pick(src);
      addFloat(`+$${fmt(passiveAcc)}`, s.x, 2.2, s.z, 'cash'); passiveAcc = 0;
    }
  }
  dirtyTimer += dt;
  if (dirtyTimer > 5) { dirtyTimer = 0; const n = world.tables.filter(t => t.active && t.dirty).length; if (n > 2) changeRep(-0.01 * (n - 2)); }
  earnTick += dt;
  if (earnTick >= 1) { st.earnRate = (st.earnRate || 0) * 0.98 + earnAcc / earnTick * 0.02; earnAcc = 0; earnTick = 0;
    for (const id of SHOP_ORDER) if (id !== saveData.currentShop && saveData.unlockedShops[id]) saveData.shops[id].cash += (saveData.shops[id].earnRate || 0) * 0.2; }

  if (cashStreakTimer > 0 && (cashStreakTimer -= dt) <= 0) cashStreak = 0;
  if (cashPopTimer > 0) cashPopTimer -= dt;
  saveTimer -= dt; if (saveTimer <= 0) { persistSave(); saveTimer = 4.0; }
}

// Where the guide arrow points when no tutorial step is running.
function getTaskGuideTarget() {
  const st = curState(), p = world.player;
  const tut = UI.tutorialTarget && UI.tutorialTarget(); if (tut) return tut;
  if (royalCritic && p.stack.includes(royalCritic.item)) return { x: royalCritic.x, z: royalCritic.z, kind: 'critic' };
  if (goldenSatchel) return { x: goldenSatchel.x, z: goldenSatchel.z, kind: 'satchel' };
  const pad = PAD_DEFS.find(q => padAvailable(q, st) && st.cash >= Math.max(20, padPrice(q) - (st.padProgress[q.id] || 0)));
  if (!st.staff.barista || !st.staff.cashier) {
    const c = world.customers.find(q => q.state === 'queue' && q.queueIdx === 0);
    if (c) {
      const reg = world.registers.find(r => r.id === c.regId);
      if (p.stack.includes(c.item)) return { x: reg.x, z: reg.z - 1.1, kind: 'serve' };
      const src = world.stations.find(s => s.active && s.ready > 0 && s.itemType === c.item);
      if (src && !reg.stock.includes(c.item)) return { x: src.x, z: src.z + 1.3, kind: 'pickup' };
    }
  }
  if (pad) return { x: pad.x, z: pad.z, kind: 'pad' };
  const dirty = !st.staff.busser && world.tables.find(t => t.active && t.dirty);
  if (dirty) return { x: dirty.x, z: dirty.z, kind: 'clean' };
  const next = PAD_DEFS.find(q => padAvailable(q, st));
  return next ? { x: next.x, z: next.z, kind: 'pad' } : null;
}
