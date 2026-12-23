const SAVE_KEY = DEV ? 'ck_royal_3d_dev' : 'ck_royal_3d_v10';
// Older versions are only ever read from, never written to, so nobody loses progress.
const OLD_SAVE_KEYS = DEV ? [] : ['v9', 'v8', 'v7', 'v6', 'v5', 'v4', 'v3', 'v2'].map(v => 'ck_royal_3d_' + v);
const ALL_UPGRADES = [...PLAYER_UPGRADES, ...STAFF_UPGRADES, ...SHOP_UPGRADES];

function makeShopState() {
  const u = {};
  ALL_UPGRADES.forEach(x => { u[x.key] = 0; });
  return {
    cash: 75, lvl: 1, xp: 0, rep: 3, earnRate: 0,
    unlockedPads: {}, padProgress: {}, upgrades: u,
    staff: { barista: 0, cashier: 0, busser: 0, baker: 0, window: 0, vipHost: 0 },
    stats: { serve: 0, clean: 0, trash: 0, vip: 0, dtServe: 0, rush: 0, maxCombo: 0, satchels: 0, perfect: 0, angry: 0, pets: 0, cater: 0, earned: 0 },
    taskIdx: 0, completed: false
  };
}
function defaultSave() {
  return {
    currentShop: 'coffee',
    unlockedShops: Object.fromEntries(SHOP_ORDER.map(id => [id, id === 'coffee'])),
    crownMult: 1.0, muted: false,
    activeTheme: 'classic', unlockedThemes: ['classic'], achievements: {}, showGuideArrow: true, criticStars: 0, holidayPref: 'auto', adIndex: 0,
    settings: { music: 0.5, sfx: 0.8, quality: 'auto', shake: true },
    wardrobe: { hat: 'crown', owned: ['crown'] },
    daily: { last: '', streak: 0 },
    tutorial: 0, lastSeen: 0, regulars: {},
    shops: Object.fromEntries(SHOP_ORDER.map(id => [id, makeShopState()]))
  };
}
function num(v, def, lo = -Infinity, hi = Infinity) { return typeof v === 'number' && isFinite(v) ? clamp(v, lo, hi) : def; }

function parseSave(raw) {
  const base = defaultSave();
  const p = JSON.parse(raw);
  if (!p || typeof p !== 'object') return base;
  base.currentShop = SHOPS[p.currentShop] ? p.currentShop : 'coffee';
  Object.assign(base.unlockedShops, p.unlockedShops || {});
  base.crownMult = num(p.crownMult, 1, 1);
  base.muted = !!p.muted;
  base.activeTheme = DECOR_THEMES.some(t => t.id === p.activeTheme) ? p.activeTheme : 'classic';
  base.unlockedThemes = Array.isArray(p.unlockedThemes) ? Array.from(new Set(['classic', ...p.unlockedThemes])) : ['classic'];
  base.achievements = Object.assign({}, p.achievements || {});
  base.showGuideArrow = p.showGuideArrow !== false;
  base.criticStars = num(p.criticStars, 0, 0);
  base.holidayPref = HOLIDAY_ORDER.includes(p.holidayPref) ? p.holidayPref : 'auto';
  base.adIndex = num(p.adIndex, 0, 0) % REWARDED_ADS.length;
  if (p.settings) {
    base.settings.music = num(p.settings.music, 0.5, 0, 1);
    base.settings.sfx = num(p.settings.sfx, 0.8, 0, 1);
    base.settings.quality = ['auto', 'high', 'medium', 'low'].includes(p.settings.quality) ? p.settings.quality : 'auto';
    base.settings.shake = p.settings.shake !== false;
  }
  if (p.wardrobe) {
    base.wardrobe.owned = Array.from(new Set(['crown', ...(p.wardrobe.owned || []).filter(id => HATS.some(h => h.id === id))]));
    if (base.wardrobe.owned.includes(p.wardrobe.hat)) base.wardrobe.hat = p.wardrobe.hat;
  }
  if (p.daily) base.daily = { last: String(p.daily.last || ''), streak: num(p.daily.streak, 0, 0) };
  base.lastSeen = num(p.lastSeen, 0, 0);
  REGULARS.forEach(r => { const h = Math.floor(num(p.regulars && p.regulars[r.id], 0, 0, MAX_HEARTS)); if (h) base.regulars[r.id] = h; });
  SHOP_ORDER.forEach(id => {
    const s = p.shops && p.shops[id]; if (!s) return;
    const def = makeShopState();
    base.shops[id] = Object.assign({}, def, s, {
      cash: num(s.cash, 75, 0), lvl: Math.floor(num(s.lvl, 1, 1)), xp: num(s.xp, 0, 0), rep: num(s.rep, 3, 1, 5), earnRate: num(s.earnRate, 0, 0),
      taskIdx: Math.floor(num(s.taskIdx, 0, 0)),
      unlockedPads: Object.assign({}, s.unlockedPads || {}), padProgress: Object.assign({}, s.padProgress || {}),
      upgrades: Object.assign(def.upgrades, s.upgrades || {}), staff: Object.assign(def.staff, s.staff || {}), stats: Object.assign(def.stats, s.stats || {})
    });
  });
  const veteran = SHOP_ORDER.some(id => base.shops[id].stats.serve > 0);
  base.tutorial = typeof p.tutorial === 'number' ? p.tutorial : veteran ? 99 : 0;
  return base;
}
function loadSave() {
  for (const key of [SAVE_KEY, ...OLD_SAVE_KEYS]) {
    try { const raw = localStorage.getItem(key); if (raw) return parseSave(raw); } catch (_) {}
  }
  return defaultSave();
}
let saveData = loadSave();
let saveTimer = 4, saveWarned = false, staleTab = false, savedRaw = readSave();
function readSave() { try { return localStorage.getItem(SAVE_KEY); } catch (_) { return null; } }
// True when the game was also played in another tab since this one last saved.
function playedElsewhere() { const now = readSave(); return !!now && now !== savedRaw; }
function persistSave() {
  if (started) saveData.lastSeen = Date.now();
  if (!staleTab && !document.hasFocus()) staleTab = playedElsewhere();
  if (staleTab) return; // a forgotten tab must not undo newer progress
  try { const raw = JSON.stringify(saveData); localStorage.setItem(SAVE_KEY, raw); savedRaw = raw; }
  catch (_) { if (!saveWarned && started) { saveWarned = true; UI.toast("This browser won't let the game save. Copy your save code in Settings", 'gear'); } }
}

let started = false, paused = false, activeRenderer = '2d', renderer3D = null, lastDt = 0.016, camShake = 0;
let dayTime = 0.08, comboCount = 0, comboTimer = 0, goldenSatchel = null, satchelCooldown = 28;
let royalCritic = null, criticCooldown = 48, cateringOrder = null, cateringCooldown = 62;
let bonusCooldown = 60, speedBoostTimer = 0, tipBoostTimer = 0, pingBeacon = null;
let cashStreak = 0, cashStreakTimer = 0, cashPopTimer = 0, camTargetX = -0.3, camTargetZ = 0.5, camSmoothVx = 0, camSmoothVz = 0;
let rushActive = false, rushTimer = 0, rushCooldown = 42;
