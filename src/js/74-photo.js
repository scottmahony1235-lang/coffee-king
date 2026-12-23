// ==================== PHOTO MODE, SHARING, INSTALLING ====================
const HOME_URL = 'https://scottmahony1235-lang.github.io/coffee-king/';
const Photo = {
  on: false, k: 0, yaw: 0.35, pitch: 0.42, v: 7.5, drag: null,
  open() {
    if (!started) return; if (!renderer3D) { UI.toast('Photo mode needs the 3D view', 'camera'); return; } UI.close(true); Object.assign(this, { on: true, yaw: 0.35, pitch: 0.42, v: 7.5, drag: null }); Input.keys = {}; Input.end(); AudioFX.open(); $('game-wrap').classList.add('photo'); $('photo-bar').hidden = false;
  },
  close() { if (!this.on) return; this.on = false; this.drag = null; $('game-wrap').classList.remove('photo'); $('photo-bar').hidden = true; AudioFX.close(); },
  turn(dx, dy) { this.yaw = clamp(this.yaw - dx * 0.006, -1.15, 1.15); this.pitch = clamp(this.pitch + dy * 0.005, 0.16, 1.3); },
  zoom(f) { this.v = clamp(this.v * f, 3.2, 26); },
  async snap() {
    if (this.busy) return; this.busy = true; const shot = renderer3D.shoot(), c = document.createElement('canvas'), g = c.getContext('2d'), W = c.width = shot.width, H = c.height = shot.height, u = Math.min(W, H) / 100;
    g.drawImage(shot, 0, 0); g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; const x = u * 5, y = H - u * 5.5;
    outlined(g, 'Coffee King', x, y - u * 3.4, u * 7, '#ffc93d', 0.2); outlined(g, `${curShop().name}, level ${curState().lvl}`, x, y + u * 0.8, u * 3.3, '#fff8ec', 0.22);
    const fl = $('photo-flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); AudioFX.shutter(); bumpStat('photos', 1);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.93)), file = new File([blob], 'coffee-king.jpg', { type: 'image/jpeg' });
    try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: 'Coffee King' }); else this.save(blob); }
    catch (e) { if (e.name !== 'AbortError') this.save(blob); }
    this.busy = false;
  },
  save(blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'coffee-king.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); UI.toast('Photo saved to your downloads', 'camera'); }
};
function shareGame() {
  const n = SHOP_ORDER.filter(id => saveData.unlockedShops[id]).length, text = curState().stats.serve ? `I'm running ${n > 1 ? `${n} shops` : `a level ${curState().lvl} café`} in Coffee King. Come and beat me:` : 'Build your own café empire in Coffee King:';
  const copy = () => navigator.clipboard && navigator.clipboard.writeText(HOME_URL).then(() => UI.toast('Link copied. Paste it anywhere', 'share'), () => UI.toast(HOME_URL, 'share'));
  if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share({ title: 'Coffee King', text, url: HOME_URL }).catch(e => { if (e.name !== 'AbortError') copy(); }); else copy();
}
// Only on the website: lets people add the game to their home screen and play without a connection.
const Install = {
  prompt: null,
  init() {
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') return;
    for (const [rel, href] of [['manifest', 'manifest.webmanifest'], ['apple-touch-icon', 'icons/icon-192.png']]) { const l = document.createElement('link'); l.rel = rel; l.href = href; document.head.appendChild(l); }
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); this.prompt = e; if (UI.open === 'settings') UI.render(); });
    addEventListener('appinstalled', () => { this.prompt = null; UI.toast('Coffee King is on your home screen', 'check'); });
  }
};
