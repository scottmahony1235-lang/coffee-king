let _curShopCacheKey = '', _curShopCache = null;
function curShop() {
  const hol = getActiveHoliday();
  const key = `${saveData.currentShop}|${saveData.activeTheme}|${hol ? hol.id : ''}`;
  if (key === _curShopCacheKey && _curShopCache) return _curShopCache;
  const base = SHOPS[saveData.currentShop];
  const dt = DECOR_THEMES.find(x => x.id === saveData.activeTheme);
  const merged = Object.assign({}, base, dt && dt.overrides, hol && hol.overrides);
  if (hol) {
    merged.holidayId = hol.id; merged.holidayLights = hol.lights;
    // holiday paint only goes on the flagship; the other shops keep their own walls so they stay recognisable
    if (saveData.currentShop !== 'coffee') for (const k of ['wallColor', 'wallTrim']) merged[k] = (dt && dt.overrides && dt.overrides[k]) || base[k];
  }
  _curShopCacheKey = key;
  return _curShopCache = merged;
}
function curState() { return saveData.shops[saveData.currentShop]; }
function padPrice(pad) { return Math.round(pad.basePrice * curShop().priceScale); }
function xpForLevel(lvl) { return 90 + (lvl - 1) * 140 + (lvl >= 4 ? (lvl - 3) * 160 : 0); }
function totalStaff(st = curState()) { return Object.values(st.staff).reduce((a, b) => a + b, 0); }
function unlockedPadCount(st = curState()) { let n = 0; for (const p of PAD_DEFS) if (st.unlockedPads[p.id]) n++; return n; }
function padAvailable(pad, st = curState()) { return !st.unlockedPads[pad.id] && pad.reqLvl <= st.lvl && (!pad.reqPad || !!st.unlockedPads[pad.reqPad]); }

function perkSum(key) {
  const up = curState().unlockedPads; let s = 0;
  for (const id in PAD_PERKS) { const v = PAD_PERKS[id][key]; if (v && up[id]) s += v; }
  return s;
}
function getShopCompletion(id) {
  const st = saveData.shops[id], pDone = unlockedPadCount(st);
  const uDone = ALL_UPGRADES.reduce((sum, u) => sum + (st.upgrades[u.key] || 0), 0);
  const uMax = ALL_UPGRADES.reduce((sum, u) => sum + u.max, 0);
  return { pDone, pTotal: PAD_DEFS.length, pct: Math.min(100, Math.round(((pDone / PAD_DEFS.length) * 0.72 + (uDone / uMax) * 0.28) * 100)) };
}
// Opening the next shop: build the Franchise Arch in the previous one, then pay for it there.
function franchiseOffer(id) {
  const idx = SHOP_ORDER.indexOf(id); if (idx <= 0) return null;
  const prev = SHOP_ORDER[idx - 1], pst = saveData.shops[prev];
  return { prev, cost: Math.round(250000 * SHOPS[prev].priceScale), arch: !!pst.unlockedPads.franchiseArch, open: !!saveData.unlockedShops[prev], cash: pst.cash };
}

function upgCost(def, lv) { return Math.round(def.base * Math.pow(def.step, lv) * curShop().priceScale); }
function staffCost(def, count) { return Math.round(def.base * Math.pow(def.step, count) * curShop().priceScale); }

function getRecipeBonus() {
  const st = curState(); let b = 1;
  for (const r of SECRET_RECIPES) if (r.shop === saveData.currentShop && st.stats.serve >= r.reqServe && st.lvl >= r.reqLvl) b += r.bonus;
  return b;
}
function getComboMult() { return comboCount >= 12 ? 1.5 : comboCount >= 6 ? 1.3 : comboCount >= 3 ? 1.15 : 1.0; }
function getRepMult(st = curState()) { return 1 + Math.max(0, (st.rep || 3) - 3) * 0.1; }

