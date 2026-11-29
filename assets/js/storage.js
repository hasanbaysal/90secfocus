(function (global) {
  'use strict';

  const STORAGE_KEY = '90secfocus_v1';
  const LEGACY_STORAGE_KEY = 'ignition_protocol_v1';
  const COOLDOWN_MS = 25 * 60 * 1000;
  const MAX_HISTORY = 50;

  const VALID_SOUND_PROFILES = [
    'deep_focus',
    'ambient_pad',
    'night_rain',
    'alpha_wind',
    'fireplace_beta'
  ];

  function normalizeSoundProfile(profile) {
    if (VALID_SOUND_PROFILES.includes(profile)) return profile;
    if (profile === 'binaural_brown' || profile === 'pure_binaural') return 'deep_focus';
    if (profile === 'ambient_drone') return 'ambient_pad';
    return 'deep_focus';
  }

  const DEFAULT_DATA = {
    lastCompletedAt: null,
    lastTask: '',
    totalSessions: 0,
    streak: 0,
    lastStreakDate: null,
    soundEnabled: true,
    selectedSoundProfile: 'deep_focus',
    lang: null,
    history: []
  };

  function getLocalDateKey(timestamp) {
    const d = new Date(timestamp);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getYesterdayDateKey(timestamp) {
    const d = new Date(timestamp);
    d.setDate(d.getDate() - 1);
    return getLocalDateKey(d.getTime());
  }

  function load() {
    try {
      const raw =
        global.localStorage.getItem(STORAGE_KEY) ||
        global.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) {
        return { ...DEFAULT_DATA, history: [] };
      }
      const parsed = JSON.parse(raw);
      return {
        lastCompletedAt: typeof parsed.lastCompletedAt === 'number' ? parsed.lastCompletedAt : null,
        lastTask: typeof parsed.lastTask === 'string' ? parsed.lastTask : '',
        totalSessions: Number.isInteger(parsed.totalSessions) && parsed.totalSessions >= 0 ? parsed.totalSessions : 0,
        streak: Number.isInteger(parsed.streak) && parsed.streak >= 0 ? parsed.streak : 0,
        lastStreakDate: typeof parsed.lastStreakDate === 'string' ? parsed.lastStreakDate : null,
        soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
        selectedSoundProfile: normalizeSoundProfile(parsed.selectedSoundProfile || parsed.soundProfile),
        lang: parsed.lang === 'tr' || parsed.lang === 'en' ? parsed.lang : null,
        history: Array.isArray(parsed.history) ? parsed.history : []
      };
    } catch (_) {
      return { ...DEFAULT_DATA, history: [] };
    }
  }

  function save(data) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function recordCompletion(taskText, fallbackTask) {
    const now = Date.now();
    const cleanTask = (taskText || '').trim() || fallbackTask || 'Deep work session';
    const data = load();

    const todayKey = getLocalDateKey(now);
    const yesterdayKey = getYesterdayDateKey(now);

    let nextStreak = data.streak || 0;
    if (data.lastStreakDate === todayKey) {
      nextStreak = Math.max(1, nextStreak);
    } else if (data.lastStreakDate === yesterdayKey) {
      nextStreak = nextStreak + 1;
    } else {
      nextStreak = 1;
    }

    const nextHistory = [
      { task: cleanTask, completedAt: now },
      ...data.history
    ].slice(0, MAX_HISTORY);

    const updated = {
      ...data,
      lastCompletedAt: now,
      lastTask: cleanTask,
      totalSessions: (data.totalSessions || 0) + 1,
      streak: nextStreak,
      lastStreakDate: todayKey,
      history: nextHistory
    };

    save(updated);
    return updated;
  }

  function clearCooldown() {
    const data = load();
    const updated = {
      ...data,
      lastCompletedAt: null
    };
    save(updated);
    return updated;
  }

  function setSoundEnabled(enabled) {
    const data = load();
    const updated = {
      ...data,
      soundEnabled: Boolean(enabled)
    };
    save(updated);
    return updated;
  }

  function setSoundProfile(profile) {
    const data = load();
    const updated = {
      ...data,
      selectedSoundProfile: normalizeSoundProfile(profile)
    };
    save(updated);
    return updated;
  }

  function setLang(lang) {
    const data = load();
    const updated = {
      ...data,
      lang: lang === 'tr' || lang === 'en' ? lang : null
    };
    save(updated);
    return updated;
  }

  function getCooldownRemainingMs(data) {
    const current = data || load();
    if (!current.lastCompletedAt) return 0;
    const elapsed = Date.now() - current.lastCompletedAt;
    if (elapsed < 0) return COOLDOWN_MS;
    const remaining = COOLDOWN_MS - elapsed;
    return remaining > 0 ? remaining : 0;
  }

  function formatMMSS(ms) {
    const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  global.FocusStorage = {
    STORAGE_KEY,
    COOLDOWN_MS,
    load,
    save,
    recordCompletion,
    clearCooldown,
    setSoundEnabled,
    setSoundProfile,
    setLang,
    getCooldownRemainingMs,
    formatMMSS
  };
})(window);
