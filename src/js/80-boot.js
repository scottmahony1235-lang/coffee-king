let lastTime = 0, titleSpawn = 0;
function seedGuests() {
  // a few regulars already at their tables, so the room is alive on the first frame
  for (const t of world.tables.filter(q => q.active).slice(0, 7)) for (const seat of t.seats) {
    if (Math.random() < 0.3) continue; const c = spawnCustomer(true); if (!c) continue;
    Object.assign(c, { state: 'sitting', x: seat.x, z: seat.z, y: seat.seatY, angle: seat.facing, seatedPose: true, eatTimer: rand(3, 9), tableId: t.id, seatIdx: seat.idx, servedQty: c.qty, fade: 1 }); seat.guest = c.id; t.guest = c.id;
  }
}
const Game = {
  start() {
    if (started) return; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); AudioFX.unlock(); AudioFX.unlockFanfare(); started = true; dayTime = 0.05; $('title').classList.add('out'); setTimeout(() => { if (started) $('title').hidden = true; }, 500); $('hud').hidden = false; document.activeElement && document.activeElement.blur(); checkTaskComplete(); persistSave(); updateHUD();
    if (UI.away) setTimeout(() => { if (started && !UI.open) UI.openPanel('away'); }, 1500); else setTimeout(() => { if (started && !UI.open) UI.maybeDaily(); }, 2200);
  },
  home() { persistSave(); started = false; Photo.close(); Weather.clear(); UI.away = null; $('hud').hidden = true; const t = $('title'); t.hidden = false; void t.offsetWidth; t.classList.remove('out'); this.titleText(); },
  titleText() {
    const st = curState(), fresh = saveData.tutorial === 0 && st.stats.serve === 0, h = getActiveHoliday(); $('btn-play').innerHTML = ic('play') + (fresh ? 'Open the café' : 'Continue');
    $('title-sub').textContent = fresh ? 'Brew it, carry it, serve it. Turn one counter into a nine-shop royal empire.' : `${curShop().name}, level ${st.lvl}, $${fmt(st.cash)} in the till.${h ? ` Dressed up for ${h.label}.` : ''}`;
    $('title-keys').textContent = matchMedia('(pointer: coarse)').matches ? 'Drag anywhere to walk. Stand still to pick up, serve and build.' : 'Walk with WASD, arrows or by dragging. Stand still to pick up, serve and build.';
  },
  travel(id, fresh) {
    if (this.moving) return; this.moving = true; $('fade').classList.add('on');
    setTimeout(() => { saveData.currentShop = id; _curShopCacheKey = ''; buildWorldForShop(); seedGuests(); if (fresh && renderer3D) renderer3D.party = 8; UI.shown = curState().cash; UI._cash = ''; $('cater')._k = ''; camTargetX = world.player.x; camTargetZ = world.player.z; persistSave(); updateHUD(); if (!started) this.titleText();
      setTimeout(() => { $('fade').classList.remove('on'); this.moving = false; UI.banner({ icon: fresh ? 'crown' : 'shop', title: fresh ? `${SHOPS[id].name} is yours!` : curShop().name, sub: fresh ? `All earnings up 35%. Perk here: ${getShopPerkLabel(id)}` : getShopPerkLabel(id) }); }, 200); }, 320);
  }
};
function countAway() {
  if (!saveData.lastSeen) return; const secs = (Date.now() - saveData.lastSeen) / 1000; if (secs < 180) return; const s = Math.min(secs, 4 * 3600), by = {}; let total = 0;
  for (const id of SHOP_ORDER) { if (!saveData.unlockedShops[id]) continue; const st = saveData.shops[id], staff = totalStaff(st), amt = Math.round((st.earnRate || 0) * s * Math.min(0.35, staff * 0.05)); if (amt > 0) { by[id] = amt; total += amt; } }
  if (total > 20) UI.away = { secs, total, by, capped: secs > 4 * 3600 };
}

function frame(now) {
  requestAnimationFrame(frame);
  const raw = now - lastTime; lastTime = now; if (raw <= 0) return; const dt = Math.min(0.05, raw / 1000), t = now / 1000; lastDt = dt;
  Input.poll(); paused = !!UI.open || Photo.on || Game.moving || $('modal-reward-ad').classList.contains('open');
  if (started && !paused) updateSimulation(dt);
  else if (!started) { dayTime = 0.57; updateAmbient(dt); titleSpawn -= dt; if (titleSpawn <= 0) { titleSpawn = 3.5; if (world.customers.filter(c => c.state === 'queue').length < 4) spawnCustomer(); } updateCustomers(dt); }
  UI.tick(dt);
  if (renderer3D) { renderer3D.autoTune(raw); renderer3D.render(dt, t); renderOverlayLabels((x, y, z) => renderer3D.project(x, y, z)); } else renderFallback25D(t);
}

