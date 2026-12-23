  // ==================== OPTIONAL REWARDED AD CONTROLLER ====================
  let _adSession = null, _adTimerId = null;
  function stopAdPlayback() {
    if (_adTimerId) { clearInterval(_adTimerId); _adTimerId = null; }
    const vid = document.getElementById('ad-video');
    if (vid && typeof vid.pause === 'function') { try { vid.pause(); } catch (_) {} }
  }
  function updateAdUI() {
    if (!_adSession) return;
    const { ad, elapsed, done } = _adSession;
    const remain = Math.max(0, Math.ceil(ad.duration - elapsed));
    const pill = document.getElementById('ad-timer-pill');
    const bar = document.getElementById('ad-progress-fill');
    const hl = document.getElementById('ad-highlight');
    const claim = document.getElementById('ad-claim-btn');
    const close = document.getElementById('ad-close-btn');
    if (pill) pill.textContent = done ? 'DONE ✓' : `${remain}s`;
    if (bar) bar.style.width = `${Math.min(100, (elapsed / ad.duration) * 100)}%`;
    if (hl && ad.highlights && ad.highlights.length) {
      const seg = Math.min(ad.highlights.length - 1, Math.floor((elapsed / ad.duration) * ad.highlights.length));
      hl.textContent = ad.highlights[seg];
    }
    if (claim) claim.classList.toggle('show', done);
    if (close) close.style.display = done ? 'none' : '';
  }
  function startRewardedAd(upgDef) {
    stopAdPlayback();
    const idx = (saveData.adIndex || 0) % REWARDED_ADS.length;
    const ad = REWARDED_ADS[idx];
    _adSession = { ad, upgDef, elapsed: 0, done: false, usingVideo: false };
    const modal = document.getElementById('modal-reward-ad');
    const fb = document.getElementById('ad-fallback');
    const vid = document.getElementById('ad-video');
    const badge = document.getElementById('ad-badge');
    const title = document.getElementById('ad-title');
    const tag = document.getElementById('ad-tagline');
    const link = document.getElementById('ad-play-link');
    const muteBtn = document.getElementById('ad-mute-btn');
    if (fb) fb.className = `ad-fallback ${ad.themeClass}`;
    if (badge) badge.textContent = ad.badge;
    if (title) title.textContent = ad.title;
    if (tag) tag.textContent = ad.tagline;
    if (link) { link.href = ad.link; link.textContent = ad.playLabel; }
    if (vid) {
      const hasEmbedded = ad.videoUrl && ad.videoUrl.startsWith('data:video/');
      vid.style.display = hasEmbedded ? 'block' : 'none';
      vid.muted = !!saveData.muted;
      if (muteBtn) muteBtn.textContent = vid.muted ? '🔇 Unmute' : '🔊 Sound';
      const tryPlay = () => {
        if (!_adSession) return;
        try {
          const pr = vid.play && vid.play();
          if (pr && pr.catch) {
            pr.catch(() => {
              vid.muted = true;
              if (muteBtn) muteBtn.textContent = '🔇 Unmute';
              try { const pr2 = vid.play && vid.play(); if (pr2 && pr2.catch) pr2.catch(() => {}); } catch (_) {}
            });
          }
        } catch (_) {}
      };
      vid.oncanplay = () => { if (_adSession) { _adSession.usingVideo = true; vid.style.display = 'block'; tryPlay(); } };
      vid.ontimeupdate = () => {
        if (!_adSession || _adSession.done) return;
        if (vid.duration && isFinite(vid.duration) && vid.duration > 1) {
          _adSession.elapsed = Math.min(_adSession.ad.duration, (vid.currentTime / vid.duration) * _adSession.ad.duration);
          updateAdUI();
        }
      };
      vid.onerror = () => { if (_adSession) { _adSession.usingVideo = false; vid.style.display = 'none'; } };
      vid.onended = () => {
        if (!_adSession) return;
        _adSession.elapsed = ad.duration; _adSession.done = true; stopAdPlayback(); updateAdUI();
      };
      try { vid.src = ad.videoUrl; if (vid.load) vid.load(); } catch (_) { vid.style.display = 'none'; }
      if (hasEmbedded) tryPlay();
    }
    updateAdUI();
    if (modal) modal.classList.add('open');
    _adTimerId = setInterval(() => {
      if (!_adSession) { stopAdPlayback(); return; }
      if (!_adSession.usingVideo) {
        _adSession.elapsed = Math.min(_adSession.ad.duration, _adSession.elapsed + 0.25);
      } else if (vid && !vid.paused && vid.duration && isFinite(vid.duration)) {
        _adSession.elapsed = Math.min(_adSession.ad.duration, (vid.currentTime / vid.duration) * _adSession.ad.duration);
      }
      if (_adSession.elapsed >= _adSession.ad.duration) {
        _adSession.done = true;
        stopAdPlayback();
      }
      updateAdUI();
    }, 250);
  }
  function closeRewardedAdNoReward() {
    stopAdPlayback();
    _adSession = null;
    const modal = document.getElementById('modal-reward-ad');
    if (modal) modal.classList.remove('open');
  }
  function claimRewardedAd() {
    if (!_adSession || !_adSession.done) return;
    const { upgDef } = _adSession;
    const st = curState(), lv = st.upgrades[upgDef.key] || 0;
    if (lv < upgDef.max) {
      st.upgrades[upgDef.key] = lv + 1;
      addXP(14); AudioFX.lvlUp();
      spawnParticles(world.player.x, 1.5, world.player.z, '#ffe066', 18, 2.4);
      showToast(`🎁 Free Upgrade: ${upgDef.name} Lv ${lv + 1}!`);
    }
    saveData.adIndex = ((saveData.adIndex || 0) + 1) % REWARDED_ADS.length;
    persistSave();
    stopAdPlayback();
    _adSession = null;
    const modal = document.getElementById('modal-reward-ad');
    if (modal) modal.classList.remove('open');
    renderUpgradeModal(); updateHUD();
  }
  const elAdClose = document.getElementById('ad-close-btn');
  if (elAdClose) elAdClose.addEventListener('click', closeRewardedAdNoReward);
  const elAdClaim = document.getElementById('ad-claim-btn');
  if (elAdClaim) elAdClaim.addEventListener('click', claimRewardedAd);
  const elAdMute = document.getElementById('ad-mute-btn');
  if (elAdMute) elAdMute.addEventListener('click', () => {
    const vid = document.getElementById('ad-video');
    if (!vid) return;
    vid.muted = !vid.muted;
    elAdMute.textContent = vid.muted ? '🔇 Unmute' : '🔊 Sound';
  });
