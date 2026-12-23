// Keyboard, touch joystick and gamepad, merged into one movement vector.
const Input = {
  keys: {}, joy: null, pad: { x: 0, y: 0 }, prev: [], fingers: new Map(), pinch: 0,
  init() {
    const el = $('joystick'), knob = $('joystick-knob'), wrap = $('game-wrap');
    addEventListener('keydown', e => {
      if (e.target.closest && e.target.closest('textarea, input')) return;
      if (e.key.startsWith('Arrow') || (e.key === ' ' && started)) e.preventDefault();
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase(); this.keys[k] = true;
      if (started) AudioFX.unlock();
      UI.hotkey(k);
    });
    addEventListener('keyup', e => { this.keys[e.key.toLowerCase()] = false; });
    addEventListener('blur', () => { this.keys = {}; this.fingers.clear(); this.pinch = 0; this.end(); });
    const spread = () => { const [a, b] = [...this.fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    wrap.addEventListener('pointerdown', e => {
      if (!started || UI.open || e.button > 0 || e.target.closest('button, .modal-backdrop, #title')) return;
      this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (this.fingers.size === 2) { this.end(); this.pinch = spread(); }
    }, true);
    addEventListener('pointermove', e => {
      const f = this.fingers.get(e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY;
      if (this.fingers.size === 2 && this.pinch) { const d = spread(), k = d / this.pinch; this.pinch = d; if (Photo.on) Photo.zoom(1 / k); else if (renderer3D) renderer3D.zoomBy(1 - k); }
      else if (Photo.on && this.fingers.size === 1) Photo.turn(dx, dy);
    });
    const lift = e => { this.fingers.delete(e.pointerId); if (this.fingers.size < 2) this.pinch = 0; }; addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
    wrap.addEventListener('pointerdown', e => {
      if (!started || paused || this.joy || this.fingers.size > 1 || e.button > 0 || e.target.closest('button, .hud-hit, .modal-backdrop, #title')) return;
      AudioFX.unlock();
      this.joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 };
      el.style.left = e.clientX - 60 + 'px'; el.style.top = e.clientY - 60 + 'px'; el.classList.add('active'); knob.style.transform = 'translate(-50%, -50%)';
    });
    addEventListener('pointermove', e => {
      const j = this.joy; if (!j || e.pointerId !== j.id) return;
      const dx = e.clientX - j.ox, dy = e.clientY - j.oy, d = Math.hypot(dx, dy), R = 44, c = Math.min(d, R);
      j.x = d > 3 ? dx / d * c / R : 0; j.y = d > 3 ? dy / d * c / R : 0;
      knob.style.transform = `translate(calc(-50% + ${j.x * R}px), calc(-50% + ${j.y * R}px))`;
    });
    const up = e => { if (this.joy && e.pointerId === this.joy.id) this.end(); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    wrap.addEventListener('wheel', e => { if (Photo.on) Photo.zoom(1 + e.deltaY * 0.0009); else if (started && !paused && renderer3D) renderer3D.zoomBy(e.deltaY * 0.0007); }, { passive: true });
  },
  end() { this.joy = null; $('joystick').classList.remove('active'); },
  poll() {
    const gp = navigator.getGamepads && Array.from(navigator.getGamepads()).find(Boolean);
    if (!gp) { this.pad.x = this.pad.y = 0; return; }
    const dz = v => Math.abs(v) < 0.2 ? 0 : v, b = i => !!(gp.buttons[i] && gp.buttons[i].pressed);
    this.pad.x = dz(gp.axes[0] || 0) + (b(15) ? 1 : 0) - (b(14) ? 1 : 0);
    this.pad.y = dz(gp.axes[1] || 0) + (b(13) ? 1 : 0) - (b(12) ? 1 : 0);
    if (renderer3D && Math.abs(gp.axes[3] || 0) > 0.3) renderer3D.zoomBy(gp.axes[3] * 0.012);
    // A = play/confirm, B = back, X = upgrades, Y = shops, Start = settings
    [[0, 'enter'], [1, 'escape'], [2, 'u'], [3, 'm'], [9, 'p']].forEach(([i, k]) => { const now = b(i); if (now && !this.prev[i]) UI.hotkey(k); this.prev[i] = now; });
  },
  vector() {
    const k = this.keys, j = this.joy;
    let x = this.pad.x + (j ? j.x : 0), y = this.pad.y + (j ? j.y : 0);
    if (k.w || k.arrowup) y -= 1; if (k.s || k.arrowdown) y += 1; if (k.a || k.arrowleft) x -= 1; if (k.d || k.arrowright) x += 1;
    return { x, y };
  }
};