async function boot() {
  const bar = (p, m) => { $('boot-bar').style.width = p + '%'; if (m) $('boot-msg').textContent = m; return new Promise(r => { let done = 0; const go = () => { if (!done) { done = 1; r(); } }; requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 120); }); };
  if (DEV && !localStorage.getItem(SAVE_KEY)) { for (const id of SHOP_ORDER) { const s = saveData.shops[id]; Object.assign(s, { cash: 5e7, lvl: 9, rep: 4.6, taskIdx: 39 }); PAD_DEFS.forEach(p => { s.unlockedPads[p.id] = true; }); STAFF_ROLES.forEach(r => { s.staff[r.role] = r.max; }); ALL_UPGRADES.forEach(u => { s.upgrades[u.key] = 6; }); saveData.unlockedShops[id] = true; } saveData.tutorial = 99; saveData.daily.last = dayKey(); }
  await bar(14); try { await Promise.all([document.fonts.load('600 20px Fredoka'), document.fonts.load('500 20px Fredoka')]); } catch (_) {}
  await bar(30, 'Polishing the counters'); UI.init(); Input.init(); Install.init();
  try { if (location.hash.includes('2d')) throw new Error('2D view requested'); renderer3D = new Renderer3D($('gl-canvas')); activeRenderer = '3d'; }
  catch (e) { console.error('3D is unavailable, using the simple view:', e); renderer3D = null; activeRenderer = '2d'; $('gl-canvas').style.display = 'none'; $('fb-canvas').style.display = 'block'; resizeFB(); }
  await bar(58, 'Baking the first batch'); buildWorldForShop(); seedGuests(); countAway();
  await bar(82, 'Opening the doors'); if (renderer3D) { for (const k of ['primary', 'secondary', 'specialty']) itemPic(saveData.currentShop, k); renderer3D.updateCamera(0.016, 0); renderer3D.updateLight(0.016, 0); renderer3D.gl.compile(renderer3D.scene, renderer3D.cam); renderer3D.render(0.016, 0); }
  Game.titleText(); $('title').hidden = false; updateHUD(); lastTime = performance.now(); requestAnimationFrame(frame); if (renderer3D) renderer3D.warmPeople(); await bar(100); $('boot').classList.add('out'); setTimeout(() => $('boot').remove(), 600);
}
let resizeT = 0;
addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { UI.resize(); if (renderer3D) renderer3D.resize(); else resizeFB(); }, 80); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { persistSave(); Input.keys = {}; if (AudioFX.ctx) AudioFX.ctx.suspend(); } else { lastTime = performance.now(); if (AudioFX.ctx) AudioFX.ctx.resume(); } });
addEventListener('pagehide', persistSave);
addEventListener('storage', e => { if (e.key === SAVE_KEY && !document.hasFocus()) staleTab = playedElsewhere(); });
addEventListener('focus', () => { if (staleTab || playedElsewhere()) { staleTab = true; location.reload(); } });
if (DEV) window.CK = { Weather, Photo, REGULARS, Music, shareGame, get regularCd() { return regularCd; }, set regularCd(v) { regularCd = v; }, world, UI, Game, AudioFX, get r() { return renderer3D; }, get save() { return saveData; }, get st() { return curState(); }, set day(v) { dayTime = v; }, sim: updateSimulation, itemPic, startRush, unlockPad, PAD_DEFS, buildWorldForShop, Nav, spawnVehicle, get started() { return started; }, addXP, REGIONS, Input, fits, guestGap, padPrice, padAvailable, upgCost, staffCost, ALL_UPGRADES, STAFF_ROLES, syncWorkers, getPlayerMaxStack, franchiseOffer, checkTaskComplete, unlockedPadCount, get bonus() { return bonusCooldown; }, set speed(v) { speedBoostTimer = v; } };
boot().catch(e => { console.error(e); $('boot-msg').textContent = 'Something went wrong while loading: ' + e.message; });
