  // ==================== 2.5D ISOMETRIC FALLBACK ====================
  const fbCanvas = document.getElementById('fb-canvas'), fbCtx = fbCanvas.getContext('2d');
  let _vpW = Math.max(320, window.innerWidth || 1280), _vpH = Math.max(240, window.innerHeight || 720), _vpZoom = Math.min(_vpW, _vpH) / 15.2;
  let _cachedBgGrad = null, _cachedBgKey = '';
  function resizeFB() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    _vpW = Math.max(320, window.innerWidth || 1280); _vpH = Math.max(240, window.innerHeight || 720);
    _vpZoom = Math.min(_vpW, _vpH) / 15.2;
    _cachedBgKey = '';
    fbCanvas.width = Math.floor(_vpW * dpr); fbCanvas.height = Math.floor(_vpH * dpr);
    fbCanvas.style.width = _vpW + 'px'; fbCanvas.style.height = _vpH + 'px';
    fbCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fbCtx.imageSmoothingEnabled = true; fbCtx.imageSmoothingQuality = 'high'; fbCtx.lineJoin = 'round'; fbCtx.lineCap = 'round';
  }
  function isoProject(x, y, z) {
    const rx = x - camTargetX, rz = z - camTargetZ;
    return { x: _vpW * 0.5 + (rx - rz * 0.32) * _vpZoom, y: _vpH * 0.56 + (rz * 0.66 + rx * 0.12) * _vpZoom - y * _vpZoom * 0.94, zoom: _vpZoom };
  }
  function drawBox25D(ctx, x, y, z, bw, bh, bd, topC, frontC, rightC) {
    const p1 = isoProject(x - bw/2, y, z - bd/2), p2 = isoProject(x + bw/2, y, z - bd/2);
    const p3 = isoProject(x + bw/2, y, z + bd/2), p4 = isoProject(x - bw/2, y, z + bd/2);
    const t1 = isoProject(x - bw/2, y + bh, z - bd/2), t2 = isoProject(x + bw/2, y + bh, z - bd/2);
    const t3 = isoProject(x + bw/2, y + bh, z + bd/2), t4 = isoProject(x - bw/2, y + bh, z + bd/2);
    ctx.fillStyle = frontC; ctx.beginPath(); ctx.moveTo(p4.x, p4.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(t3.x, t3.y); ctx.lineTo(t4.x, t4.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rightC; ctx.beginPath(); ctx.moveTo(p3.x, p3.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(t2.x, t2.y); ctx.lineTo(t3.x, t3.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = topC; ctx.beginPath(); ctx.moveTo(t1.x, t1.y); ctx.lineTo(t2.x, t2.y); ctx.lineTo(t3.x, t3.y); ctx.lineTo(t4.x, t4.y); ctx.closePath(); ctx.fill();
  }
  function renderFallback25D(t) {
    const w = window.innerWidth, h = window.innerHeight, theme = curShop(), st = curState(), up = st.unlockedPads;
    const kVel2 = 1 - Math.exp(-5.0 * lastDt), kCam2 = 1 - Math.exp(-5.6 * lastDt);
    camSmoothVx += ((world.player.vx || 0) - camSmoothVx) * kVel2;
    camSmoothVz += ((world.player.vz || 0) - camSmoothVz) * kVel2;
    if (Math.abs(camSmoothVx) < 0.0005) camSmoothVx = 0;
    if (Math.abs(camSmoothVz) < 0.0005) camSmoothVz = 0;
    const tx2 = world.player.x + camSmoothVx * 0.28, tz2 = world.player.z + camSmoothVz * 0.22;
    camTargetX += (tx2 - camTargetX) * kCam2;
    camTargetZ += (tz2 - camTargetZ) * kCam2;
    if (Math.abs(tx2 - camTargetX) < 0.0001) camTargetX = tx2;
    if (Math.abs(tz2 - camTargetZ) < 0.0001) camTargetZ = tz2;
    fbCtx.clearRect(0, 0, w, h);
    const bgKey = theme.skyColor + ':' + _vpH;
    if (_cachedBgKey !== bgKey) {
      _cachedBgKey = bgKey;
      _cachedBgGrad = fbCtx.createLinearGradient(0, 0, 0, _vpH);
      _cachedBgGrad.addColorStop(0, theme.skyColor); _cachedBgGrad.addColorStop(1, '#8fb872');
    }
    fbCtx.fillStyle = _cachedBgGrad; fbCtx.fillRect(0, 0, _vpW, _vpH);

    drawBox25D(fbCtx, 12.45, -0.18, 0.5, 1.45, 0.2, 48, '#e0d9cc', '#c7bfb0', '#b5ada0');
    drawBox25D(fbCtx, DT_LANE_X, -0.22, 0.5, 4.4, 0.2, 56, theme.roadColor, '#2e3036', '#222429');
    for (let z = -22; z <= 22; z += 3.2) drawBox25D(fbCtx, DT_LANE_X, -0.01, z, 0.2, 0.02, 1.4, '#ffe066', '#ffe066', '#ffe066');

    drawBox25D(fbCtx, 0, -0.24, 0, 23.0, 0.24, 18.0, theme.floorA, '#a87d4f', '#8a643b');
    // Subtle wood-plank seam lines on main indoor floor
    fbCtx.save(); fbCtx.strokeStyle = 'rgba(72,44,22,0.12)'; fbCtx.lineWidth = 1;
    for (let px = -10; px <= 10; px += 2.5) {
      const a = isoProject(px, 0.005, -8.8), b = isoProject(px, 0.005, 8.8);
      fbCtx.beginPath(); fbCtx.moveTo(a.x, a.y); fbCtx.lineTo(b.x, b.y); fbCtx.stroke();
    }
    // Sunlit window floor glow strip
    fbCtx.fillStyle = 'rgba(255,246,214,0.18)';
    for (const sx of [-6.0, 0.0, 6.0]) {
      const c1 = isoProject(sx - 1.7, 0.008, 6.8), c2 = isoProject(sx + 1.7, 0.008, 6.8);
      const c3 = isoProject(sx + 1.7, 0.008, 8.4), c4 = isoProject(sx - 1.7, 0.008, 8.4);
      fbCtx.beginPath(); fbCtx.moveTo(c1.x, c1.y); fbCtx.lineTo(c2.x, c2.y); fbCtx.lineTo(c3.x, c3.y); fbCtx.lineTo(c4.x, c4.y); fbCtx.closePath(); fbCtx.fill();
    }
    fbCtx.restore();
    if (up.bakeryWing) drawBox25D(fbCtx, -17.25, -0.24, 0, 11.5, 0.24, 18.0, theme.floorB, '#9a7046', '#7d5935');
    if (up.patioWing) {
      drawBox25D(fbCtx, 0, -0.22, 14.2, 23.0, 0.22, 10.4, theme.patioA, '#99825d', '#826e4e');
      fbCtx.save(); fbCtx.fillStyle = theme.patioB; fbCtx.globalAlpha = 0.45;
      for (let gx = -10; gx < 10; gx += 2.0) {
        for (let gz = 9.5; gz < 18.5; gz += 2.0) {
          if (((Math.round(gx) + Math.round(gz)) % 4) !== 0) continue;
          const p1 = isoProject(gx, 0.006, gz), p2 = isoProject(gx + 1.85, 0.006, gz);
          const p3 = isoProject(gx + 1.85, 0.006, gz + 1.85), p4 = isoProject(gx, 0.006, gz + 1.85);
          fbCtx.beginPath(); fbCtx.moveTo(p1.x, p1.y); fbCtx.lineTo(p2.x, p2.y); fbCtx.lineTo(p3.x, p3.y); fbCtx.lineTo(p4.x, p4.y); fbCtx.closePath(); fbCtx.fill();
        }
      }
      fbCtx.restore();
    }
    if (up.vipWing) drawBox25D(fbCtx, 0, -0.24, -13.4, 18.6, 0.24, 8.8, theme.vipA, '#4a1824', '#38101a');
    if (up.gardenWing) drawBox25D(fbCtx, -17.05, -0.22, 13.8, 11.1, 0.22, 9.6, '#b6dfc4', '#8ab898', '#74a182');
    if (up.deliveryWing) drawBox25D(fbCtx, -17.05, -0.24, -13.4, 11.1, 0.24, 8.8, '#d9cfc1', '#b5a898', '#9c8f7f');
    if (up.fountain) {
      const fp = isoProject(0.0, 0.25, 16.6);
      fbCtx.save(); fbCtx.fillStyle = '#d9d2c5'; fbCtx.beginPath(); fbCtx.ellipse(fp.x, fp.y, fp.zoom * 1.15, fp.zoom * 0.78, 0, 0, Math.PI * 2); fbCtx.fill();
      fbCtx.fillStyle = '#56ccf2'; fbCtx.beginPath(); fbCtx.ellipse(fp.x, fp.y - 3, fp.zoom * 0.9, fp.zoom * 0.58, 0, 0, Math.PI * 2); fbCtx.fill();
      const rip = ((t * 0.85) % 1);
      fbCtx.strokeStyle = `rgba(255,255,255,${(1 - rip) * 0.75})`; fbCtx.lineWidth = 2;
      fbCtx.beginPath(); fbCtx.ellipse(fp.x, fp.y - 3, fp.zoom * (0.2 + rip * 0.65), fp.zoom * (0.12 + rip * 0.42), 0, 0, Math.PI * 2); fbCtx.stroke();
      fbCtx.restore();
    }

    if (!up.bakeryWing) drawBox25D(fbCtx, -11.4, 0, 0, 0.24, 0.88, 17.0, '#f2b73a', '#9e6f3d', '#734f2a');
    if (!up.patioWing) drawBox25D(fbCtx, 0, 0, 8.9, 22.0, 0.88, 0.24, '#f2b73a', '#9e6f3d', '#734f2a');
    if (!up.vipWing) drawBox25D(fbCtx, 0, 0, -8.9, 22.0, 0.88, 0.24, '#f2b73a', '#9e6f3d', '#734f2a');

    if (up.driveThruLane) {
      drawBox25D(fbCtx, DT_WALL_X, 0, -7.05, 0.48, 3.05, 3.9, theme.wallTrim, theme.wallColor, '#d4c3a7');
      drawBox25D(fbCtx, DT_WALL_X, 0, DT_WIN_CENTER_Z, 0.48, 0.98, 4.2, theme.counterTop, theme.wallColor, '#c9b799');
      drawBox25D(fbCtx, DT_WALL_X, 2.3, DT_WIN_CENTER_Z, 0.48, 0.78, 4.2, theme.wallTrim, theme.wallColor, '#c9b799');
      drawBox25D(fbCtx, DT_WALL_X, 0, 4.05, 0.48, 3.05, 9.9, theme.wallTrim, theme.wallColor, '#d4c3a7');
      drawBox25D(fbCtx, DT_WALL_X + 0.85, 2.25, DT_WIN_CENTER_Z, 1.7, 0.2, 4.6, theme.umbrellaA, theme.umbrellaB, theme.umbrellaA);
      // Exterior Drive-Thru illuminated menu board & lane chevrons (sleek dark slate frame + cream menu + item rows)
      drawBox25D(fbCtx, DT_WALL_X + 1.65, 0.0, DT_WIN_CENTER_Z - 4.35, 0.14, 1.55, 0.14, '#3a4048', '#24282e', '#1b1e22');
      drawBox25D(fbCtx, DT_WALL_X + 1.65, 1.35, DT_WIN_CENTER_Z - 4.35, 0.2, 1.38, 1.68, '#363b42', '#22262b', '#1b1e22');
      drawBox25D(fbCtx, DT_WALL_X + 1.74, 1.46, DT_WIN_CENTER_Z - 4.35, 0.06, 1.12, 1.44, '#fff9e6', '#fff2cc', '#f2e0aa');
      drawBox25D(fbCtx, DT_WALL_X + 1.77, 2.34, DT_WIN_CENTER_Z - 4.35, 0.05, 0.2, 1.38, theme.apronColor, theme.apronColor, theme.apronColor);
      drawBox25D(fbCtx, DT_LANE_X, 0.012, -6.5, 1.1, 0.02, 0.24, '#ffd040', '#ffd040', '#e6b800');
      drawBox25D(fbCtx, DT_LANE_X, 0.012, -4.7, 1.1, 0.02, 0.24, '#ffd040', '#ffd040', '#e6b800');
      drawBox25D(fbCtx, world.dtCounter.x, 0, DT_WIN_CENTER_Z, world.dtCounter.w, 0.96, world.dtCounter.d, theme.counterTop, theme.counterColor, '#5a3319');
      drawBox25D(fbCtx, world.dtCounter.x, 0.96, DT_WIN_CENTER_Z, world.dtCounter.w + 0.12, 0.1, world.dtCounter.d + 0.12, theme.counterTop, '#e8dcc8', '#c9baa2');
      if (world.dtCounter.stock.length > 0) drawStack25D(world.dtCounter.x, 1.14, DT_WIN_CENTER_Z, world.dtCounter.stock, t * 0.3);
      drawBox25D(fbCtx, DT_CASH_MAT.x, 0.01, DT_CASH_MAT.z, 1.15, 0.04, 1.15, '#2c7a4b', '#f2b73a', '#b8861e');
    } else {
      drawBox25D(fbCtx, DT_WALL_X, 0, 0, 0.48, 3.05, 18.0, theme.wallTrim, theme.wallColor, '#d4c3a7');
    }

    // === ALL 34 MISSING v8/v9 EXPANSION WINGS & DECOR PADS (2.5D) ===
    if (up.patioWing && theme.holidayLights && theme.holidayLights.length) {
      drawBox25D(fbCtx, 0, 3.18, 9.6, 16.6, 0.05, 0.05, '#2b211a', '#2b211a', '#1b1410');
      const hl = theme.holidayLights;
      [-8.0, -4.0, 0, 4.0, 8.0].forEach((lx, bi) => {
        const lc = hl[bi % hl.length];
        drawBox25D(fbCtx, lx, 2.98, 9.6, 0.22, 0.22, 0.22, lc, lc, lc);
      });
    }
    if (up.grandRoasteryWing) drawBox25D(fbCtx, -29.0, -0.24, -2.5, 12.2, 0.24, 17.5, theme.floorB, '#9a7046', '#7d5935');
    if (up.dessertGalleryWing) drawBox25D(fbCtx, -29.0, -0.24, -14.2, 12.2, 0.24, 10.6, '#f7ebe0', '#d8c3af', '#c4ae98');
    if (up.sunroomWing) drawBox25D(fbCtx, 0.0, -0.22, 23.6, 23.0, 0.22, 10.2, '#b4dec2', '#8ab898', '#74a182');
    if (up.merchWing) drawBox25D(fbCtx, 16.6, -0.24, 13.8, 10.8, 0.24, 16.0, '#efe4d4', '#cbbba3', '#b8a890');
    const _vis25D = (x, z) => { const _pp = isoProject(x, 0, z); return !(_pp.x < -140 || _pp.x > _vpW + 140 || _pp.y < -140 || _pp.y > _vpH + 140); };
    const _drawPlanter25D = (on, x, z, tall) => {
      if (!on || !_vis25D(x, z)) return;
      const bp = isoProject(x, 0.3, z);
      drawBox25D(fbCtx, x, 0, z, 0.78, 0.58, 0.78, '#c98055', '#a8633b', '#874c2b');
      drawBox25D(fbCtx, x, 0.55, z, 0.88, 0.14, 0.88, '#d49065', '#b87246', '#915430');
      const r = bp.zoom * (tall ? 0.55 : 0.44), ly = bp.y - bp.zoom * (tall ? 1.15 : 0.75);
      fbCtx.save();
      if (tall) { fbCtx.fillStyle = '#734a2b'; fbCtx.fillRect(bp.x - 4, ly, 8, bp.zoom * 0.75); }
      fbCtx.fillStyle = '#2d7a42'; fbCtx.beginPath(); fbCtx.arc(bp.x - r * 0.4, ly + r * 0.18, r * 0.62, 0, Math.PI * 2); fbCtx.fill();
      fbCtx.fillStyle = '#3b9952'; fbCtx.beginPath(); fbCtx.arc(bp.x + r * 0.38, ly + r * 0.12, r * 0.58, 0, Math.PI * 2); fbCtx.fill();
      fbCtx.fillStyle = '#56bf6c'; fbCtx.beginPath(); fbCtx.arc(bp.x, ly - r * 0.25, r * 0.68, 0, Math.PI * 2); fbCtx.fill();
      fbCtx.restore();
    };
    const _drawCounter25D = (on, x, z, w, d, bodyC) => {
      if (!on || !_vis25D(x, z)) return;
      drawBox25D(fbCtx, x, 0, z, w, 0.88, d, theme.counterTop, bodyC, '#5a3319');
      drawBox25D(fbCtx, x, 0.88, z, w + 0.12, 0.1, d + 0.12, theme.counterTop, '#efe4d0', '#d1c2a8');
    };
    if (up.bagRack && _vis25D(5.8, -6.4)) {
      drawBox25D(fbCtx, 5.8, 0, -6.4, 1.45, 0.1, 0.72, '#4a3525', '#3b2a1e', '#2b1e15');
      drawBox25D(fbCtx, 5.15, 0.1, -6.4, 0.1, 1.35, 0.1, '#ffd040', '#d4a43a', '#a87d24');
      drawBox25D(fbCtx, 6.45, 0.1, -6.4, 0.1, 1.35, 0.1, '#ffd040', '#d4a43a', '#a87d24');
      drawBox25D(fbCtx, 5.8, 1.4, -6.4, 1.4, 0.1, 0.12, '#ffd040', '#d4a43a', '#a87d24');
      for (const bx of [5.45, 5.8, 6.15]) drawBox25D(fbCtx, bx, 0.72, -6.4, 0.26, 0.42, 0.18, '#e3be8d', '#c79563', '#a37649');
    }
    if (up.tipJar && _vis25D(5.2, 0.7)) {
      drawBox25D(fbCtx, 5.2, 0, 0.7, 0.72, 0.62, 0.72, '#f7efe0', '#e3d5be', '#c7b79e');
      const jp = isoProject(5.2, 0.92, 0.7);
      fbCtx.save(); fbCtx.fillStyle = 'rgba(255,244,184,0.85)'; fbCtx.strokeStyle = '#c99724'; fbCtx.lineWidth = 2;
      fbCtx.beginPath(); fbCtx.arc(jp.x, jp.y, jp.zoom * 0.28, 0, Math.PI * 2); fbCtx.fill(); fbCtx.stroke();
      fbCtx.fillStyle = '#ffd040'; fbCtx.beginPath(); fbCtx.ellipse(jp.x, jp.y + jp.zoom * 0.1, jp.zoom * 0.2, jp.zoom * 0.1, 0, 0, Math.PI * 2); fbCtx.fill(); fbCtx.restore();
    }
    _drawCounter25D(up.pastryCounter, -14.8, -1.0, 2.25, 1.25, '#8f5b34');
    _drawPlanter25D(up.plantDecor, -21.2, 1.8, false);
    if (up.loungeBench && _vis25D(0.0, 12.0)) {
      drawBox25D(fbCtx, 0.0, 0, 12.0, 2.2, 0.36, 0.88, '#8f5b34', '#6b4222', '#4f3018');
      drawBox25D(fbCtx, 0.0, 0.36, 12.0, 2.08, 0.18, 0.78, '#3b9162', '#2b704a', '#1e5235');
      drawBox25D(fbCtx, 0.0, 0.54, 11.65, 2.08, 0.45, 0.18, '#3b9162', '#2b704a', '#1e5235');
    }
    _drawCounter25D(up.dtPrepCounter, 9.2, 1.2, 1.6, 1.25, '#7b4c29');
    if (up.dtBagStation && _vis25D(9.2, -6.4)) {
      _drawCounter25D(true, 9.2, -6.4, 1.6, 1.25, '#7b4c29');
      for (const bx of [8.85, 9.2, 9.55]) drawBox25D(fbCtx, bx, 0.98, -6.4, 0.24, 0.38, 0.2, '#e3be8d', '#c79563', '#a37649');
    }
    if (up.dtFastLane && _vis25D(8.0, -5.0)) {
      drawBox25D(fbCtx, 8.0, 0, -5.0, 0.22, 1.35, 0.22, '#ffd040', '#d4a43a', '#a87d24');
      drawBox25D(fbCtx, 8.0, 1.32, -5.0, 0.76, 0.3, 0.14, '#34a85d', '#247d43', '#1c6335');
    }
    if (up.dtTipBell && _vis25D(7.4, -0.6)) {
      drawBox25D(fbCtx, 7.4, 0, -0.6, 0.54, 0.72, 0.54, '#8f5b34', '#6b4222', '#4f3018');
      const btp = isoProject(7.4, 0.9, -0.6);
      fbCtx.save(); fbCtx.fillStyle = '#ffd040'; fbCtx.strokeStyle = '#9e6b02'; fbCtx.lineWidth = 1.6;
      fbCtx.beginPath(); fbCtx.arc(btp.x, btp.y, btp.zoom * 0.2, Math.PI, 0); fbCtx.closePath(); fbCtx.fill(); fbCtx.stroke(); fbCtx.restore();
    }
    if (up.mobileShelf && _vis25D(-19.2, -15.2)) {
      drawBox25D(fbCtx, -19.2, 0.1, -15.2, 2.15, 0.1, 0.92, '#6b4c32', '#4a3525', '#2e231c');
      drawBox25D(fbCtx, -19.2, 0.8, -15.2, 2.15, 0.1, 0.92, '#6b4c32', '#4a3525', '#2e231c');
      drawBox25D(fbCtx, -19.2, 1.5, -15.2, 2.15, 0.1, 0.92, '#6b4c32', '#4a3525', '#2e231c');
      for (const mx of [-19.7, -19.2, -18.7]) drawBox25D(fbCtx, mx, 0.9, -15.2, 0.3, 0.36, 0.24, '#e3be8d', '#c79563', '#a37649');
    }
    if (up.courierBell && _vis25D(-14.6, -15.2)) {
      drawBox25D(fbCtx, -14.6, 0, -15.2, 0.56, 0.78, 0.56, '#7a4d2c', '#5c3923', '#422818');
      const cbp = isoProject(-14.6, 0.95, -15.2);
      fbCtx.save(); fbCtx.fillStyle = '#ffd040'; fbCtx.strokeStyle = '#9e6b02'; fbCtx.lineWidth = 1.6;
      fbCtx.beginPath(); fbCtx.arc(cbp.x, cbp.y, cbp.zoom * 0.22, Math.PI, 0); fbCtx.closePath(); fbCtx.fill(); fbCtx.stroke(); fbCtx.restore();
    }
    if (up.expressBoard && _vis25D(-16.8, -11.4)) {
      drawBox25D(fbCtx, -17.5, 0, -11.4, 0.12, 1.35, 0.12, '#3a4048', '#22262b', '#171a1e');
      drawBox25D(fbCtx, -16.1, 0, -11.4, 0.12, 1.35, 0.12, '#3a4048', '#22262b', '#171a1e');
      drawBox25D(fbCtx, -16.8, 1.1, -11.4, 1.9, 1.05, 0.16, '#3a4048', '#22262b', '#171a1e');
      drawBox25D(fbCtx, -16.8, 1.2, -11.3, 1.72, 0.85, 0.06, '#fff8e0', '#fff2cc', '#ebd8a2');
    }
    for (const [on, cx, cz, rad] of [[up.chandelier, 0.4, -11.6, 0.8], [up.grandChandelier2, -2.4, -18.8, 0.95]]) {
      if (!on || !_vis25D(cx, cz)) continue;
      const cp = isoProject(cx, 3.35, cz);
      fbCtx.save(); fbCtx.strokeStyle = '#ffd040'; fbCtx.lineWidth = 3.5;
      fbCtx.beginPath(); fbCtx.ellipse(cp.x, cp.y, cp.zoom * rad, cp.zoom * rad * 0.48, 0, 0, Math.PI * 2); fbCtx.stroke();
      fbCtx.fillStyle = '#fff9d6';
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; fbCtx.beginPath(); fbCtx.arc(cp.x + Math.cos(a) * cp.zoom * rad, cp.y + Math.sin(a) * cp.zoom * rad * 0.48, 3.5, 0, Math.PI * 2); fbCtx.fill(); }
      fbCtx.restore();
    }
    if (up.franchiseArch && _vis25D(5.8, -11.6)) {
      drawBox25D(fbCtx, 4.75, 0, -11.6, 0.34, 2.35, 0.34, '#ffe066', '#d4a43a', '#a87d24');
      drawBox25D(fbCtx, 6.85, 0, -11.6, 0.34, 2.35, 0.34, '#ffe066', '#d4a43a', '#a87d24');
      drawBox25D(fbCtx, 5.8, 2.18, -11.6, 2.55, 0.36, 0.36, '#ffe066', '#d4a43a', '#a87d24');
      drawBox25D(fbCtx, 5.8, 2.54, -11.6, 0.72, 0.28, 0.28, '#ffe88a', '#f5b93a', '#c9911a');
    }
    _drawPlanter25D(up.patioPlanterW, -4.2, 12.0, false);
    _drawPlanter25D(up.patioPlanterE, 4.2, 12.0, false);
    _drawCounter25D(up.roasteryBaristaPad1, -31.4, -1.6, 2.15, 1.3, '#5e3820');
    _drawCounter25D(up.roasteryBaristaPad2, -24.8, 1.6, 1.95, 1.95, '#6b3f22');
    _drawCounter25D(up.dessertBakerPad, -31.4, -11.4, 2.15, 1.3, '#c9ced4');
    _drawPlanter25D(up.sunroomPlanter1, -6.0, 25.8, true);
    _drawPlanter25D(up.sunroomPlanter2, 6.0, 25.8, true);
    if (up.sunroomFountain && _vis25D(0.0, 24.4)) {
      const fp = isoProject(0.0, 0.3, 24.4);
      fbCtx.save(); fbCtx.fillStyle = '#ded7c9'; fbCtx.beginPath(); fbCtx.ellipse(fp.x, fp.y, fp.zoom * 1.45, fp.zoom * 0.95, 0, 0, Math.PI * 2); fbCtx.fill();
      fbCtx.fillStyle = '#4cc9f0'; fbCtx.beginPath(); fbCtx.ellipse(fp.x, fp.y - 3, fp.zoom * 1.15, fp.zoom * 0.72, 0, 0, Math.PI * 2); fbCtx.fill();
      fbCtx.fillStyle = '#d4ccbe'; fbCtx.beginPath(); fbCtx.ellipse(fp.x, fp.y - 10, fp.zoom * 0.48, fp.zoom * 0.28, 0, 0, Math.PI * 2); fbCtx.fill(); fbCtx.restore();
    }
    if (up.merchMugsShelf && _vis25D(17.6, 10.2)) {
      drawBox25D(fbCtx, 17.6, 0, 10.2, 1.75, 1.65, 0.72, '#8f5b34', '#6b4226', '#4a2c18');
      for (const mz of [9.95, 10.2, 10.45]) drawBox25D(fbCtx, 17.2, 1.15, mz, 0.22, 0.22, 0.2, '#fff5e0', '#f2b73a', '#d99e26');
    }
    if (up.merchBeansShelf && _vis25D(17.6, 13.8)) {
      drawBox25D(fbCtx, 17.6, 0, 13.8, 1.75, 1.65, 0.72, '#6b4226', '#52311b', '#382010');
      for (const mz of [13.5, 13.8, 14.1]) drawBox25D(fbCtx, 17.2, 1.15, mz, 0.28, 0.36, 0.22, '#a86d3d', '#8a5229', '#6b3d1e');
    }
    if (up.merchApparelRack && _vis25D(17.6, 17.4)) {
      drawBox25D(fbCtx, 17.6, 0, 16.75, 0.1, 1.65, 0.1, '#ffd040', '#d4a43a', '#a87d24');
      drawBox25D(fbCtx, 17.6, 0, 18.05, 0.1, 1.65, 0.1, '#ffd040', '#d4a43a', '#a87d24');
      drawBox25D(fbCtx, 17.6, 1.62, 17.4, 0.1, 0.1, 1.38, '#ffd040', '#d4a43a', '#a87d24');
      for (const az of [17.1, 17.4, 17.7]) drawBox25D(fbCtx, 17.6, 0.92, az, 0.16, 0.65, 0.22, theme.apronColor, theme.apronColor, '#1c4d2e');
    }
    if (up.expressCourierPad1 && _vis25D(-24.8, 11.8)) {
      drawBox25D(fbCtx, -24.8, 0, 11.8, 1.95, 0.14, 1.45, '#4f5861', '#3b4248', '#252a2e');
      drawBox25D(fbCtx, -25.1, 0.14, 11.8, 0.55, 0.44, 0.48, '#e3be8d', '#c79563', '#a37649');
    }
    if (up.expressCourierPad2 && _vis25D(-28.8, 11.8)) {
      drawBox25D(fbCtx, -28.8, 0, 11.8, 1.95, 0.14, 1.45, '#4f5861', '#3b4248', '#252a2e');
      drawBox25D(fbCtx, -29.1, 0.14, 11.8, 0.55, 0.44, 0.48, '#e3be8d', '#c79563', '#a37649');
    }
    if (up.vipPrestigeStatue && _vis25D(5.8, -21.8)) {
      drawBox25D(fbCtx, 5.8, 0, -21.8, 1.3, 0.92, 1.3, '#f7efe0', '#e3d5be', '#c7b79e');
      drawBox25D(fbCtx, 5.8, 0.92, -21.8, 0.72, 0.56, 0.72, '#ffe88a', '#ffd040', '#c99724');
    }
    if (up.empireCrownPad && _vis25D(13.6, 21.8)) {
      drawBox25D(fbCtx, 13.6, 0, 21.8, 2.0, 0.5, 2.0, '#593722', '#3b2214', '#26150c');
      drawBox25D(fbCtx, 13.6, 0.5, 21.8, 1.3, 0.45, 1.3, '#ffe066', '#c99a3a', '#9e7420');
      drawBox25D(fbCtx, 13.6, 0.95, 21.8, 0.88, 0.4, 0.88, '#fff099', '#ffd040', '#c9911a');
    }

    // Unlock Pads
    for (const pad of PAD_DEFS) {
      if (up[pad.id] || pad.reqLvl > st.lvl) continue;
      if (pad.reqPad && !up[pad.reqPad]) continue;
      const pr = isoProject(pad.x, 0.04, pad.z);
      if (pr.x < -140 || pr.x > _vpW + 140 || pr.y < -140 || pr.y > _vpH + 140) continue;
      const pw = pad.w * pr.zoom * 0.85, pd = pad.d * pr.zoom * 0.6;
      fbCtx.save(); fbCtx.fillStyle = '#ffc83b'; fbCtx.strokeStyle = '#996000'; fbCtx.lineWidth = 2.5;
      roundRect(fbCtx, pr.x - pw/2, pr.y - pd/2, pw, pd, 8); fbCtx.fill(); fbCtx.stroke();
      const pct = Math.min(1, (st.padProgress[pad.id] || 0) / padPrice(pad));
      fbCtx.fillStyle = '#34c759'; roundRect(fbCtx, pr.x - pw/2 + 3, pr.y - pd/2 + 3, Math.max(0, (pw - 6) * pct), pd - 6, 6); fbCtx.fill();
      fbCtx.restore();
    }

    const drawList = [];
    for (const r of world.registers) if (r.active) {
      drawBox25D(fbCtx, r.cashMat.x, 0.01, r.cashMat.z, 1.15, 0.04, 1.15, '#2c7a4b', '#f2b73a', '#b8861e');
      drawList.push({ z: r.z, draw: () => {
        drawBox25D(fbCtx, r.x, 0, r.z, r.w, 0.96, r.d, theme.counterTop, theme.counterColor, '#5a3319');
        drawBox25D(fbCtx, r.x, 0.96, r.z, r.w + 0.14, 0.1, r.d + 0.14, theme.counterTop, '#e8dcc8', '#c9baa2');
        drawBox25D(fbCtx, r.x + r.w * 0.28, 1.06, r.z, 0.5, 0.4, 0.12, '#4fd1c5', '#2a9d91', '#1e786e');
        drawBox25D(fbCtx, r.x + r.w * 0.06, 1.06, r.z + 0.3, 0.26, 0.26, 0.26, '#ffe88a', '#f2c14e', '#c99724');
        drawStack25D(r.x - 0.5, 1.14, r.z, r.stock, t * 0.3);
      } });
    }
    drawList.push({ z: world.trash.z, draw: () => drawBox25D(fbCtx, world.trash.x, 0, world.trash.z, 0.9, 0.92, 0.9, '#7a8a94', '#5c6b73', '#435057') });
    for (const s of world.stations) if (s.active) drawList.push({ z: s.z, draw: () => {
      // Honey-oak cabinet with recessed front panel + cream counter top
      drawBox25D(fbCtx, s.x, 0, s.z, s.w, 0.92, s.d, '#fbf4e6', '#b07740', '#8a592d');
      drawBox25D(fbCtx, s.x, 0.16, s.z + s.d * 0.49, s.w * 0.82, 0.54, 0.08, '#966131', '#8a572a', '#70441e');
      // Bright green front output tray pad
      drawBox25D(fbCtx, s.x, 0.96, s.z + s.d * 0.28, s.w * 0.68, 0.07, 0.58, '#34a85d', '#247d43', '#1c6335');
      if (s.itemType === 'primary') {
        // Chunky glossy white/cream body + accent cap
        drawBox25D(fbCtx, s.x, 0.96, s.z - 0.2, s.w * 0.72, 0.82, s.d * 0.56, '#fcfaf4', '#f2ede2', '#ded6c8');
        drawBox25D(fbCtx, s.x, 1.78, s.z - 0.2, s.w * 0.76, 0.18, s.d * 0.6, theme.apronColor, theme.apronColor, '#1c4d2e');
        // Glossy dark brew head + twin portafilters + glowing brew status LED
        drawBox25D(fbCtx, s.x, 1.38, s.z + 0.18, s.w * 0.56, 0.32, 0.22, '#2d3238', '#1d2126', '#15181c');
        drawBox25D(fbCtx, s.x - 0.28, 1.24, s.z + 0.3, 0.16, 0.12, 0.26, '#d9e0e6', '#b8c1ca', '#949fa8');
        drawBox25D(fbCtx, s.x + 0.28, 1.24, s.z + 0.3, 0.16, 0.12, 0.26, '#d9e0e6', '#b8c1ca', '#949fa8');
        const ledP = isoProject(s.x, 1.56, s.z + 0.32);
        fbCtx.fillStyle = s.ready > 0 ? '#34e86c' : '#ffcc33';
        fbCtx.beginPath(); fbCtx.arc(ledP.x, ledP.y, Math.max(3, ledP.zoom * 0.11), 0, Math.PI * 2); fbCtx.fill();
      } else if (s.itemType === 'secondary') {
        drawBox25D(fbCtx, s.x, 0.98, s.z - 0.16, s.w * 0.76, 0.78, s.d * 0.58, '#fff1c9', '#ffe099', '#e6b85c');
        drawBox25D(fbCtx, s.x, 1.76, s.z - 0.16, s.w * 0.8, 0.14, s.d * 0.62, '#d98a2b', '#b8701d', '#8f5412');
      } else {
        drawBox25D(fbCtx, s.x - 0.36, 0.98, s.z - 0.14, 0.36, 0.88, 0.36, '#fcfaf4', '#ebe5d8', '#d4ccb8');
        drawBox25D(fbCtx, s.x + 0.36, 0.98, s.z - 0.14, 0.36, 0.88, 0.36, '#fcfaf4', '#ebe5d8', '#d4ccb8');
        drawBox25D(fbCtx, s.x - 0.36, 1.82, s.z - 0.14, 0.38, 0.16, 0.38, '#56ccf2', '#2b9dc7', '#1e7899');
        drawBox25D(fbCtx, s.x + 0.36, 1.82, s.z - 0.14, 0.38, 0.16, 0.38, '#56ccf2', '#2b9dc7', '#1e7899');
      }
      const arr = []; for (let i = 0; i < s.ready; i++) arr.push(s.itemType);
      drawStack25D(s.x, 1.16, s.z + s.d * 0.28, arr, t * 0.2);
    }});
    [curState().unlockedPads.patioPlanterW ? [-4.2, 12.0] : null, curState().unlockedPads.patioPlanterE ? [4.2, 12.0] : null].filter(Boolean).forEach(([px, pz]) => {
      drawList.push({ z: pz, draw: () => {
        const gp = isoProject(px, 0, pz);
        fbCtx.fillStyle = 'rgba(20,14,10,0.22)';
        fbCtx.beginPath(); fbCtx.ellipse(gp.x, gp.y + 3, gp.zoom * 0.52, gp.zoom * 0.26, 0, 0, Math.PI * 2); fbCtx.fill();
        drawBox25D(fbCtx, px, 0, pz, 0.72, 0.62, 0.72, '#d47d50', '#c26e44', '#9a5230');
        const cp = isoProject(px, 1.38, pz);
        fbCtx.fillStyle = '#557a46'; fbCtx.beginPath(); fbCtx.arc(cp.x, cp.y, cp.zoom * 0.52, 0, Math.PI * 2); fbCtx.fill();
        fbCtx.fillStyle = '#6f965c'; fbCtx.beginPath(); fbCtx.arc(cp.x - cp.zoom * 0.14, cp.y - cp.zoom * 0.12, cp.zoom * 0.34, 0, Math.PI * 2); fbCtx.fill();
      }});
    });
    for (const tb of world.tables) if (tb.active) { const _tp = isoProject(tb.x, 0, tb.z); if (_tp.x < -180 || _tp.x > _vpW + 180 || _tp.y < -180 || _tp.y > _vpH + 180) continue; drawList.push({ z: tb.z, draw: () => {
      const shP = isoProject(tb.x, 0.02, tb.z);
      const topC = tb.vip ? '#e8b931' : tb.patio ? '#fbf5eb' : '#966139';
      const rimC = tb.vip ? '#ffe182' : tb.patio ? '#c59a45' : '#5e3a1f';
      const chairWood = tb.patio ? '#2c3035' : tb.vip ? '#5c2330' : '#5a3a22';
      const chairSeat = tb.patio ? '#ebe3d5' : tb.vip ? '#9b2d44' : '#be9469';
      // Umbrella ground shade or soft table shadow
      fbCtx.fillStyle = tb.patio ? 'rgba(20,14,10,0.18)' : 'rgba(20,14,10,0.22)';
      fbCtx.beginPath(); fbCtx.ellipse(shP.x, shP.y + 4, shP.zoom * (tb.patio ? 1.55 : 0.95), shP.zoom * (tb.patio ? 0.72 : 0.45), 0, 0, Math.PI * 2); fbCtx.fill();
      // 2 real sculpted chairs driven directly by tb.seats
      (tb.seats || [{ side: -1, x: tb.x - 1.12, z: tb.z }, { side: 1, x: tb.x + 1.12, z: tb.z }]).forEach(seat => {
        const side = seat.side, cx = seat.x;
        const cp = isoProject(cx, 0, seat.z);
        fbCtx.fillStyle = chairWood;
        fbCtx.fillRect(cp.x - cp.zoom * 0.22, cp.y - cp.zoom * 0.42, cp.zoom * 0.08, cp.zoom * 0.42);
        fbCtx.fillRect(cp.x + cp.zoom * 0.14, cp.y - cp.zoom * 0.42, cp.zoom * 0.08, cp.zoom * 0.42);
        drawBox25D(fbCtx, cx, 0.40, tb.z, 0.52, 0.11, 0.52, chairSeat, chairWood, chairWood);
        drawBox25D(fbCtx, cx + side * 0.22, 0.50, tb.z, 0.11, 0.48, 0.54, chairSeat, chairWood, chairWood);
      });
      // Weighted base pad + turned pedestal
      fbCtx.fillStyle = chairWood;
      fbCtx.beginPath(); fbCtx.ellipse(shP.x, shP.y + 1, shP.zoom * 0.42, shP.zoom * 0.2, 0, 0, Math.PI * 2); fbCtx.fill();
      fbCtx.fillRect(shP.x - shP.zoom * 0.09, shP.y - shP.zoom * 0.86, shP.zoom * 0.18, shP.zoom * 0.86);
      // Beveled round tabletop with rim trim
      const tp = isoProject(tb.x, 0.86, tb.z);
      fbCtx.fillStyle = rimC;
      fbCtx.beginPath(); fbCtx.ellipse(tp.x, tp.y + tp.zoom * 0.06, tp.zoom * 0.88, tp.zoom * 0.44, 0, 0, Math.PI * 2); fbCtx.fill();
      fbCtx.fillStyle = topC;
      fbCtx.beginPath(); fbCtx.ellipse(tp.x, tp.y, tp.zoom * 0.86, tp.zoom * 0.42, 0, 0, Math.PI * 2); fbCtx.fill();
      // Tiny napkin caddy
      drawBox25D(fbCtx, tb.x - 0.24, 0.88, tb.z - 0.16, 0.18, 0.18, 0.10, '#ffffff', '#e2d9c8', '#c4b8a4');
      if (tb.dirty) drawBox25D(fbCtx, tb.x + 0.18, 0.88, tb.z, 0.32, 0.24, 0.32, '#8c6d56', '#5e4533', '#4a3627');
      // 8-panel alternating fluted scalloped café umbrella
      if (tb.patio) {
        const upBase = isoProject(tb.x, 0.88, tb.z);
        const uTop = isoProject(tb.x, 3.22, tb.z);
        fbCtx.strokeStyle = '#c59a45'; fbCtx.lineWidth = Math.max(2.5, upBase.zoom * 0.09);
        fbCtx.beginPath(); fbCtx.moveTo(upBase.x, upBase.y); fbCtx.lineTo(uTop.x, uTop.y); fbCtx.stroke();
        const r = uTop.zoom * 1.48;
        const panels = 8;
        for (let i = 0; i < panels; i++) {
          const a0 = Math.PI + (i / panels) * Math.PI;
          const a1 = Math.PI + ((i + 1) / panels) * Math.PI;
          fbCtx.fillStyle = i % 2 === 0 ? theme.umbrellaA : theme.umbrellaB;
          fbCtx.beginPath();
          fbCtx.moveTo(uTop.x, uTop.y - r * 0.34);
          fbCtx.arc(uTop.x, uTop.y + r * 0.12, r, a0, a1);
          fbCtx.closePath();
          fbCtx.fill();
          // Scalloped valance flap
          const sx = uTop.x + Math.cos((a0 + a1) * 0.5) * r * 0.94;
          const sy = uTop.y + r * 0.12 + Math.sin((a0 + a1) * 0.5) * r * 0.18;
          fbCtx.beginPath(); fbCtx.arc(sx, sy, r * 0.19, 0, Math.PI); fbCtx.fill();
        }
        fbCtx.fillStyle = '#f2c94c';
        fbCtx.beginPath(); fbCtx.arc(uTop.x, uTop.y - r * 0.37, Math.max(3, uTop.zoom * 0.11), 0, Math.PI * 2); fbCtx.fill();
      }
    }}); }
    for (const v of world.vehicles) drawList.push({ z: v.z, draw: () => {
      // Soft ground shadow
      const shP = isoProject(v.x, 0.02, v.z);
      fbCtx.fillStyle = 'rgba(18,18,22,0.28)';
      fbCtx.beginPath(); fbCtx.ellipse(shP.x, shP.y + 4, shP.zoom * 1.15, shP.zoom * 0.85, 0.18, 0, Math.PI * 2); fbCtx.fill();
      // 4 grounded tires aligned to lane
      [[-0.84, 0.92], [0.84, 0.92], [-0.84, -0.92], [0.84, -0.92]].forEach(([wx, wz]) => {
        const wp = isoProject(v.x + wx, 0.28, v.z + wz);
        fbCtx.fillStyle = '#22252a'; fbCtx.beginPath(); fbCtx.arc(wp.x, wp.y, wp.zoom * 0.26, 0, Math.PI * 2); fbCtx.fill();
        fbCtx.fillStyle = '#d8dde3'; fbCtx.beginPath(); fbCtx.arc(wp.x, wp.y, wp.zoom * 0.11, 0, Math.PI * 2); fbCtx.fill();
      });
      // Lower chassis + cream cabin + tinted glass + bumpers
      drawBox25D(fbCtx, v.x, 0.24, v.z, 1.68, 0.56, 2.95, v.colorHex, v.colorHex, '#33363b');
      drawBox25D(fbCtx, v.x, 0.8, v.z - 0.22, 1.46, 0.52, 1.54, '#fcfaf4', '#ebe5d8', '#3c5970');
      drawBox25D(fbCtx, v.x, 0.82, v.z + 0.54, 1.32, 0.36, 0.08, '#557b96', '#3c5970', '#2b4254');
      // Glowing front headlights (+Z) & red rear taillights (-Z)
      [-0.54, 0.54].forEach(lx => {
        const hp = isoProject(v.x + lx, 0.54, v.z + 1.5);
        fbCtx.fillStyle = '#fff5a8'; fbCtx.beginPath(); fbCtx.arc(hp.x, hp.y, Math.max(2.5, hp.zoom * 0.11), 0, Math.PI * 2); fbCtx.fill();
      });
    }});
    for (const cp of world.cashPiles) drawList.push({ z: cp.z, draw: () => {
      const ch = Math.min(0.88, 0.22 + Math.floor(cp.amount / 30) * 0.08);
      drawBox25D(fbCtx, cp.x, 0.04, cp.z, 0.66, ch, 0.38, '#7cf094', '#2fb34e', '#1f8737');
      drawBox25D(fbCtx, cp.x, 0.04, cp.z, 0.16, ch + 0.02, 0.4, '#fff4cc', '#f2d37a', '#d9b552');
    } });

    const drawChar = (x, z, color, crown, stack, bob, leanX = 0, opts = {}) => {
      const angle = (typeof opts.angle === 'number') ? opts.angle : 0;
      const fdx = Math.sin(angle), fdz = Math.cos(angle);
      const showFront = fdz > -0.22;
      const kind = opts.kind || 'customer', role = opts.role || null;
      const isSeated = !!opts.seated;
      const p = isoProject(x, isSeated ? (opts.seatY || 0.50) : 0, z), r = p.zoom * (isSeated ? 0.40 : 0.42);
      const bodyC = kind === 'player' ? '#fcfaf5' : color;
      const apronC = color;
      if (!isSeated) {
        // Soft crisp circular contact shadow
        fbCtx.fillStyle = 'rgba(24,16,10,0.22)';
        fbCtx.beginPath(); fbCtx.ellipse(p.x, p.y + 3, r * 1.02, r * 0.46, 0, 0, Math.PI * 2); fbCtx.fill();
        // Rounded pill feet (waddle bob)
        fbCtx.fillStyle = '#2b211c';
        fbCtx.beginPath(); fbCtx.ellipse(p.x - r * 0.34, p.y - r * 0.08 + bob * 0.35, r * 0.25, r * 0.16, 0, 0, Math.PI * 2); fbCtx.fill();
        fbCtx.beginPath(); fbCtx.ellipse(p.x + r * 0.34, p.y - r * 0.08 - bob * 0.35, r * 0.25, r * 0.16, 0, 0, Math.PI * 2); fbCtx.fill();
      } else {
        // Tucked seated thighs & shoes extending forward toward the table
        const lx = fdx * r * 0.62, ly = fdz * r * 0.14;
        fbCtx.fillStyle = '#2b211c';
        fbCtx.beginPath(); fbCtx.ellipse(p.x + lx - r * 0.22, p.y - r * 0.18 + ly, r * 0.30, r * 0.17, 0, 0, Math.PI * 2); fbCtx.fill();
        fbCtx.beginPath(); fbCtx.ellipse(p.x + lx + r * 0.22, p.y - r * 0.18 + ly, r * 0.30, r * 0.17, 0, 0, Math.PI * 2); fbCtx.fill();
      }
      // Stubby rounded capsule arms
      fbCtx.fillStyle = bodyC;
      roundRect(fbCtx, p.x - r * 1.06, p.y - r * 1.56 + bob, r * 0.34, r * 0.72, r * 0.17); fbCtx.fill();
      roundRect(fbCtx, p.x + r * 0.72, p.y - r * 1.56 + bob, r * 0.34, r * 0.72, r * 0.17); fbCtx.fill();
      // Chunky smooth capsule/bean torso (zero neck!)
      roundRect(fbCtx, p.x - r * 0.84, p.y - r * 1.88 + bob, r * 1.68, r * 1.68, r * 0.72); fbCtx.fill();
      // Clean color-blocked apron (shifts with facing; shows sleek waist tie when walking away toward -Z!)
      if (kind === 'player' || (kind === 'staff' && role !== 'vipHost')) {
        fbCtx.fillStyle = apronC;
        if (showFront) {
          const ax = fdx * r * 0.28;
          roundRect(fbCtx, p.x + ax - r * 0.48, p.y - r * 1.46 + bob, r * 0.96, r * 1.12, r * 0.22); fbCtx.fill();
          fbCtx.fillRect(p.x + ax - r * 0.36, p.y - r * 1.78 + bob, r * 0.13, r * 0.42);
          fbCtx.fillRect(p.x + ax + r * 0.23, p.y - r * 1.78 + bob, r * 0.13, r * 0.42);
        } else {
          // Back waist strap when facing north/away
          roundRect(fbCtx, p.x - r * 0.72, p.y - r * 1.06 + bob, r * 1.44, r * 0.18, r * 0.08); fbCtx.fill();
        }
      } else if (kind === 'vip' || role === 'vipHost') {
        fbCtx.fillStyle = '#f7c336';
        roundRect(fbCtx, p.x - r * 0.62, p.y - r * 1.74 + bob, r * 1.24, r * 0.2, r * 0.1); fbCtx.fill();
      }
      // Big smooth matte spherical head (~1.05:1 playful toy ratio, zero clutter!)
      fbCtx.fillStyle = '#ffe0c4';
      fbCtx.beginPath(); fbCtx.arc(p.x, p.y - r * 2.52 + bob, r * 0.9, 0, Math.PI * 2); fbCtx.fill();
      // Two tiny sleek dark dot eyes — shift with facing direction and HIDE when facing away (-Z)!
      if (showFront) {
        const ex = fdx * r * 0.42;
        const ey = Math.max(-0.18, Math.min(0.16, fdz * 0.16)) * r;
        const eSpread = r * (0.25 - Math.abs(fdx) * 0.08);
        fbCtx.fillStyle = '#1c1715';
        fbCtx.beginPath(); fbCtx.arc(p.x + ex - eSpread, p.y - r * 2.46 + ey + bob, r * 0.086, 0, Math.PI * 2); fbCtx.fill();
        fbCtx.beginPath(); fbCtx.arc(p.x + ex + eSpread, p.y - r * 2.46 + ey + bob, r * 0.086, 0, Math.PI * 2); fbCtx.fill();
      }
      // Simple flat role headwear
      if (kind === 'staff' && role === 'baker') {
        fbCtx.fillStyle = '#fcfaf5';
        fbCtx.beginPath(); fbCtx.ellipse(p.x, p.y - r * 3.45 + bob, r * 0.72, r * 0.44, 0, 0, Math.PI * 2); fbCtx.fill();
      } else if (kind === 'staff' && role && role !== 'vipHost') {
        const hatCol = role === 'barista' ? '#1f5c37' : role === 'cashier' ? '#205c58' : role === 'busser' ? '#b87c0e' : '#992b26';
        fbCtx.fillStyle = hatCol;
        fbCtx.beginPath(); fbCtx.arc(p.x, p.y - r * 2.86 + bob, r * 0.82, Math.PI, 0); fbCtx.fill();
      }
      // VIP sparkle halo ring
      if (kind === 'vip') {
        fbCtx.strokeStyle = '#ffe066'; fbCtx.lineWidth = 2.5;
        fbCtx.beginPath(); fbCtx.ellipse(p.x, p.y - r * 3.58 + bob, r * 0.62, r * 0.2, 0, 0, Math.PI * 2); fbCtx.stroke();
      }
      // Cute miniature Santa hat (only during Sydney Christmas theme)
      if (theme.holidayId === 'christmas') {
        fbCtx.fillStyle = '#c62828';
        fbCtx.beginPath();
        fbCtx.moveTo(p.x - r * 0.72, p.y - r * 3.05 + bob);
        fbCtx.lineTo(p.x - r * 0.1, p.y - r * 4.18 + bob);
        fbCtx.lineTo(p.x + r * 0.72, p.y - r * 3.05 + bob);
        fbCtx.closePath(); fbCtx.fill();
        fbCtx.fillStyle = '#fffaf2';
        fbCtx.fillRect(p.x - r * 0.78, p.y - r * 3.16 + bob, r * 1.56, r * 0.28);
        fbCtx.beginPath(); fbCtx.arc(p.x - r * 0.1, p.y - r * 4.2 + bob, r * 0.22, 0, Math.PI * 2); fbCtx.fill();
      }
      // Clean mini golden royal crown
      if (crown) {
        fbCtx.fillStyle = '#f7c336'; fbCtx.strokeStyle = '#8f6000'; fbCtx.lineWidth = 1.2;
        fbCtx.beginPath();
        fbCtx.moveTo(p.x - r * 0.36, p.y - r * 3.26 + bob);
        fbCtx.lineTo(p.x - r * 0.4, p.y - r * 3.64 + bob);
        fbCtx.lineTo(p.x - r * 0.14, p.y - r * 3.44 + bob);
        fbCtx.lineTo(p.x, p.y - r * 3.7 + bob);
        fbCtx.lineTo(p.x + r * 0.14, p.y - r * 3.44 + bob);
        fbCtx.lineTo(p.x + r * 0.4, p.y - r * 3.64 + bob);
        fbCtx.lineTo(p.x + r * 0.36, p.y - r * 3.26 + bob);
        fbCtx.closePath(); fbCtx.fill(); fbCtx.stroke();
      }
      if (stack && stack.length > 0) drawStack25D(x + fdx * 0.38, 1.32, z + fdz * 0.38, stack, t, leanX);
    };
    for (const c of world.customers) { const sat = (c.state === 'sitting' || c.state === 'eating' || !!c.seatedPose); drawList.push({ z: c.z + (sat ? 0.03 : 0), draw: () => drawChar(c.x, c.z, c.shirt, c.isVip, null, sat ? 0 : (c.hop > 0 ? -Math.sin(c.hop * Math.PI) * 13 : -(c.walkAmp || 0) * Math.abs(Math.sin(c.walkPhase)) * 3.8), 0, { kind: c.isVip ? 'vip' : 'customer', angle: c.angle, seated: sat, seatY: c.y || 0.50 }) }); }
    for (const w of world.workers) drawList.push({ z: w.z, draw: () => drawChar(w.x, w.z, w.color, w.role === 'vipHost', w.stack, 0, 0, { kind: 'staff', role: w.role, angle: w.angle }) });
    const pBob = -(world.player.walkAmp || 0) * Math.abs(Math.sin(world.player.walkPhase)) * 5.2 - Math.max(0, world.player.bounce || 0) * 4.2;
    drawList.push({ z: world.player.z, draw: () => drawChar(world.player.x, world.player.z, theme.apronColor, true, world.player.stack, pBob, world.player.leanX, { kind: 'player', angle: world.player.angle }) });
    for (let i = 0; i < drawList.length; i++) drawList[i]._o = i;
    // Depth-sort Christmas tree, candy canes & gifts inside drawList so they never paint over customers!
    if (theme.holidayId === 'christmas') {
      const _dg = (gx, gz, s, bc, rc) => {
        drawBox25D(fbCtx, gx, 0, gz, s, s * 0.85, s, bc, bc, rc);
        drawBox25D(fbCtx, gx, s * 0.85, gz, s * 0.26, 0.08, s * 0.26, rc, rc, rc);
      };
      const tx = -8.8, tz = 7.6;
      drawList.push({ z: tz, draw: () => {
        drawBox25D(fbCtx, tx, 0, tz, 0.42, 0.85, 0.42, '#6b4226', '#54331b', '#3f2412');
        drawBox25D(fbCtx, tx, 0.75, tz, 1.95, 0.75, 1.95, '#1e6b3a', '#14522a', '#0f3d1f');
        drawBox25D(fbCtx, tx, 1.48, tz, 1.45, 0.72, 1.45, '#257d45', '#1a6134', '#124625');
        drawBox25D(fbCtx, tx, 2.18, tz, 0.92, 0.65, 0.92, '#2e9151', '#1e6b3a', '#154f2a');
        drawBox25D(fbCtx, tx, 2.84, tz, 0.42, 0.42, 0.42, '#ffe066', '#f5c542', '#d49b00');
        const bCols = ['#e53935', '#f5c542', '#4caf50', '#ffffff'];
        [[-0.78, 1.12, 0.55], [0.76, 1.1, 0.55], [0, 1.78, 0.68], [-0.48, 2.38, 0.42], [0.46, 2.35, 0.42]].forEach(([bx, by, bz], bi) => {
          const bp = isoProject(tx + bx, by, tz + bz);
          fbCtx.fillStyle = bCols[bi % bCols.length];
          fbCtx.beginPath(); fbCtx.arc(bp.x, bp.y, Math.max(2.5, bp.zoom * 0.14), 0, Math.PI * 2); fbCtx.fill();
        });
      } });
      [[tx + 0.78, tz + 0.48, 0.42, '#c62828', '#f5c542'], [tx - 0.65, tz + 0.56, 0.36, '#1e6b3a', '#f5c542'], [tx + 0.52, tz - 0.64, 0.32, '#fff8f0', '#c62828'],
       [4.6, 7.2, 0.38, '#c62828', '#f5c542'], [5.05, 7.35, 0.28, '#1e6b3a', '#fff8f0'], [9.2, 7.6, 0.4, '#fff8f0', '#c62828'], [9.4, -7.8, 0.4, '#1e6b3a', '#f5c542']].forEach(([gx, gz, s, bc, rc]) => {
        drawList.push({ z: gz, draw: () => _dg(gx, gz, s, bc, rc) });
      });
      [[-0.5, 8.65], [4.1, 8.65]].forEach(([cx, cz]) => {
        drawList.push({ z: cz, draw: () => {
          drawBox25D(fbCtx, cx, 0, cz, 0.24, 0.48, 0.24, '#c62828', '#fffaf2', '#c62828');
          drawBox25D(fbCtx, cx, 0.48, cz, 0.24, 0.48, 0.24, '#fffaf2', '#c62828', '#fffaf2');
          drawBox25D(fbCtx, cx, 0.96, cz, 0.24, 0.48, 0.24, '#c62828', '#fffaf2', '#c62828');
          drawBox25D(fbCtx, cx, 1.44, cz, 0.24, 0.48, 0.24, '#fffaf2', '#c62828', '#fffaf2');
          drawBox25D(fbCtx, cx, 1.92, cz, 0.32, 0.26, 0.32, '#e53935', '#c62828', '#8e1b1b');
        } });
      });
    }
    fbCtx.globalAlpha = 1;
    drawList.sort((a, b) => (a.z - b.z) || (a._o - b._o));
    for (const d of drawList) d.draw();

    for (const a of world.flyingArcs) {
      const k = Math.min(1, a.t), pp = isoProject(a.sx + (a.tx - a.sx) * k, a.sy + (a.ty - a.sy) * k + Math.sin(k * Math.PI) * a.height, a.sz + (a.tz - a.sz) * k);
      fbCtx.fillStyle = a.kind === 'bill' ? '#34c759' : (theme.itemHex[a.itemType] || '#fff'); roundRect(fbCtx, pp.x - 7, pp.y - 5, 14, 10, 3); fbCtx.fill();
    }
    // Soft rising steam wisps over unlocked stations (2.5D parity, zero allocs)
    fbCtx.save();
    for (let si = 0; si < Math.min(6, world.stations.length); si++) {
      const stObj = world.stations[si];
      if (!stObj || stObj.unlocked === false || !_vis25D(stObj.x, stObj.z)) continue;
      for (let pi = 0; pi < 2; pi++) {
        const ph = (t * 0.58 + pi * 0.5 + si * 0.19) % 1;
        const sp = isoProject(stObj.x + Math.sin(t * 1.6 + si + pi) * 0.16, 1.3 + ph * 1.25, stObj.z);
        fbCtx.fillStyle = `rgba(255,252,245,${(Math.sin(ph * Math.PI) * 0.36).toFixed(3)})`;
        fbCtx.beginPath(); fbCtx.arc(sp.x, sp.y, Math.max(2.5, sp.zoom * (0.12 + ph * 0.14)), 0, Math.PI * 2); fbCtx.fill();
      }
    }
    fbCtx.restore();
    if (pingBeacon) {
      const bp = isoProject(pingBeacon.x, 0.15, pingBeacon.z);
      const pr = 18 + (1 - pingBeacon.t / 3.0) * 42;
      fbCtx.save(); fbCtx.strokeStyle = `rgba(255,208,64,${Math.min(1, pingBeacon.t / 1.5)})`; fbCtx.lineWidth = 4;
      fbCtx.beginPath(); fbCtx.ellipse(bp.x, bp.y, pr, pr * 0.6, 0, 0, Math.PI * 2); fbCtx.stroke(); fbCtx.restore();
    }
    // === SYDNEY CHRISTMAS OVERHEAD WREATHS & SPARKLES (2.5D Fallback — only when holiday === 'christmas') ===
    if (theme.holidayId === 'christmas') {
      const drawWreath25D = (wx, wy, wz) => {
        const wp = isoProject(wx, wy, wz);
        const rr = Math.max(6, wp.zoom * 0.42);
        fbCtx.save();
        fbCtx.strokeStyle = '#14522a'; fbCtx.lineWidth = Math.max(3, rr * 0.34);
        fbCtx.beginPath(); fbCtx.arc(wp.x, wp.y, rr, 0, Math.PI * 2); fbCtx.stroke();
        fbCtx.fillStyle = '#c62828';
        fbCtx.fillRect(wp.x - rr * 0.38, wp.y - rr * 1.12, rr * 0.76, rr * 0.42);
        fbCtx.restore();
      };
      drawWreath25D(1.8, 3.05, 8.85);
      if (up.driveThruLane) drawWreath25D(DT_WALL_X + 1.0, 2.8, DT_WIN_CENTER_Z);
      // Soft golden/white drifting holiday sparkles (capped 24-particle formula, zero allocs!)
      fbCtx.save();
      for (let i = 0; i < 24; i++) {
        const sx = ((i * 173 + t * (14 + (i % 5) * 3)) % w);
        const sy = ((i * 97 + t * (22 + (i % 4) * 5)) % h);
        const alpha = 0.35 + 0.35 * Math.sin(t * 2.2 + i);
        fbCtx.fillStyle = i % 3 === 0 ? `rgba(255,224,102,${alpha})` : `rgba(255,250,242,${alpha})`;
        const sr = i % 4 === 0 ? 2.6 : 1.7;
        fbCtx.beginPath(); fbCtx.arc(sx, sy, sr, 0, Math.PI * 2); fbCtx.fill();
      }
      fbCtx.restore();
    }
    // Twilight twinkling stars
    const dpTop = getDayPhase();
    if (dpTop.night > 0.25) {
      fbCtx.save(); fbCtx.fillStyle = `rgba(255,252,220,${dpTop.night * 0.65})`;
      for (let i = 0; i < 18; i++) {
        const sx = ((i * 197 + 43) % w), sy = ((i * 73 + 19) % Math.max(80, Math.floor(h * 0.28)));
        const tw = 1.2 + Math.sin(t * 2.4 + i) * 0.8;
        fbCtx.beginPath(); fbCtx.arc(sx, sy, Math.max(0.6, tw), 0, Math.PI * 2); fbCtx.fill();
      }
      fbCtx.restore();
    }
    // Sidewalk pedestrians strolling outside along front curb
    for (const sw of sidewalkWalkers) {
      const sp = isoProject(sw.x, 0.02, sw.z);
      fbCtx.save(); fbCtx.fillStyle = 'rgba(20,20,20,0.22)'; fbCtx.beginPath(); fbCtx.ellipse(sp.x, sp.y + 3, 9, 5, 0, 0, Math.PI * 2); fbCtx.fill();
      fbCtx.fillStyle = sw.color; roundRect(fbCtx, sp.x - 6, sp.y - 16 + Math.abs(Math.sin(sw.phase)) * -3, 12, 16, 6); fbCtx.fill();
      fbCtx.fillStyle = '#f5d0b5'; fbCtx.beginPath(); fbCtx.arc(sp.x, sp.y - 21 + Math.abs(Math.sin(sw.phase)) * -3, 5.5, 0, Math.PI * 2); fbCtx.fill(); fbCtx.restore();
    }
    // Station radial brew progress rings
    for (const s of world.stations) if (s.active && s.ready < s.maxReady) {
      const sp = isoProject(s.x, 2.08, s.z - 0.15);
      const pct = Math.min(1, s.timer / Math.max(0.1, getBrewDuration(s.itemType)));
      fbCtx.save(); fbCtx.strokeStyle = 'rgba(255,255,255,0.4)'; fbCtx.lineWidth = 3; fbCtx.beginPath(); fbCtx.arc(sp.x, sp.y, 9, 0, Math.PI * 2); fbCtx.stroke();
      fbCtx.strokeStyle = '#34e86c'; fbCtx.beginPath(); fbCtx.arc(sp.x, sp.y, 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct); fbCtx.stroke(); fbCtx.restore();
    }
    // Royal Critic visual halo
    if (royalCritic) {
      const cp = isoProject(royalCritic.x, 0.1, royalCritic.z);
      fbCtx.save(); fbCtx.strokeStyle = '#ffd040'; fbCtx.lineWidth = 3; fbCtx.beginPath(); fbCtx.ellipse(cp.x, cp.y, 18 + Math.sin(royalCritic.bob) * 3, 11 + Math.sin(royalCritic.bob) * 2, 0, 0, Math.PI * 2); fbCtx.stroke();
      fbCtx.fillStyle = '#5c2a9d'; roundRect(fbCtx, cp.x - 9, cp.y - 24, 18, 22, 8); fbCtx.fill();
      fbCtx.fillStyle = '#f5d0b5'; fbCtx.beginPath(); fbCtx.arc(cp.x, cp.y - 31, 8, 0, Math.PI * 2); fbCtx.fill();
      fbCtx.fillStyle = '#ffd040'; fbCtx.beginPath(); fbCtx.moveTo(cp.x - 7, cp.y - 37); fbCtx.lineTo(cp.x, cp.y - 45); fbCtx.lineTo(cp.x + 7, cp.y - 37); fbCtx.closePath(); fbCtx.fill(); fbCtx.restore();
    }
    // Pulsing Burger Please! Task Guide Arrow at player's feet
    if (saveData.showGuideArrow) {
      const tgt = getTaskGuideTarget();
      if (tgt && Math.hypot(tgt.x - world.player.x, tgt.z - world.player.z) > 1.9) {
        const pp = isoProject(world.player.x, 0.12, world.player.z);
        const tp = isoProject(tgt.x, 0.12, tgt.z);
        const ang = Math.atan2(tp.y - pp.y, tp.x - pp.x);
        const pulseR = 32 + Math.sin(t * 6.5) * 4;
        fbCtx.save(); fbCtx.translate(pp.x + Math.cos(ang) * pulseR, pp.y + Math.sin(ang) * pulseR); fbCtx.rotate(ang);
        fbCtx.fillStyle = '#ffd040'; fbCtx.strokeStyle = '#7a4c00'; fbCtx.lineWidth = 2;
        fbCtx.beginPath(); fbCtx.moveTo(11, 0); fbCtx.lineTo(-7, -7); fbCtx.lineTo(-3, 0); fbCtx.lineTo(-7, 7); fbCtx.closePath(); fbCtx.fill(); fbCtx.stroke(); fbCtx.restore();
      }
    }
    if (goldenSatchel) {
      const gp = isoProject(goldenSatchel.x, 0.45 + Math.sin(goldenSatchel.bob) * 0.16, goldenSatchel.z);
      fbCtx.save(); fbCtx.fillStyle = 'rgba(255,215,64,0.35)'; fbCtx.beginPath(); fbCtx.arc(gp.x, gp.y, gp.zoom * 0.52, 0, Math.PI * 2); fbCtx.fill();
      fbCtx.fillStyle = '#ffd040'; fbCtx.strokeStyle = '#9e6b02'; fbCtx.lineWidth = 2; roundRect(fbCtx, gp.x - 10, gp.y - 9, 20, 18, 6); fbCtx.fill(); fbCtx.stroke(); fbCtx.restore();
    }
    const dp = getDayPhase();
    if (dp.alpha > 0.01) {
      fbCtx.save(); fbCtx.fillStyle = dp.tint; fbCtx.globalAlpha = dp.alpha; fbCtx.fillRect(0, 0, w, h); fbCtx.restore();
    }
    if (up.patioWing && dp.night > 0.1) {
      [-8.0, -4.0, 0, 4.0, 8.0].forEach(lx => {
        const lp = isoProject(lx, 3.1, 9.6);
        fbCtx.save(); fbCtx.fillStyle = `rgba(255,232,140,${0.65 * dp.night})`; fbCtx.beginPath(); fbCtx.arc(lp.x, lp.y, 14, 0, Math.PI * 2); fbCtx.fill();
        fbCtx.fillStyle = '#fff9d6'; fbCtx.beginPath(); fbCtx.arc(lp.x, lp.y, 4.5, 0, Math.PI * 2); fbCtx.fill(); fbCtx.restore();
      });
    }
    renderOverlayLabels(isoProject);
  }
  function drawStack25D(x, y, z, arr, wobbleT, leanX = 0) {
    const theme = curShop();
    for (let i = 0; i < arr.length; i++) {
      const it = arr[i];
      const lag = i * (1 + i * 0.08);
      const p = isoProject(x + leanX * lag * 0.18 + Math.sin(wobbleT * 5.2 - i * 0.5) * (i * 0.014), y + i * 0.25, z);
      const sz = p.zoom * 0.22;
      fbCtx.save();
      if (it === 'trash') {
        const g = fbCtx.createLinearGradient(p.x - sz, p.y, p.x + sz, p.y);
        g.addColorStop(0, '#59483b'); g.addColorStop(0.45, '#8c7563'); g.addColorStop(1, '#4f3f33');
        fbCtx.fillStyle = g; roundRect(fbCtx, p.x - sz * 0.85, p.y - sz * 0.6, sz * 1.7, sz * 1.2, 5); fbCtx.fill();
      } else if (theme.id === 'burger' && it === 'primary') {
        // Stacked cheeseburger (bun, patty, cheese, lettuce, sesame dome!)
        fbCtx.fillStyle = '#c88235'; roundRect(fbCtx, p.x - sz, p.y + sz * 0.1, sz * 2, sz * 0.45, 5); fbCtx.fill();
        fbCtx.fillStyle = '#4f2c1b'; roundRect(fbCtx, p.x - sz * 1.05, p.y - sz * 0.15, sz * 2.1, sz * 0.34, 4); fbCtx.fill();
        fbCtx.fillStyle = '#facc15'; fbCtx.fillRect(p.x - sz * 0.98, p.y - sz * 0.25, sz * 1.96, sz * 0.16);
        fbCtx.fillStyle = '#4ade80'; fbCtx.fillRect(p.x - sz * 1.02, p.y - sz * 0.38, sz * 2.04, sz * 0.16);
        fbCtx.fillStyle = '#e09b4a'; fbCtx.beginPath(); fbCtx.arc(p.x, p.y - sz * 0.35, sz * 0.98, Math.PI, 0); fbCtx.fill();
      } else if (theme.id === 'burger' && it === 'secondary') {
        fbCtx.fillStyle = '#fbbf24'; fbCtx.fillRect(p.x - sz * 0.72, p.y - sz * 0.95, sz * 1.44, sz * 0.85);
        fbCtx.fillStyle = '#dc2626'; roundRect(fbCtx, p.x - sz * 0.82, p.y - sz * 0.3, sz * 1.64, sz * 0.9, 4); fbCtx.fill();
      } else if (theme.id === 'bakery' && it === 'secondary') {
        fbCtx.fillStyle = '#fbcfe8'; roundRect(fbCtx, p.x - sz, p.y - sz * 0.15, sz * 2, sz * 0.7, 5); fbCtx.fill();
        fbCtx.fillStyle = '#fff7ed'; roundRect(fbCtx, p.x - sz * 0.7, p.y - sz * 0.65, sz * 1.4, sz * 0.55, 4); fbCtx.fill();
        fbCtx.fillStyle = '#e11d48'; fbCtx.beginPath(); fbCtx.arc(p.x, p.y - sz * 0.78, sz * 0.24, 0, Math.PI * 2); fbCtx.fill();
      } else if (theme.id === 'sushi' && it === 'primary') {
        fbCtx.fillStyle = '#fafaf9'; roundRect(fbCtx, p.x - sz * 0.95, p.y - sz * 0.1, sz * 1.9, sz * 0.6, 5); fbCtx.fill();
        fbCtx.fillStyle = '#f97316'; roundRect(fbCtx, p.x - sz * 1.05, p.y - sz * 0.42, sz * 2.1, sz * 0.42, 6); fbCtx.fill();
        fbCtx.fillStyle = '#1e293b'; fbCtx.fillRect(p.x - sz * 0.22, p.y - sz * 0.44, sz * 0.44, sz * 0.94);
      } else if (theme.id === 'ramen' && it !== 'secondary') {
        fbCtx.fillStyle = it === 'specialty' ? '#991b1b' : '#292524';
        fbCtx.beginPath(); fbCtx.arc(p.x, p.y - sz * 0.1, sz * 1.0, 0, Math.PI); fbCtx.fill();
        fbCtx.fillStyle = it === 'specialty' ? '#ef4444' : '#f59e0b';
        fbCtx.beginPath(); fbCtx.ellipse(p.x, p.y - sz * 0.15, sz * 0.92, sz * 0.36, 0, 0, Math.PI * 2); fbCtx.fill();
        fbCtx.strokeStyle = '#c29361'; fbCtx.lineWidth = 2.5;
        fbCtx.beginPath(); fbCtx.moveTo(p.x - sz * 1.05, p.y - sz * 0.45); fbCtx.lineTo(p.x + sz * 1.05, p.y - sz * 0.12); fbCtx.stroke();
      } else if (theme.id === 'taco' && it === 'primary') {
        fbCtx.fillStyle = '#facc15'; fbCtx.beginPath(); fbCtx.arc(p.x, p.y + sz * 0.2, sz * 0.95, Math.PI, 0); fbCtx.fill();
        fbCtx.fillStyle = '#4ade80'; fbCtx.fillRect(p.x - sz * 0.85, p.y - sz * 0.55, sz * 1.7, sz * 0.25);
        fbCtx.fillStyle = '#78350f'; fbCtx.fillRect(p.x - sz * 0.8, p.y - sz * 0.32, sz * 1.6, sz * 0.24);
      } else if (theme.id === 'smoothie' && it === 'secondary') {
        fbCtx.fillStyle = '#f8fafc'; fbCtx.beginPath(); fbCtx.arc(p.x, p.y - sz * 0.05, sz * 0.95, 0, Math.PI); fbCtx.fill();
        fbCtx.fillStyle = '#6b21a8'; fbCtx.beginPath(); fbCtx.ellipse(p.x, p.y - sz * 0.1, sz * 0.85, sz * 0.35, 0, 0, Math.PI * 2); fbCtx.fill();
        fbCtx.fillStyle = '#facc15'; fbCtx.beginPath(); fbCtx.arc(p.x - sz * 0.25, p.y - sz * 0.18, sz * 0.18, 0, Math.PI * 2); fbCtx.fill();
      } else if (it === 'secondary') {
        // Shaded volumetric curved croissant!
        const cg = fbCtx.createRadialGradient(p.x - sz * 0.25, p.y - sz * 0.35, 1, p.x, p.y, sz * 1.25);
        cg.addColorStop(0, '#ffd27a'); cg.addColorStop(0.55, '#e09132'); cg.addColorStop(1, '#9e5612');
        fbCtx.fillStyle = cg;
        fbCtx.beginPath(); fbCtx.ellipse(p.x, p.y, sz * 1.15, sz * 0.68, -0.1, 0, Math.PI * 2); fbCtx.fill();
        fbCtx.fillStyle = 'rgba(255,248,220,0.55)';
        fbCtx.beginPath(); fbCtx.ellipse(p.x - sz * 0.22, p.y - sz * 0.22, sz * 0.5, sz * 0.18, -0.2, 0, Math.PI * 2); fbCtx.fill();
      } else if (it === 'specialty') {
        // Translucent iced cup + amber coffee core + dome lid + green straw!
        const ig = fbCtx.createLinearGradient(p.x - sz, p.y, p.x + sz, p.y);
        ig.addColorStop(0, '#5e3819'); ig.addColorStop(0.5, '#a86b38'); ig.addColorStop(1, '#4d2d14');
        fbCtx.fillStyle = ig; roundRect(fbCtx, p.x - sz * 0.82, p.y - sz * 0.55, sz * 1.64, sz * 1.15, 5); fbCtx.fill();
        fbCtx.fillStyle = 'rgba(235,250,255,0.68)';
        fbCtx.beginPath(); fbCtx.arc(p.x, p.y - sz * 0.5, sz * 0.82, Math.PI, 0); fbCtx.fill();
        fbCtx.fillStyle = '#2c7a4b'; fbCtx.fillRect(p.x + sz * 0.12, p.y - sz * 1.25, Math.max(2.5, sz * 0.22), sz * 0.8);
      } else {
        // Volumetric shaded café coffee cup + kraft heat sleeve + sip lid + specular sheen!
        const bg = fbCtx.createLinearGradient(p.x - sz, p.y, p.x + sz, p.y);
        const col = theme.itemHex[it] || '#fffaf2';
        bg.addColorStop(0, '#dcd0c0'); bg.addColorStop(0.35, col); bg.addColorStop(1, '#c9baa8');
        fbCtx.fillStyle = bg;
        fbCtx.beginPath();
        fbCtx.moveTo(p.x - sz * 0.85, p.y - sz * 0.55); fbCtx.lineTo(p.x + sz * 0.85, p.y - sz * 0.55);
        fbCtx.lineTo(p.x + sz * 0.65, p.y + sz * 0.65); fbCtx.lineTo(p.x - sz * 0.65, p.y + sz * 0.65);
        fbCtx.closePath(); fbCtx.fill();
        // Kraft sleeve
        const sl = fbCtx.createLinearGradient(p.x - sz, p.y, p.x + sz, p.y);
        sl.addColorStop(0, '#966436'); sl.addColorStop(0.45, '#cfa06e'); sl.addColorStop(1, '#85562b');
        fbCtx.fillStyle = sl; fbCtx.fillRect(p.x - sz * 0.78, p.y - sz * 0.12, sz * 1.56, sz * 0.48);
        // Dark rounded sip lid
        fbCtx.fillStyle = '#332e2a'; roundRect(fbCtx, p.x - sz * 0.94, p.y - sz * 0.76, sz * 1.88, sz * 0.28, 4); fbCtx.fill();
        // Glossy specular highlight
        fbCtx.fillStyle = 'rgba(255,255,255,0.5)'; fbCtx.fillRect(p.x - sz * 0.5, p.y - sz * 0.46, sz * 0.22, sz * 0.9);
      }
      fbCtx.restore();
    }
  }
