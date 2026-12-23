const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function roundRect(ctx, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
const _emojiPics = {};
function itemPic(shop, type) {
  if (renderer3D) return renderer3D.itemPic(shop, type);
  const k = shop + type; if (_emojiPics[k]) return _emojiPics[k];
  const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.font = '70px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SHOPS[shop][type + 'Emoji'], 48, 52); c.url = () => c.toDataURL(); return _emojiPics[k] = c;
}
const itemName = type => curShop()[type + 'Name'];
const UPG_UI = {
  pSpeed: ['shoe', '#2f7fc4'], pCap: ['box', '#b9702a'], pMagnet: ['magnet', '#cf4434'], pClean: ['sparkle', '#1f938c'], pBag: ['bag', '#7a50c4'], pAura: ['crown', '#c98a12'],
  sSpeed: ['shoe', '#2f7fc4'], sCap: ['box', '#b9702a'], sTrain: ['hatcap', '#7a50c4'], mPrimary: ['cup', '#8a5833', 'primary'], mSecond: ['cup', '#8a5833', 'secondary'], mSpec: ['cup', '#8a5833', 'specialty'],
  prPrimary: ['tag', '#2f9a50', 'primary'], prSecond: ['tag', '#2f9a50', 'secondary'], prSpec: ['tag', '#2f9a50', 'specialty'], turnover: ['clock', '#1f938c'], dtVip: ['car', '#c2487f']
};
function upgText(u) {
  const t = (UPG_UI[u.key] || [])[2]; if (!t) return [u.name, u.desc];
  return u.key[0] === 'm' ? [`${itemName(t)} speed`, 'Machines finish each one sooner'] : [`${itemName(t)} price`, `+${{ primary: 15, secondary: 18, specialty: 20 }[t]}% base price per level`];
}

const UI = {
  shown: 0, open: null, tab: 'player', styleTab: 'decor', bookTab: 'regulars', toastN: 0, banners: [], hudT: 0, mapT: 0, picked: null,

  init() {
    document.querySelectorAll('[data-ic]').forEach(e => { e.innerHTML = ic(e.dataset.ic) + (e.dataset.label ? `<span>${e.dataset.label}</span>` : ''); });
    $('cash-ic').innerHTML = ic('cash'); $('task-ic').innerHTML = ic('check'); this.shown = curState().cash;
    document.addEventListener('click', e => {
      const el = e.target.closest('[data-act]');
      if (el && !el.disabled) { AudioFX.unlock(); if (this.act[el.dataset.act]) { this.act[el.dataset.act].call(this, el.dataset.arg, el); if (el.blur && !this.open) el.blur(); } }
      else if (e.target.id === 'modal') this.close();
    });
    document.addEventListener('contextmenu', e => { if (!e.target.closest('textarea, input')) e.preventDefault(); });
    const m = $('m-body'); m.addEventListener('input', e => this.onInput(e.target)); m.addEventListener('change', e => this.onInput(e.target, true));
    this.labelCanvas = $('labels'); this.lg = this.labelCanvas.getContext('2d'); this.resize();
  },
  resize() { const d = Math.min(devicePixelRatio || 1, 2), c = this.labelCanvas; c.width = Math.round(innerWidth * d); c.height = Math.round(innerHeight * d); this.ldpr = d; },

  // ---- messages ----
  toast(msg, icon = 'star', emo) {
    const box = $('toasts'), el = document.createElement('div'); el.className = 'toast'; el.innerHTML = (emo ? `<span class="emo">${emo}</span>` : ic(ICONS[icon] ? icon : 'star')) + `<span>${esc(msg)}</span>`; box.appendChild(el);
    while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => el.classList.add('out'), 3200); setTimeout(() => el.remove(), 3500);
  },
  banner(b) { this.banners.push(b); if (this.banners.length > 4) this.banners.splice(1, 1); if (!this.banT) this.nextBanner(); },
  nextBanner() {
    const b = this.banners.shift(); if (!b) { this.banT = 0; return; }
    const el = document.createElement('div'); el.className = 'ban'; el.innerHTML = `<span class="em">${b.pic ? `<img src="${b.pic}" alt="">` : b.big ? `<b>${b.big}</b>` : ic(b.icon)}</span><div><h3>${esc(b.title)}</h3><p>${esc(b.sub || '')}</p></div>`; $('banner').replaceChildren(el);
    this.banT = setTimeout(() => { el.classList.add('out'); setTimeout(() => { el.remove(); this.nextBanner(); }, 260); }, b.ms || 2600);
  },
  levelUp(lvl) {
    const news = [...REGIONS.filter(r => r.lvl === lvl && !r.pad).map(r => r.name), ...PAD_DEFS.filter(p => p.reqLvl === lvl && (p.kind === 'expansion' || padAvailable(p))).map(p => p.label)].slice(0, 3), staff = STAFF_ROLES.filter(s => s.reqLvl === lvl).map(s => s.name);
    this.banner({ big: lvl, title: `Level ${lvl}!`, sub: news.length || staff.length ? 'New: ' + [...news, ...staff].join(', ') : 'Guests are talking about you', ms: 3300 });
  },
  unlocked(pad, txt) { const pic = renderer3D && pad.kind !== 'expansion' ? renderer3D.padPic(pad.id).url() : null; if (pad.kind === 'expansion') this.banner({ icon: 'hammer', title: pad.label, sub: txt }); else { this.toast(`${pad.label}: ${txt}`, KIND_ICON[pad.kind]); if (pic) { const t = $('toasts').lastChild; t.firstChild.outerHTML = `<img src="${pic}" width="44" height="44" alt="">`; } } },
  event(title, sub, icon) { this.banner({ title, sub, icon, ms: 3000 }); },
  trophy(a, rew) { this.toast(`Trophy: ${a.name}  +$${fmt(rew)}`, 'trophy', a.icon); },
  portrait(r) { return renderer3D ? `<img src="${renderer3D.guestPic(r).url()}" alt="">` : ic('heart'); },
  hearts(n) { return `<span class="hearts" role="img" aria-label="${n} of ${MAX_HEARTS} hearts">${Array.from({ length: MAX_HEARTS }, (_, i) => ic('heart', i < n ? 'on' : '')).join('')}</span>`; },
  regular(r, had, h, gift) {
    if (!had) this.banner({ pic: renderer3D && renderer3D.guestPic(r).url(), icon: 'heart', title: `You met ${r.name}`, sub: 'A new regular! Read their story in the guest book', ms: 3800 });
    else if (h === MAX_HEARTS && had < h) { this.banner({ pic: renderer3D && renderer3D.guestPic(r).url(), icon: 'heart', title: `${r.name} is a best friend!`, sub: 'All your prices go up 2% for good', ms: 4200 }); AudioFX.lvlUp(); spawnConfetti(world.player.x, 1.6, world.player.z, 24); }
    else { this.toast(`${r.name} left you $${fmt(gift)}`, 'heart'); $('toasts').lastChild.firstChild.outerHTML = this.portrait(r); }
  },
  taskDone(t, reward) { this.toast(`${t.text}  +$${fmt(reward)}`, 'check'); const e = $('task'); e.classList.add('done'); setTimeout(() => e.classList.remove('done'), 900); },
  cashGained() { const e = $('cash-pill'); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); },

  // ---- per-frame ----
  tick(dt) {
    const st = curState(), d = st.cash - this.shown; this.shown = Math.abs(d) < 1 ? st.cash : this.shown + d * (1 - Math.exp(-9 * dt)); const txt = fmt(this.shown); if (txt !== this._cash) { this._cash = txt; $('hud-cash').textContent = txt; }
    if ((this.hudT -= dt) <= 0) { this.hudT = 0.12; updateHUD(); } if ((this.mapT -= dt) <= 0) { this.mapT = 0.16; this.minimap(); }
    if (started && !paused) this.tutorial(dt);
  },
  boost(cls, icon, txt) { return `<span class="boost" style="background:${cls}">${ic(icon)}${txt}</span>`; },
  minimap() {
    const c = $('minimap'); if (!c.offsetParent) return; const g = c.getContext('2d'), S = 300 / 66, X = x => (x + 39) * S, Z = z => (z + 28.5) * S, st = curState(), th = curShop(), p = world.player; g.clearRect(0, 0, 300, 300);
    g.fillStyle = 'rgba(120,120,128,.55)'; for (const r of ROADS) g.fillRect(X(r.x0), Z(Math.max(-28, r.z0)), (Math.min(27, r.x1) - r.x0) * S, (r.z1 - Math.max(-28, r.z0)) * S);
    for (const r of REGIONS) { const on = r.on(st); g.fillStyle = on ? (r.indoor ? th.floorA : '#9cc46a') : 'rgba(255,248,236,.1)'; g.fillRect(X(r.x0) + 1, Z(r.z0) + 1, (r.x1 - r.x0) * S - 2, (r.z1 - r.z0) * S - 2); if (!on && lotTeaserSafe(r)) drawIcon(g, 'lock', X((r.x0 + r.x1) / 2), Z((r.z0 + r.z1) / 2), 24, 'rgba(255,248,236,.7)'); }
    for (const q of PAD_DEFS) if (padAvailable(q, st)) { const ok = st.cash >= padPrice(q) - (st.padProgress[q.id] || 0); g.fillStyle = ok ? '#ffb01f' : 'rgba(60,30,18,.5)'; g.beginPath(); g.arc(X(q.x), Z(q.z), ok ? 6 : 4, 0, TAU); g.fill(); }
    g.fillStyle = '#d8392f'; for (const c2 of world.customers) if (c2.state === 'queue') { g.beginPath(); g.arc(X(c2.x), Z(c2.z), 3.4, 0, TAU); g.fill(); } if (goldenSatchel) { g.fillStyle = '#fff'; g.beginPath(); g.arc(X(goldenSatchel.x), Z(goldenSatchel.z), 6, 0, TAU); g.fill(); }
    g.save(); g.translate(X(p.x), Z(p.z)); g.rotate(-p.angle + Math.PI); g.fillStyle = '#fff'; g.strokeStyle = '#2a1810'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -11); g.lineTo(9, 9); g.lineTo(0, 4); g.lineTo(-9, 9); g.closePath(); g.stroke(); g.fill(); g.restore();
  },

  // ---- first five minutes ----
  STEPS: [
    { ic: 'shoe', t: 'Walk around', s: () => matchMedia('(pointer: coarse)').matches ? 'Drag anywhere on the screen' : 'WASD, arrow keys, or drag with the mouse', at: () => null, ok: u => u.walked > 2.2 },
    { ic: 'cup', t: 'Pick up fresh coffee', s: () => 'Stand still in front of the machine', at: () => ({ x: world.stations[0].x, z: world.stations[0].z + 1.4, kind: 'pickup' }), ok: () => world.player.stack.length >= 2 },
    { ic: 'register', t: 'Take it to the register', s: () => 'Guests are waiting on the other side', at: () => ({ x: 2.4, z: -2.8, kind: 'serve' }), ok: () => curState().stats.serve >= 1 },
    { ic: 'cash', t: 'Grab your money', s: () => 'Walk over the green mat', at: () => ({ x: REG1_CASH_MAT.x, z: REG1_CASH_MAT.z, kind: 'cash' }), ok: () => (curState().stats.earned || 0) > 12 },
    { ic: 'hammer', t: 'Build something', s: () => 'Stand on a glowing tile until it fills up', at: () => { const st = curState(), a = PAD_DEFS.filter(p => padAvailable(p, st)).sort((x, y) => padPrice(x) - padPrice(y))[0]; return a && { x: a.x, z: a.z, kind: 'pad' }; }, ok: () => unlockedPadCount() >= 1 },
    { ic: 'team', t: 'Hire your first helper', s: () => { const c = staffCost(STAFF_ROLES[0], 0); return curState().cash >= c ? 'Open Upgrade, then Team' : `Serve guests until you have $${c}`; }, at: () => null, ok: () => totalStaff() >= 1 }
  ],
  tutorialTarget() { const s = this.STEPS[saveData.tutorial]; return s && s.at(); },
  tutorial(dt) {
    const el = $('coach'), s = this.STEPS[saveData.tutorial]; if (!s) { if (!el.hidden) el.hidden = true; return; } const p = world.player; this.walked = (this.walked || 0) + Math.hypot(p.vx, p.vz) * dt;
    const last = saveData.tutorial === this.STEPS.length - 1; $('btn-upgrade').classList.toggle('pulse', last && curState().cash >= staffCost(STAFF_ROLES[0], 0));
    if (s.ok(this)) { saveData.tutorial++; AudioFX.perfect(); fx('sparkle', p.x, 1.4, p.z, { count: 14 }); if (!this.STEPS[saveData.tutorial]) { saveData.tutorial = 99; el.hidden = true; $('btn-upgrade').classList.remove('pulse'); this.banner({ icon: 'crown', title: 'The café is yours', sub: 'Build every tile, then take the crown to the next shop', ms: 3600 }); } persistSave(); return; }
    const sub = s.s(), key = saveData.tutorial + sub; if (key !== this._coach || el.hidden) { this._coach = key; el.hidden = false; el.innerHTML = ic(s.ic) + `<span>${s.t}<small>${sub}</small></span>`; }
  },

  // ---- panels ----
  openPanel(id) {
    if (this.open && this.open !== id) this.close(true); this.open = id; AudioFX.open(); Input.keys = {}; Input.end(); this.render(); $('modal').classList.add('open'); $('m-body').scrollTop = 0; $('modal').querySelector('.sheet').classList.toggle('sm', ['settings', 'wheel', 'daily', 'away', 'reset'].includes(id));
  },
  close(silent) { if (!this.open || this.spinning) return; const was = this.open; this.open = null; $('modal').classList.remove('open'); if (!silent) AudioFX.close(); persistSave(); if (was === 'reset') { this.openPanel('settings'); return; } if (was === 'away' && !silent) this.maybeDaily(); },
  render() { const p = this.panels[this.open]; if (!p) return; const [title, body, wallet] = p.call(this); $('m-title').innerHTML = `<span>${title}</span>` + (wallet ? `<span class="wallet">${ic('cash')}${fmt(curState().cash)}</span>` : ''); $('m-body').innerHTML = body; if (this.open === 'wheel') this.drawWheel(); },
  upgRows(defs) {
    const st = curState(); return `<div class="rows">` + defs.map(u => {
      const lv = st.upgrades[u.key] || 0, cost = upgCost(u, lv), max = lv >= u.max, [name, desc] = upgText(u), [icn, col, it] = UPG_UI[u.key];
      return `<div class="row"><span class="pic" style="background:${it && u.key[0] === 'm' ? '#f3e2c8' : col}">${it && u.key[0] === 'm' ? `<img src="${itemPic(saveData.currentShop, it).url()}" alt="">` : ic(icn)}</span><div><strong>${esc(name)}</strong><small>${esc(desc)}</small><span class="pips" role="img" aria-label="Level ${lv} of ${u.max}">${Array.from({ length: u.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span></div><div class="row-act">${max ? '' : `<button class="btn soft watch" data-act="watch" data-arg="${u.key}" title="Watch a 30 second showcase for a free level">${ic('tv')}Free</button>`}<button class="btn green" data-act="upg" data-arg="${u.key}" ${max || st.cash < cost ? 'disabled' : ''}>${max ? 'Maxed' : '$' + fmt(cost)}</button></div></div>`;
    }).join('') + '</div>';
  },
  panels: {
    upgrades() {
      const st = curState(), tabs = [['player', 'crown', 'You'], ['staff', 'team', 'Team'], ['shop', 'shop', 'Shop']]; let h = `<div class="tabs">` + tabs.map(([k, i, n]) => `<button class="${this.tab === k ? 'on' : ''}" data-act="tab" data-arg="${k}">${ic(i)}${n}</button>`).join('') + '</div>';
      if (this.tab === 'player') h += this.upgRows(PLAYER_UPGRADES);
      else if (this.tab === 'shop') h += this.upgRows(SHOP_UPGRADES);
      else h += '<div class="rows">' + STAFF_ROLES.map(s => { const n = st.staff[s.role] || 0, cost = staffCost(s, n), lock = s.reqLvl && st.lvl < s.reqLvl, max = n >= s.max; return `<div class="row ${lock ? 'dim' : ''}"><span class="pic tall" style="background:${s.color}33">${renderer3D ? `<img src="${renderer3D.staffPic(s.role).url()}" alt="">` : s.icon}</span><div><strong>${s.name}</strong><small>${lock ? `Joins at level ${s.reqLvl}` : s.desc}</small><span class="pips" role="img" aria-label="${n} of ${s.max} hired">${Array.from({ length: s.max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></div><div class="row-act"><button class="btn green" data-act="hire" data-arg="${s.role}" ${lock || max || st.cash < cost ? 'disabled' : ''}>${max ? 'Full' : lock ? `Level ${s.reqLvl}` : 'Hire $' + fmt(cost)}</button></div></div>`; }).join('') + '</div><h4>Training</h4>' + this.upgRows(STAFF_UPGRADES);
      return ['Upgrade', h, true];
    },
    shops() {
      const h = `<p class="muted">Every new shop raises all earnings by 35% for good. Your current boost is ×${saveData.crownMult.toFixed(2)}. Shops you leave keep earning a share while you work elsewhere.</p><div class="shops">` + SHOP_ORDER.map(id => {
        const s = SHOPS[id], own = saveData.unlockedShops[id], cur = saveData.currentShop === id, c = getShopCompletion(id), o = franchiseOffer(id), img = renderer3D ? `<img src="${renderer3D.shopPic(id).url()}" alt="">` : `<span style="font-size:64px">${s.icon}</span>`; let act = '', note;
        if (own) { note = `${getShopPerkLabel(id)}. ${c.pDone} of ${c.pTotal} tiles built`; act = cur ? `<button class="btn soft" disabled>You are here</button>` : `<button class="btn" data-act="visit" data-arg="${id}">Visit</button>`; }
        else if (!o.open) { note = `Open ${SHOPS[o.prev].name} first`; act = `<button class="btn" disabled>Locked</button>`; }
        else if (!o.arch) { note = `Build the Franchise Arch in ${SHOPS[o.prev].name} (VIP Lounge, level 6)`; act = `<button class="btn" disabled>$${fmt(o.cost)}</button>`; }
        else { note = `${getShopPerkLabel(id)}. Paid from ${SHOPS[o.prev].name}'s till`; act = `<button class="btn green" data-act="franchise" data-arg="${id}" ${o.cash < o.cost ? 'disabled' : ''}>Open for $${fmt(o.cost)}</button>`; }
        return `<div class="shopc ${cur ? 'cur' : ''} ${own ? '' : 'shut'}"><div class="hero" style="background:linear-gradient(${s.skyColor}, ${mixCss(s.floorA)})">${img}${own ? '' : ic('lock')}</div><div class="in"><strong>${s.name}</strong><small>${SHOP_LOOKS[id].tag}. ${note}</small>${own ? `<span class="bar"><i style="width:${c.pct}%"></i></span>` : '<span style="height:12px"></span>'}${act}</div></div>`;
      }).join('') + '</div>'; return ['Your empire', h, true];
    },
    style() {
      const st = curState(); let h = `<div class="tabs">` + [['decor', 'palette', 'Decor'], ['hats', 'crown', 'Hats']].map(([k, i, n]) => `<button class="${this.styleTab === k ? 'on' : ''}" data-act="styleTab" data-arg="${k}">${ic(i)}${n}</button>`).join('') + '</div><div class="grid3">';
      if (this.styleTab === 'decor') { const base = SHOPS[saveData.currentShop]; h += DECOR_THEMES.map(t => { const own = saveData.unlockedThemes.includes(t.id), on = saveData.activeTheme === t.id, v = Object.assign({}, base, t.overrides), low = st.lvl < t.reqLvl; return `<div class="tile ${on ? 'on' : ''}"><span class="sw">${[v.wallColor, v.wallTrim, v.floorA, v.accent].map(c => `<i style="background:${c}"></i>`).join('')}</span><strong>${t.id === 'classic' ? 'House style' : t.name}</strong><small>${t.id === 'classic' ? "This shop's own colours" : t.desc}</small><button class="btn ${own ? (on ? 'soft' : '') : 'green'}" data-act="theme" data-arg="${t.id}" ${on || (!own && (low || st.cash < t.cost)) ? 'disabled' : ''}>${on ? 'In use' : own ? 'Use' : low ? `Level ${t.reqLvl}` : '$' + fmt(t.cost)}</button></div>`; }).join(''); if (getActiveHoliday()) h += `</div><p class="muted" style="margin-top:14px">The ${getActiveHoliday().label} decorations sit on top of your theme. You can turn them off in Settings.</p><div>`; }
      else h += HATS.map(x => { const own = saveData.wardrobe.owned.includes(x.id), on = saveData.wardrobe.hat === x.id; return `<div class="tile ${on ? 'on' : ''}">${renderer3D ? `<img src="${renderer3D.hatPic(x.id).url()}" alt="">` : ''}<strong>${x.name}</strong><small>${x.desc}</small><button class="btn ${own ? (on ? 'soft' : '') : 'green'}" data-act="hat" data-arg="${x.id}" ${on || (!own && st.cash < x.cost) ? 'disabled' : ''}>${on ? 'Wearing' : own ? 'Wear' : '$' + fmt(x.cost)}</button></div>`; }).join('');
      return ['Style', h + '</div>', true];
    },
    trophies() {
      const met = REGULARS.filter(r => heartsOf(r.id)).length, tabs = `<div class="tabs">` + [['regulars', 'heart', 'Regulars'], ['trophies', 'trophy', 'Trophies']].map(([k, i, n]) => `<button class="${this.bookTab === k ? 'on' : ''}" data-act="bookTab" data-arg="${k}">${ic(i)}${n}</button>`).join('') + '</div>';
      if (this.bookTab === 'regulars') return ['Guest book', tabs + `<p class="muted">You know ${met} of ${REGULARS.length}. Serve them well when they visit to hear more of their story. Every best friend adds 2% to all prices${bestFriends() ? `: +${bestFriends() * 2}% so far` : ''}.</p><div class="guests">` + REGULARS.map(r => { const n = heartsOf(r.id); return `<div class="guest ${n ? '' : 'off'} ${n >= MAX_HEARTS ? 'full' : ''}"><span class="face">${this.portrait(r)}</span><div><strong>${n ? r.name : 'Someone new'}</strong>${this.hearts(n)}<small>${n ? `“${esc(r.lines[n - 1])}”` : r.hint}</small></div></div>`; }).join('') + '</div>'];
      const st = curState(), got = ACHIEVEMENTS.filter(a => saveData.achievements[a.id]).length, rec = SECRET_RECIPES.filter(r => r.shop === saveData.currentShop); let h = tabs + `<h4>Secret recipes</h4><div class="grid3">` + rec.map(r => { const ok = st.stats.serve >= r.reqServe && st.lvl >= r.reqLvl; return `<div class="tile ${ok ? '' : 'off'}"><span class="emo">${r.icon}</span><strong>${r.name}</strong><small>${ok ? `+${Math.round(r.bonus * 100)}% on every price` : `Level ${r.reqLvl} and ${r.reqServe} guests served`}</small></div>`; }).join('') + `</div><h4>Trophies: ${got} of ${ACHIEVEMENTS.length}</h4><div class="grid3">`;
      h += ACHIEVEMENTS.map(a => { const ok = saveData.achievements[a.id]; return `<div class="tile ${ok ? '' : 'off'}"><span class="emo">${a.icon}</span><strong>${a.name}</strong><small>${a.desc}</small><small><b>${ok ? 'Earned' : '$' + fmt(a.reward * saveData.crownMult)}</b></small></div>`; }).join('') + '</div>';
      const s = st.stats; h += `<h4>${curShop().name} so far</h4><p>${[[s.serve, 'guests served'], [s.perfect || 0, 'perfect serves'], [s.maxCombo || 0, 'best combo'], [s.clean, 'tables wiped'], [s.angry || 0, 'walked out'], [s.pets || 0, 'cat pets']].map(([n, t]) => `<b>${fmt(n)}</b> ${t}`).join(' &nbsp; ')}</p>`; return ['Trophies', h];
    },
    wheel() { const r = bonusCooldown <= 0; return ['Lucky wheel', `<div class="wheel"><canvas id="wheel" width="680" height="680"></canvas></div><div class="center"><button class="btn green" data-act="spin" ${r ? '' : 'disabled'}>${r ? 'Spin' : 'Ready in ' + fmtTime(bonusCooldown)}</button></div>`]; },
    daily() { const n = saveData.daily.streak % 7; return ['Daily gift', `<p>Come back each day and the gift grows. Miss a day and it starts over.</p><div class="days">` + DAILY_REWARDS.map((d, i) => `<div class="day ${i < n ? 'got' : i === n ? 'now' : ''} ${i === 6 ? 'last' : ''}">Day ${i + 1}${ic(i < n ? 'check' : i === 6 ? 'gift' : 'cash')}<b>$${fmt(rewardCash(d.cash))}</b></div>`).join('') + `</div><div class="center"><button class="btn green" data-act="daily">Collect</button></div>`]; },
    away() { const a = this.away; return ['Welcome back', `<p>You were gone for ${fmtTime(a.secs)}${a.capped ? ' (your staff can cover 4 hours)' : ''}. The café kept going and put this aside:</p><div class="center"><div class="bigcash">$${fmt(a.total)}</div><button class="btn green" data-act="away">Collect</button></div>`]; },
    settings() {
      const s = saveData.settings, seg = (act, cur, opts) => `<div class="seg">${opts.map(([v, n]) => `<button class="${cur === v ? 'on' : ''}" data-act="${act}" data-arg="${v}">${n}</button>`).join('')}</div>`, opt = HOLIDAY_ORDER.map(h => `<option value="${h}" ${saveData.holidayPref === h ? 'selected' : ''}>${h === 'auto' ? 'Follow the calendar' : h === 'off' ? 'Off' : HOLIDAY_THEMES.find(x => x.id === h).label}</option>`).join('');
      return ['Settings', `<label class="set"><span>Music</span><input type="range" min="0" max="1" step="0.05" value="${s.music}" data-set="music"></label><label class="set"><span>Sound effects</span><input type="range" min="0" max="1" step="0.05" value="${s.sfx}" data-set="sfx"></label>
        <div class="set"><span>Graphics<small>${renderer3D ? `Auto finds the best picture this device can keep smooth. Now: ${{ high: 'high', medium: 'mid', low: 'low' }[renderer3D.tier]}, ${Math.round(renderer3D.sharpness * 100)}% sharpness` : 'This device has no WebGL, so a simpler view is used'}</small></span>${seg('quality', s.quality, [['auto', 'Auto'], ['low', 'Low'], ['medium', 'Mid'], ['high', 'High']])}</div>
        <div class="set"><span>Guide arrow</span>${seg('guide', String(saveData.showGuideArrow), [['true', 'On'], ['false', 'Off']])}</div><div class="set"><span>Screen shake</span>${seg('shake', String(s.shake), [['true', 'On'], ['false', 'Off']])}</div><label class="set"><span>Holiday decorations</span><select data-set="holiday">${opt}</select></label>
        <div class="btns"><button class="btn soft" data-act="full">${ic('expand')}Full screen</button>${started ? '<button class="btn soft" data-act="home">Title screen</button>' : ''}<button class="btn soft" data-act="share">${ic('share')}Share game</button>${Install.prompt ? `<button class="btn" data-act="install">${ic('cup')}Add to home screen</button>` : ''}</div>
        <h4>Keys</h4><p class="muted">Move: WASD or arrows. Zoom: mouse wheel. U upgrade, M empire, H style, T trophies, G wheel, C catering, F photo, N sound, P or Esc settings. Gamepads work too.</p>
        <h4>Save code</h4><p class="muted">Your game saves by itself on this device. Copy the code to move it to another one.</p><textarea id="save-code" rows="2" placeholder="Paste a save code here" aria-label="Save code"></textarea><div class="btns"><button class="btn soft" data-act="export">Copy my code</button><button class="btn soft" data-act="import">Load this code</button></div><div class="btns"><button class="btn red" data-act="open" data-arg="reset">Erase progress</button></div>`];
    },
    reset() { return ['Erase everything?', `<p>All nine shops, trophies and hats will be gone. This can't be undone. If you might want them back, copy your save code first.</p><div class="btns"><button class="btn soft" data-act="close">Keep playing</button><button class="btn red" data-act="reset">Erase progress</button></div>`]; }
  },

  onInput(el, done) {
    const k = el.dataset && el.dataset.set; if (!k) return;
    if (k === 'holiday') { if (!done) return; saveData.holidayPref = el.value; _curShopCacheKey = ''; _holidayAutoCacheKey = ''; _cachedBgKey = ''; refreshLayout(); if (renderer3D) renderer3D.rebuildShop(); updateHUD(); persistSave(); return; }
    saveData.settings[k] = Number(el.value); if (saveData.muted && Number(el.value) > 0) { saveData.muted = false; updateHUD(); } AudioFX.applyVolumes(); if (done) { if (k === 'sfx') AudioFX.register(); persistSave(); }
  },
  act: {
    open(id) { this.openPanel(id); }, close() { this.close(); },
    play() { Game.start(); },
    tab(k) { this.tab = k; AudioFX.tap(); this.render(); $('m-body').scrollTop = 0; }, styleTab(k) { this.styleTab = k; AudioFX.tap(); this.render(); }, bookTab(k) { this.bookTab = k; AudioFX.tap(); this.render(); $('m-body').scrollTop = 0; },
    photo() { Photo.open(); }, snap() { Photo.snap(); }, photoClose() { Photo.close(); }, share() { shareGame(); },
    install() { const p = Install.prompt; if (p) { p.prompt(); p.userChoice.finally(() => { Install.prompt = null; if (this.open === 'settings') this.render(); }); } },
    upg(key) { const u = ALL_UPGRADES.find(x => x.key === key), st = curState(), lv = st.upgrades[key] || 0, cost = upgCost(u, lv); if (lv >= u.max || st.cash < cost) return; st.cash -= cost; st.upgrades[key] = lv + 1; addXP(14); AudioFX.pop(); AudioFX.cash(Math.min(10, lv)); persistSave(); this.render(); },
    watch(key) { const u = ALL_UPGRADES.find(x => x.key === key); if (u && (curState().upgrades[key] || 0) < u.max) startRewardedAd(Object.assign({}, u, { name: upgText(u)[0] })); },
    hire(role) { const d = STAFF_ROLES.find(x => x.role === role), st = curState(), n = st.staff[role] || 0, cost = staffCost(d, n); if (n >= d.max || st.cash < cost) return; st.cash -= cost; st.staff[role] = n + 1; syncWorkers(); addXP(24); checkTaskComplete(); checkAchievements(); AudioFX.unlockFanfare(); this.toast(`${d.name} joined the team`, 'team'); persistSave(); this.render(); },
    visit(id) { this.close(true); Game.travel(id); },
    franchise(id) { if (!buyFranchise(id)) return; this.close(true); AudioFX.lvlUp(); Game.travel(id, true); },
    theme(id) { const t = DECOR_THEMES.find(x => x.id === id), st = curState(); if (!saveData.unlockedThemes.includes(id)) { if (st.cash < t.cost || st.lvl < t.reqLvl) return; st.cash -= t.cost; saveData.unlockedThemes.push(id); AudioFX.unlockFanfare(); } else AudioFX.pop(); saveData.activeTheme = id; checkAchievements(); persistSave(); if (renderer3D) renderer3D.rebuildShop(); this.render(); },
    hat(id) { const x = HATS.find(q => q.id === id), st = curState(), w = saveData.wardrobe; if (!w.owned.includes(id)) { if (st.cash < x.cost) return; st.cash -= x.cost; w.owned.push(id); AudioFX.unlockFanfare(); } else AudioFX.pop(); w.hat = id; persistSave(); this.render(); },
    mute() { saveData.muted = !saveData.muted; AudioFX.applyVolumes(); persistSave(); updateHUD(); },
    quality(q) { saveData.settings.quality = q; if (renderer3D) { if (q === 'auto') { renderer3D.step = 0; Object.assign(renderer3D.auto, { n: 0, t: 0, skip: 1, limit: 0, ceil: -1, wait: 2e4, trial: null }); } renderer3D.applyQuality(); } AudioFX.tap(); persistSave(); this.render(); },
    guide(v) { saveData.showGuideArrow = v === 'true'; AudioFX.tap(); this.render(); }, shake(v) { saveData.settings.shake = v === 'true'; AudioFX.tap(); this.render(); },
    full() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => this.toast('Full screen is blocked here', 'expand')); },
    home() { this.close(true); Game.home(); },
    task() { const t = TASK_TEMPLATES[curState().taskIdx]; if (t) { this.toast(`${t.text} for $${fmt(t.reward * saveData.crownMult)}`, 'check'); if (t.type === 'padId') { const p = PAD_DEFS.find(q => q.id === t.id); if (renderer3D && padAvailable(p)) renderer3D.focus(p.x, p.z, 1.6); } } },
    cater() {
      const p = world.player, o = cateringOrder; if (!o) return; let n = 0; for (let i = p.stack.length - 1; i >= 0 && o.have < o.need; i--) if (p.stack[i] !== 'trash') { p.stack.splice(i, 1); o.have++; n++; }
      if (!n) { AudioFX.error(); this.toast('Pick up some items first', 'truck'); return; } AudioFX.pop(); fx('burst', p.x, 1.3, p.z, { color: '#7ad7f0', count: 12 });
      if (o.have >= o.need) { const win = Math.round((260 + curState().lvl * 90) * saveData.crownMult * curShop().priceScale * (1 + perkSum('cater'))); curState().cash += win; cateringOrder = null; cateringCooldown = curState().unlockedPads.courierBell ? 45 : 72; addXP(55); bumpStat('cater', 1); AudioFX.lvlUp(); spawnConfetti(p.x, 1.6, p.z, 24); addFloat(`+$${fmt(win)}`, p.x, 2.9, p.z, 'banner'); this.cashGained(); this.toast(`Catering delivered: $${fmt(win)}`, 'truck'); } updateHUD();
    },
    spin() { this.spin(); },
    daily() { const d = saveData.daily, r = rewardCash(DAILY_REWARDS[d.streak % 7].cash); curState().cash += r; d.streak++; d.last = dayKey(); AudioFX.unlockFanfare(); this.cashGained(); if (renderer3D) FX.confetti(renderer3D.fxs, world.player.x, 2, world.player.z, { count: 80 }); this.toast(`Daily gift: $${fmt(r)}`, 'gift'); this.close(true); persistSave(); },
    away() { const a = this.away; for (const id in a.by) saveData.shops[id].cash += a.by[id]; AudioFX.unlockFanfare(); this.cashGained(); this.close(); persistSave(); },
    export() { const code = btoa(unescape(encodeURIComponent(JSON.stringify(saveData)))), box = $('save-code'); box.value = code; box.select(); const ok = () => this.toast('Save code copied', 'check'), no = () => this.toast('Select the code and copy it', 'check'); if (navigator.clipboard) navigator.clipboard.writeText(code).then(ok, no); else no(); },
    import() { try { const p = JSON.parse(decodeURIComponent(escape(atob($('save-code').value.trim())))); if (!p || !p.shops) throw 0; saveData = parseSave(JSON.stringify(p)); _curShopCacheKey = ''; this.close(true); buildWorldForShop(); this.shown = curState().cash; persistSave(); AudioFX.applyVolumes(); AudioFX.lvlUp(); this.toast('Save loaded', 'check'); } catch (_) { AudioFX.error(); this.toast("That code doesn't look right", 'close'); } },
    reset() { saveData = defaultSave(); _curShopCacheKey = ''; this.open = null; $('modal').classList.remove('open'); this.walked = 0; this.shown = 75; buildWorldForShop(); started = true; persistSave(); Game.home(); }
  },
  hotkey(k) {
    const ad = $('modal-reward-ad').classList.contains('open'); if (ad) return;
    if (Photo.on) { if (k === 'escape' || k === 'f' || k === 'p') Photo.close(); else if (k === 'enter' || k === ' ') Photo.snap(); return; }
    if (k === 'escape' || k === 'p') { if (this.open) this.close(); else this.openPanel('settings'); return; }
    if (!started) { if ((k === 'enter' || k === ' ') && !this.open && !document.activeElement.closest('button')) Game.start(); return; }
    const map = { u: 'upgrades', m: 'shops', h: 'style', t: 'trophies', g: 'wheel' }; if (map[k]) { AudioFX.unlock(); this.open === map[k] ? this.close() : this.openPanel(map[k]); } else if (k === 'c' && cateringOrder && !this.open) this.act.cater.call(this); else if (k === 'n') this.act.mute.call(this); else if (k === 'f' && !this.open) Photo.open();
  },

  // ---- lucky wheel ----
  wheelA: 0,
  drawWheel() {
    const c = $('wheel'); if (!c) return; const g = c.getContext('2d'), R = 330, n = WHEEL.length; g.clearRect(0, 0, 680, 680); g.save(); g.translate(340, 340); g.fillStyle = '#2e1b12'; g.beginPath(); g.arc(0, 0, 338, 0, TAU); g.fill(); g.rotate(this.wheelA);
    WHEEL.forEach((w, i) => { const a = i / n * TAU - Math.PI / 2 - Math.PI / n; g.fillStyle = w.col; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R - 12, a, a + TAU / n); g.closePath(); g.fill(); g.strokeStyle = 'rgba(46,27,18,.35)'; g.lineWidth = 4; g.stroke(); g.save(); g.rotate(a + Math.PI / n + Math.PI / 2); drawIcon(g, w.icon, 0, -R * 0.68, 78, '#fff'); g.fillStyle = '#fff'; g.font = '600 34px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText(w.id.startsWith('cash') || w.id === 'jackpot' ? '$' + fmt(rewardCash(w.mult)) : w.label, 0, -R * 0.42, 118); g.restore(); });
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.fillStyle = i % 2 ? '#ffd76a' : '#fff8ec'; g.beginPath(); g.arc(Math.cos(a) * (R - 3), Math.sin(a) * (R - 3), 8, 0, TAU); g.fill(); } g.fillStyle = '#2e1b12'; g.beginPath(); g.arc(0, 0, 58, 0, TAU); g.fill(); g.rotate(-this.wheelA); drawIcon(g, 'crown', 0, -2, 66, '#ffc93d'); g.restore();
  },
  spin() {
    if (this.spinning || bonusCooldown > 0) return; let r = Math.random() * WHEEL.reduce((s, w) => s + w.w, 0), k = 0; while ((r -= WHEEL[k].w) > 0) k++; const n = WHEEL.length, from = this.wheelA % TAU, to = TAU * 6 - k / n * TAU + rand(-0.3, 0.3) * TAU / n, t0 = performance.now(); let tick = 0; this.spinning = true; $('m-body').querySelector('.btn').disabled = true;
    const step = now => { const u = Math.min(1, (now - t0) / 3900), e = 1 - Math.pow(1 - u, 3.6); this.wheelA = from + (to - from) * e; this.drawWheel(); const seg = Math.floor(this.wheelA / TAU * n + 0.5); if (seg !== tick) { tick = seg; AudioFX.tick(); } if (u < 1) requestAnimationFrame(step); else setTimeout(() => { this.spinning = false; bonusCooldown = 180; this.prize(WHEEL[k]); this.close(true); }, 450); }; requestAnimationFrame(step);
  },
  prize(w) {
    const st = curState(), p = world.player; if (w.mult) { const c = rewardCash(w.mult); st.cash += c; addFloat(`+$${fmt(c)}`, p.x, 2.8, p.z, 'banner'); this.cashGained(); AudioFX.lvlUp(); this.banner({ icon: w.icon, title: w.id === 'jackpot' ? 'Jackpot!' : `$${fmt(c)}`, sub: w.id === 'jackpot' ? `$${fmt(c)} in one spin` : 'Straight into the till' }); }
    else if (w.id === 'speed') { speedBoostTimer = w.secs; AudioFX.unlockFanfare(); this.banner({ icon: 'bolt', title: 'Double shot', sub: `55% faster for ${w.secs} seconds` }); } else if (w.id === 'tips') { tipBoostTimer = w.secs; AudioFX.unlockFanfare(); this.banner({ icon: 'star', title: 'Double tips', sub: `Everything pays twice for ${w.secs} seconds` }); }
    else if (w.id === 'rush') startRush(w.secs); else { AudioFX.unlockFanfare(); addXP(Math.round(xpForLevel(st.lvl) * 0.4)); this.toast('Experience boost', 'crown'); }
    spawnConfetti(p.x, 1.6, p.z, w.id === 'jackpot' ? 60 : 22); persistSave(); updateHUD();
  },
  maybeDaily() { if (saveData.daily.last === dayKey() || saveData.tutorial < 99) return; const y = new Date(); y.setDate(y.getDate() - 1); if (saveData.daily.last !== dayKey(y)) saveData.daily.streak = 0; this.openPanel('daily'); }
};
const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const mixCss = c => { const n = parseInt(c.slice(1), 16), m = v => Math.round(v * 0.72 + 255 * 0.28); return `rgb(${m(n >> 16)},${m(n >> 8 & 255)},${m(n & 255)})`; };
const lotTeaserSafe = r => typeof lotTeaser === 'function' && lotTeaser(r);
function showToast(msg) { const m = /^(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u.exec(msg); UI.toast(m ? m[2] : msg, 'gift'); }
function renderUpgradeModal() { if (UI.open === 'upgrades') UI.render(); }

function updateHUD() {
  const st = curState(), T = (id, v) => { const e = $(id); if (e._v !== v) { e._v = v; e.textContent = v; } }, H = (id, v) => { const e = $(id); if (e._v !== v) { e._v = v; e.innerHTML = v; } };
  T('hud-lvl', st.lvl); T('hud-shop', curShop().name); H('hud-rep', ic('star') + (st.rep || 3).toFixed(1) + (saveData.crownMult > 1 ? ` &nbsp;×${saveData.crownMult.toFixed(2)}` : '')); $('xp-ring').style.strokeDashoffset = 176 * (1 - clamp(st.xp / xpForLevel(st.lvl), 0, 1)); T('hud-rate', st.earnRate > 0.25 ? `$${fmt(st.earnRate * 60)} a minute` : '');
  const t = TASK_TEMPLATES[st.taskIdx]; $('task').hidden = !t; if (t) { const v = Math.min(t.target, getTaskProgress(t)); T('task-text', t.text); T('task-num', `${v}/${t.target}`); $('task-bar').style.width = v / t.target * 100 + '%'; }
  let b = ''; if (Weather.raining) b += UI.boost('#3f6f8f', 'umbrella', '+20%'); if (rushActive) b += UI.boost('#c94a24', 'flame', `Rush ${Math.ceil(rushTimer)}`); if (tipBoostTimer > 0) b += UI.boost('#c2487f', 'star', `2× ${Math.ceil(tipBoostTimer)}`); if (speedBoostTimer > 0) b += UI.boost('#2f7fc4', 'bolt', `${Math.ceil(speedBoostTimer)}`); if (comboCount >= 3) b += UI.boost('#b36b00', 'bolt', `${comboCount} in a row`); H('boosts', b);
  const mu = $('btn-mute'); if (mu._m !== saveData.muted) { mu._m = saveData.muted; mu.innerHTML = ic(saveData.muted ? 'mute' : 'sound'); }
  const w = $('btn-wheel'), rdy = bonusCooldown <= 0; w.classList.toggle('wait', !rdy); T('wheel-lbl', rdy ? 'Spin' : fmtTime(bonusCooldown));
  const n = ALL_UPGRADES.filter(u => (st.upgrades[u.key] || 0) < u.max && upgCost(u, st.upgrades[u.key] || 0) <= st.cash).length + STAFF_ROLES.filter(s => (st.staff[s.role] || 0) < s.max && (!s.reqLvl || st.lvl >= s.reqLvl) && staffCost(s, st.staff[s.role] || 0) <= st.cash).length; const dot = $('upg-dot'); dot.hidden = !n; T('upg-dot', n);
  const c = $('cater'), o = cateringOrder; c.hidden = !o; if (o) { const k = o.item + o.have + o.need; if (c._k !== k) { c._k = k; c.innerHTML = `<img src="${itemPic(saveData.currentShop, o.item).url()}" alt=""><span>Catering ${o.have}/${o.need}<small>Tap to load what you carry</small></span><i></i>`; } c.lastChild.style.width = o.timer / 60 * 100 + '%'; c.classList.toggle('ready', world.player.stack.filter(x => x !== 'trash').length > 0); }
}

// ==================== LABELS FLOATING IN THE WORLD ====================
function outlined(g, txt, x, y, size, fill, w = 0.24, stroke = '#2e1b12') { g.font = `600 ${size}px Fredoka, sans-serif`; g.lineWidth = size * w; g.strokeStyle = stroke; g.strokeText(txt, x, y); g.fillStyle = fill; g.fillText(txt, x, y); }
// The same text as a ready-made picture, for labels that are on screen every frame. Drawing letter outlines is slow.
const _stamps = new Map();
function stamp(g, txt, x, y, size, fill, grow = 1) {
  const step = Math.ceil(size * UI.ldpr / 2) * 2, key = txt + '|' + fill + '|' + step; let c = _stamps.get(key);
  if (!c) { if (_stamps.size > 240) _stamps.clear(); g.font = `600 ${step}px Fredoka, sans-serif`; c = document.createElement('canvas'); c.width = Math.ceil(g.measureText(txt).width + step * 0.6); c.height = Math.ceil(step * 1.7); const q = c.getContext('2d'); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; outlined(q, txt, c.width / 2, c.height / 2, step, fill); _stamps.set(key, c); }
  const k = size / step * grow; g.drawImage(c, x - c.width * k / 2, y - c.height * k / 2, c.width * k, c.height * k);
}
function bubble(g, x, y, w, h, fill, edge) { g.fillStyle = 'rgba(46,27,18,.22)'; roundRect(g, x - w / 2, y - h + 3, w, h, h * 0.36); g.fill(); g.fillStyle = edge; roundRect(g, x - w / 2 - 3, y - h - 3, w + 6, h + 6, h * 0.4); g.fill(); g.beginPath(); g.moveTo(x - 9, y + 2); g.lineTo(x + 9, y + 2); g.lineTo(x, y + 12); g.closePath(); g.fill(); g.fillStyle = fill; roundRect(g, x - w / 2, y - h, w, h, h * 0.34); g.fill(); g.beginPath(); g.moveTo(x - 5, y - 1); g.lineTo(x + 5, y - 1); g.lineTo(x, y + 6); g.closePath(); g.fill(); }
const moodCol = p => p > 0.6 ? '#3fae5a' : p > 0.3 ? '#f0a51e' : '#d8392f';
function orderBubble(g, x, y, s, item, qty, mood, vip) {
  g.save(); g.translate(x, y); g.scale(s, s); const w = qty > 1 ? 70 : 48, h = 46; bubble(g, 0, 0, w, h, vip ? '#fff3cf' : '#fffaf2', mood === null ? '#c98a12' : moodCol(mood));
  g.drawImage(itemPic(saveData.currentShop, item), -w / 2 + 3, -h + 2, 42, 42); if (qty > 1) { g.fillStyle = '#2e1b12'; g.font = '600 23px Fredoka, sans-serif'; g.textAlign = 'left'; g.fillText('×' + qty, -w / 2 + 43, -h / 2 + 2); g.textAlign = 'center'; }
  if (mood !== null) { g.fillStyle = '#ead9bf'; roundRect(g, -w / 2 + 6, -7, w - 12, 5, 2.5); g.fill(); g.fillStyle = moodCol(mood); roundRect(g, -w / 2 + 6, -7, Math.max(5, (w - 12) * mood), 5, 2.5); g.fill(); } if (vip) drawIcon(g, 'crown', 0, -h - 11, 25, '#e09a12'); g.restore();
}
function nameTag(g, x, y, s, r) { g.font = `600 ${16 * s}px Fredoka, sans-serif`; const w = g.measureText(r.name).width + 36 * s; g.fillStyle = '#c2375f'; roundRect(g, x - w / 2, y - 13 * s, w, 26 * s, 13 * s); g.fill(); drawIcon(g, 'heart', x - w / 2 + 15 * s, y + 0.5, 14 * s, '#ffd3de'); g.fillStyle = '#fff'; g.fillText(r.name, x + 9 * s, y + 1); }
function speech(g, x, y, s, name, text, a) {
  const f = Math.max(14.5, 17 * s), max = Math.min(250, innerWidth * 0.6), lines = []; g.font = `500 ${f}px Fredoka, sans-serif`; let cur = ''; for (const w of text.split(' ')) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > max && cur) { lines.push(cur); cur = w; } else cur = t; } lines.push(cur);
  let w = Math.max(...lines.map(l => g.measureText(l).width)); g.font = `600 ${f * 0.92}px Fredoka, sans-serif`; w = Math.max(w, g.measureText(name).width) + 30; const lh = f * 1.22, h = lines.length * lh + f * 1.2 + 18; x = clamp(x, w / 2 + 8, innerWidth - w / 2 - 8);
  g.globalAlpha = a; g.fillStyle = 'rgba(46,27,18,.25)'; roundRect(g, x - w / 2, y - h + 4, w, h, 16); g.fill(); g.fillStyle = '#fffaf2'; roundRect(g, x - w / 2, y - h, w, h, 16); g.fill(); g.beginPath(); g.moveTo(x - 10, y - 1); g.lineTo(x + 10, y - 1); g.lineTo(x, y + 12); g.closePath(); g.fill();
  g.fillStyle = '#c2375f'; g.fillText(name, x, y - h + 10 + f * 0.5); g.fillStyle = '#2e1b12'; g.font = `500 ${f}px Fredoka, sans-serif`; lines.forEach((l, i) => g.fillText(l, x, y - h + 12 + f * 1.2 + lh * (i + 0.5))); g.globalAlpha = 1;
}
function renderOverlayLabels(proj) {
  const g = UI.lg, d = UI.ldpr, W = innerWidth, H = innerHeight, st = curState(), p = world.player, t = performance.now() / 1000; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); if (!started || Photo.on) return; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const see = (q, m = 60) => !q.behind && q.x > -m && q.x < W + m && q.y > -m && q.y < H + m, S = z => clamp(z / 48, 0.62, 1.25);
  for (const r of REGIONS) { if (r.on(st) || !lotTeaserSafe(r)) continue; const q = proj((r.x0 + r.x1) / 2, 0.8, (r.z0 + r.z1) / 2); if (!see(q, 140) || q.y < 84) continue; const s = S(q.zoom), low = r.lvl > st.lvl; g.font = `600 ${21 * s}px Fredoka, sans-serif`; const w = Math.max(g.measureText(r.name).width, 96 * s) + 34 * s; g.fillStyle = 'rgba(46,27,18,.88)'; roundRect(g, q.x - w / 2, q.y - 30 * s, w, 60 * s, 17 * s); g.fill(); g.fillStyle = '#fff3dc'; g.fillText(r.name, q.x, q.y - 11 * s); g.font = `500 ${16 * s}px Fredoka, sans-serif`; g.fillStyle = '#ffc95c'; g.fillText(low ? `Opens at level ${r.lvl}` : 'Ready to build', q.x, q.y + 13 * s); }
  for (const pad of PAD_DEFS) {
    if (!padAvailable(pad, st)) continue; const q = proj(pad.x, 0.03, pad.z); if (!see(q)) continue; const s = S(q.zoom), left = Math.max(0, padPrice(pad) - (st.padProgress[pad.id] || 0)), ok = st.cash >= left, near = Math.hypot(p.x - pad.x, p.z - pad.z), on = p.activePadId === pad.id;
    drawIcon(g, KIND_ICON[pad.kind], q.x, q.y - 15 * s, 27 * s, ok ? '#fff' : 'rgba(255,250,240,.85)'); stamp(g, '$' + fmt(Math.ceil(left)), q.x, q.y + 12 * s, 21 * s, ok ? '#ffe27a' : '#fff');
    if (near < 3.4) { const u = proj(pad.x, 1.55, pad.z), perk = PAD_PERKS[pad.id], a = clamp((3.4 - near) * 1.6, 0, 1); g.globalAlpha = a; g.font = `600 ${18 * s}px Fredoka, sans-serif`; let w = g.measureText(pad.label).width; if (perk) { g.font = `500 ${15 * s}px Fredoka, sans-serif`; w = Math.max(w, g.measureText(perk.txt).width); } w += 26 * s; const h = (perk ? 48 : 31) * s; g.fillStyle = on ? '#2f9a50' : 'rgba(46,27,18,.92)'; roundRect(g, u.x - w / 2, u.y - h / 2, w, h, 12 * s); g.fill(); g.fillStyle = '#fff'; g.font = `600 ${18 * s}px Fredoka, sans-serif`; g.fillText(pad.label, u.x, u.y - (perk ? 10 * s : -1)); if (perk) { g.font = `500 ${15 * s}px Fredoka, sans-serif`; g.fillStyle = on ? '#e2ffe6' : '#ffcf73'; g.fillText(perk.txt, u.x, u.y + 11 * s); } g.globalAlpha = 1; }
  }
  for (const s0 of world.stations) { if (!s0.active) continue; const dist = Math.hypot(p.x - s0.x, p.z - s0.z); if (dist > 5) continue; const q = proj(s0.x, 2.55, s0.z); if (!see(q)) continue; const s = S(q.zoom), full = s0.ready >= s0.maxReady; g.fillStyle = full ? '#2f9a50' : 'rgba(46,27,18,.9)'; roundRect(g, q.x - 34 * s, q.y - 14 * s, 68 * s, 28 * s, 14 * s); g.fill(); g.lineWidth = 4 * s; g.strokeStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.arc(q.x - 20 * s, q.y, 7 * s, 0, TAU); g.stroke(); g.strokeStyle = '#ffc93d'; g.beginPath(); g.arc(q.x - 20 * s, q.y, 7 * s, -Math.PI / 2, -Math.PI / 2 + TAU * (full ? 1 : s0.timer / getBrewDuration(s0.itemType))); g.stroke(); g.fillStyle = '#fff'; g.font = `600 ${17 * s}px Fredoka, sans-serif`; g.fillText(`${s0.ready}/${s0.maxReady}`, q.x + 10 * s, q.y + 1); }
  for (const tb of world.tables) if (tb.active && tb.dirty) { const q = proj(tb.x, 1.6, tb.z); if (!see(q)) continue; const s = S(q.zoom) * (1 + Math.sin(t * 5) * 0.05); g.fillStyle = '#1f938c'; g.beginPath(); g.arc(q.x, q.y, 18 * s, 0, TAU); g.fill(); drawIcon(g, 'sparkle', q.x, q.y, 23 * s, '#fff'); }
  const qs = world.customers.filter(c => { if (c.state !== 'queue') return false; const r = world.registers.find(q => q.id === c.regId), [x, z] = queueSlot(r, c.queueIdx); return Math.hypot(c.x - x, c.z - z) < 2.6; }).sort((a, b) => a.z - b.z || b.queueIdx - a.queueIdx); qs.sort((a, b) => b.queueIdx - a.queueIdx);
  for (const c of qs) { const q = proj(c.x, c.isVip ? 2.2 : 1.95, c.z); if (!see(q, 90)) continue; orderBubble(g, q.x, q.y, S(q.zoom) * (c.queueIdx ? 0.72 : 1) * (c.patience < 0.25 ? 1 + Math.sin(t * 12) * 0.05 : 1), c.item, c.qty - c.servedQty, c.patience, c.isVip); if (c.regular) nameTag(g, q.x, q.y - 66 * S(q.zoom) * (c.queueIdx ? 0.72 : 1), S(q.zoom), REGULARS.find(r => r.id === c.regular)); }
  for (const v of world.vehicles) if (v.state === 'queue') { const q = proj(v.x, 2.0, v.z); if (see(q, 90)) orderBubble(g, q.x, q.y, S(q.zoom) * (Math.abs(v.z - DT_WIN_CENTER_Z) < 0.7 ? 1 : 0.72), v.item, v.qty - v.servedQty, null, false); }
  if (royalCritic) { const q = proj(royalCritic.x, 2.4, royalCritic.z); if (see(q, 90)) orderBubble(g, q.x, q.y, S(q.zoom) * 1.12, royalCritic.item, 1, royalCritic.timer / royalCritic.maxTimer, true); }
  if (p.stack.length >= getPlayerMaxStack()) { const q = proj(p.x, 0.75, p.z); stamp(g, 'Full', q.x, q.y + 46 * S(q.zoom), 17 * S(q.zoom), '#ffd76a'); }
  for (const c of world.customers) if (c.sayT > 0) { const q = proj(c.x, 2.05, c.z); if (see(q, 120)) speech(g, q.x, q.y, S(q.zoom), REGULARS.find(r => r.id === c.regular).name, c.say, Math.min(1, c.sayT * 2.5, (7 - c.sayT) * 5)); }
  for (const f of world.floats) { const q = proj(f.x, f.y, f.z); if (!see(q)) continue; const big = f.cls === 'banner', a = Math.min(1, f.life * 2.2), k = Math.min(1, (1 - f.life) * 9 + 0.3); g.globalAlpha = a; stamp(g, f.text, q.x, q.y, (big ? 34 : 22) * S(q.zoom), { cash: '#8df0a5', xp: '#fff1c2', banner: '#ffd23f', bad: '#ff9a86' }[f.cls] || '#fff', k); g.globalAlpha = 1; }
  // arrow at the screen edge when the goal is out of view
  const tg = renderer3D ? renderer3D.guide : null; if (tg) { const q = proj(tg.x, 0.5, tg.z); if (!see(q, -40)) { const cx = W / 2, cy = H / 2, a = Math.atan2(q.y - cy, q.x - cx) + (q.behind ? Math.PI : 0), r = Math.min(Math.abs((W / 2 - 60) / Math.cos(a)), Math.abs((H / 2 - 130) / Math.sin(a))), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; g.save(); g.translate(x, y); g.rotate(a); g.scale(1 + Math.sin(t * 6) * 0.07, 1); g.fillStyle = '#2e1b12'; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fill(); g.fillStyle = '#ffc13b'; g.beginPath(); g.moveTo(19, 0); g.lineTo(-9, -10); g.lineTo(-3, 0); g.lineTo(-9, 10); g.closePath(); g.fill(); g.restore(); } }
}
