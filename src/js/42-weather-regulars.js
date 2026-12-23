// ==================== WEATHER ====================
// k eases between 0 (dry) and 1 (pouring) and drives the light, the wet ground and the sound of rain.
const Weather = {
  raining: false, t: 170, k: 0,
  set(on, quiet) {
    if (this.raining === on) return; this.raining = on; this.t = on ? rand(55, 80) : rand(190, 300);
    if (quiet) return;
    if (on) { AudioFX.thunder(); UI.event('Here comes the rain', 'Guests stay longer and pay 20% more', 'umbrella'); } else UI.toast('The rain has passed', 'umbrella');
  },
  clear() { this.set(false, true); this.t = rand(120, 200); },
  update(dt) { if (saveData.tutorial >= 99 && (this.t -= dt) <= 0) this.set(!this.raining); }
};
const isIndoors = (x, z) => openRegions.some(r => r.indoor && x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);

// ==================== REGULARS ====================
let regularCd = 40, lastRegular = '';
function updateRegulars(dt) {
  const st = curState(); if (saveData.tutorial < 99 || st.stats.serve < 4 || (regularCd -= dt) > 0) return;
  const pool = REGULARS.filter(r => r.id !== lastRegular && r.when(st) && !world.customers.some(c => c.regular === r.id));
  // people you still have a story to finish with come by more often
  const list = pool.flatMap(r => heartsOf(r.id) >= MAX_HEARTS ? [r] : [r, r, r]); if (!list.length) { regularCd = 15; return; }
  const c = spawnCustomer(); if (!c) { regularCd = 4; return; }
  const r = pick(list); lastRegular = r.id; regularCd = rand(50, 80);
  Object.assign(c, { regular: r.id, isVip: false, qty: 1, speed: 1, item: world.stations.some(s => s.active && s.itemType === r.item) ? r.item : 'primary' });
}
function befriend(c) {
  const r = REGULARS.find(x => x.id === c.regular), had = heartsOf(r.id), h = Math.min(MAX_HEARTS, had + 1), gift = rewardCash(0.15 + 0.12 * h);
  saveData.regulars[r.id] = h; curState().cash += gift; c.say = had >= MAX_HEARTS ? pick(r.lines) : r.lines[h - 1]; c.sayT = 7;
  fx('hearts', c.x, 2, c.z, { count: 9 }); AudioFX.perfect(); UI.regular(r, had, h, gift); checkAchievements(); persistSave();
}