function getItemPrice(itemType, isVip = false) {
  const st = curState(), u = st.upgrades, shop = saveData.currentShop;
  const base = curShop().prices[itemType] || 15;
  let m = itemType === 'primary' ? 1 + u.prPrimary * 0.15 + perkSum('primary')
    : itemType === 'secondary' ? 1 + u.prSecond * 0.18 + perkSum('secondary') : 1 + u.prSpec * 0.20;
  m *= (1 + u.pAura * 0.08) * (1 + perkSum('all')) * (st.unlockedPads.fountain ? 1.2 : 1);
  if (isVip) m *= 2.2 * (st.unlockedPads.chandelier ? 1.5 : 1) * (st.staff.vipHost ? 1.3 : 1) * (1 + perkSum('vip'));
  if (rushActive) m *= shop === 'taco' ? 2.3 : 2;
  if (shop === 'burger') m *= 1.12;
  if (tipBoostTimer > 0) m *= 2;
  if (Weather.raining) m *= 1.2;
  m *= 1 + bestFriends() * FRIEND_BONUS;
  m *= getComboMult() * getRecipeBonus() * getRepMult(st) * (1 + Math.min(0.5, (saveData.criticStars || 0) * 0.02));
  return Math.round(base * m * saveData.crownMult);
}
function getPassiveRate() {
  const p = perkSum('passive');
  return p ? p * (curShop().prices.primary / 3) * saveData.crownMult : 0;
}
function getPlayerMaxStack() { const base = 6 + (curState().upgrades.pCap || 0) * 2; return saveData.currentShop === 'pizza' ? Math.ceil(base * 1.15) : base; }
function getShopPerkLabel(id) {
  return {
    coffee: '+15% drink speed', icecream: '+15% patience', pizza: '+15% carry stack', burger: '+12% prices', bakery: '+15% bake speed',
    sushi: '+15% tip chance', ramen: '+12% table speed', taco: '+15% rush payout', smoothie: '+10% move speed'
  }[id] || '';
}
function getPlayerSpeed() {
  return 4.1 * (1 + (curState().upgrades.pSpeed || 0) * 0.075) * (speedBoostTimer > 0 ? 1.55 : 1) * (saveData.currentShop === 'smoothie' ? 1.1 : 1);
}
function getMagnetRadius() { return 2.3 + (curState().upgrades.pMagnet || 0) * 0.35 + (curState().unlockedPads.tipJar ? 1.2 : 0); }
function getBrewDuration(itemType) {
  const u = curState().upgrades, shop = saveData.currentShop;
  const lv = itemType === 'primary' ? u.mPrimary : itemType === 'secondary' ? u.mSecond : u.mSpec;
  let speed = 1;
  if (itemType === 'primary') speed += perkSum('brewPrimary') + (shop === 'coffee' ? 0.15 : 0);
  if (itemType === 'secondary') speed += perkSum('brewSecondary');
  if (shop === 'bakery') speed += 0.15;
  return Math.max(0.3, (1.45 - lv * 0.11) / speed);
}
function getWorkerSpeed() { return 2.85 * (1 + (curState().upgrades.sSpeed || 0) * 0.075); }
function getWorkerCap() { return 2 + (curState().upgrades.sCap || 0); }
function getPatienceDrain() {
  const longer = 1 + perkSum('patience') + (saveData.currentShop === 'icecream' ? 0.15 : 0) + (Weather.raining ? 0.35 : 0);
  return 0.0125 / longer;
}
function getEatTime() {
  const t = Math.max(3.5, 7.0 - (curState().upgrades.turnover || 0) * 0.32);
  return saveData.currentShop === 'ramen' ? t * 0.88 : t;
}
// A chunk of cash that stays meaningful at every stage: used by the wheel, daily gifts and satchels.
function rewardCash(k = 1) {
  const st = curState();
  return Math.round(k * ((60 + st.lvl * 45) * curShop().priceScale * saveData.crownMult + (st.earnRate || 0) * 45));
}

function getDayPhase() {
  if (dayTime < 0.25) return { key: 'morning', label: 'Morning', tint: '#ffe8bd', alpha: 0.06, night: 0, rushName: 'Morning Rush' };
  if (dayTime < 0.52) return { key: 'noon', label: 'Midday', tint: '#ffffff', alpha: 0.0, night: 0, rushName: 'Lunch Rush' };
  if (dayTime < 0.78) return { key: 'sunset', label: 'Golden Hour', tint: '#ff9b54', alpha: 0.14, night: 0.45, rushName: 'Sunset Rush' };
  return { key: 'twilight', label: 'Night', tint: '#2a3566', alpha: 0.22, night: 1.0, rushName: 'Night Owl Rush' };
}
