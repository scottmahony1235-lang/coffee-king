  function getSydneyDateParts(now = new Date()) {
    try {
      const fmt = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit' });
      const parts = fmt.formatToParts(now);
      const y = Number(parts.find(p => p.type === 'year').value);
      const m = Number(parts.find(p => p.type === 'month').value);
      const d = Number(parts.find(p => p.type === 'day').value);
      if (y && m && d) return { year: y, month: m, day: d };
    } catch (_) {}
    return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  }

  function getEasterUTC(year) {
    // Anonymous Gregorian Computus algorithm
    const a = year % 19, b = Math.floor(year / 100), c = year % 100;
    const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return Date.UTC(year, month - 1, day);
  }

  function getNthWeekdayUTC(year, month, weekday, n) {
    const first = new Date(Date.UTC(year, month - 1, 1));
    const offset = (weekday - first.getUTCDay() + 7) % 7;
    return Date.UTC(year, month - 1, 1 + offset + (n - 1) * 7);
  }

  function detectSydneyHoliday(year, month, day) {
    const cur = Date.UTC(year, month - 1, day);
    const DAY = 86400000;
    // Fixed-window holidays
    if (month === 12 && day >= 1 && day <= 28) return 'christmas';
    if ((month === 12 && day >= 29) || (month === 1 && day <= 3)) return 'newyear';
    if (month === 1 && day >= 23 && day <= 28) return 'australiaday';
    if (month === 2 && day >= 11 && day <= 16) return 'valentines';
    // Easter: Good Friday (Easter - 2d) to Easter Monday (Easter + 1d), ±3 days buffer
    const easter = getEasterUTC(year);
    if (cur >= easter - 5 * DAY && cur <= easter + 4 * DAY) return 'easter';
    // ANZAC Day
    if (month === 4 && day >= 22 && day <= 26) return 'anzac';
    // King's Birthday NSW (2nd Mon of June ±3 days) — checked BEFORE Vivid Sydney!
    const kingsMon = getNthWeekdayUTC(year, 6, 1, 2);
    if (cur >= kingsMon - 3 * DAY && cur <= kingsMon + 3 * DAY) return 'kingsbirthday';
    // Vivid Sydney (late May – mid June)
    if ((month === 5 && day >= 22) || (month === 6 && day <= 15)) return 'vivid';
    // NAIDOC Week (1st full week of July, Sun–Sun)
    const firstSunJul = getNthWeekdayUTC(year, 7, 0, 1);
    if (cur >= firstSunJul && cur <= firstSunJul + 7 * DAY) return 'naidoc';
    // Labour Day & Spring NSW (1st Mon of Oct ±4 days)
    const labourMon = getNthWeekdayUTC(year, 10, 1, 1);
    if (cur >= labourMon - 4 * DAY && cur <= labourMon + 4 * DAY) return 'labourday';
    // Halloween
    if ((month === 10 && day >= 25) || (month === 11 && day <= 2)) return 'halloween';
    return null;
  }

  let _holidayAutoCacheKey = '', _holidayAutoId = null, _holidayNextLook = 0;
  function getActiveHoliday() {
    const pref = (typeof saveData !== 'undefined' && saveData && saveData.holidayPref) ? saveData.holidayPref : 'auto';
    if (pref === 'off') return null;
    if (pref !== 'auto') return HOLIDAY_THEMES.find(h => h.id === pref) || null;
    if (!_holidayAutoCacheKey || Date.now() > _holidayNextLook) { // asked for many times a frame, so only look at the calendar every 20 seconds
      const p = getSydneyDateParts(), dk = `${p.year}-${p.month}-${p.day}`; _holidayNextLook = Date.now() + 20000;
      if (dk !== _holidayAutoCacheKey) { _holidayAutoCacheKey = dk; _holidayAutoId = detectSydneyHoliday(p.year, p.month, p.day); }
    }
    return _holidayAutoId ? (HOLIDAY_THEMES.find(h => h.id === _holidayAutoId) || null) : null;
  }

  function getHolidayPrefLabel(pref) {
    if (!pref || pref === 'auto') {
      const auto = getActiveHoliday();
      return auto ? `Auto (${auto.label})` : 'Auto (Sydney)';
    }
    if (pref === 'off') return 'Off';
    const h = HOLIDAY_THEMES.find(x => x.id === pref);
    return h ? h.label : 'Auto (Sydney)';
  }
