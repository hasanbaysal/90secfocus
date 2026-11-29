(function (global) {
  'use strict';

  const I18n = global.FocusI18n;
  const Storage = global.FocusStorage;
  const AudioEngine = global.FocusAudio;

  const STEP_1_MS = 30 * 1000;
  const STEP_2_MS = 45 * 1000;
  const STEP_3_MS = 15 * 1000;
  const TOTAL_RITUAL_MS = STEP_1_MS + STEP_2_MS + STEP_3_MS;

  const BREATH_CYCLE_MS = 10 * 1000;
  const GAZE_HINT_MS = 3 * 1000;

  const STATES = {
    IDLE: 'IDLE',
    STEP_1_BREATH: 'STEP_1_BREATH',
    STEP_2_GAZE: 'STEP_2_GAZE',
    STEP_3_COMMIT: 'STEP_3_COMMIT',
    COMPLETED_COOLDOWN: 'COMPLETED_COOLDOWN'
  };

  const dom = {
    body: document.body,
    progressFill: document.getElementById('progressFill'),
    abortBtn: document.getElementById('abortBtn'),

    viewIdle: document.getElementById('viewIdle'),
    viewBreath: document.getElementById('viewBreath'),
    viewGaze: document.getElementById('viewGaze'),
    viewCommit: document.getElementById('viewCommit'),
    viewCooldown: document.getElementById('viewCooldown'),

    langToggleBtn: document.getElementById('langToggleBtn'),
    cooldownLangToggleBtn: document.getElementById('cooldownLangToggleBtn'),

    pwaHeaderBtn: document.getElementById('pwaHeaderBtn'),
    pwaIosBtn: document.getElementById('pwaIosBtn'),
    pwaAndroidBtn: document.getElementById('pwaAndroidBtn'),
    pwaInstalledBadge: document.getElementById('pwaInstalledBadge'),
    pwaModal: document.getElementById('pwaModal'),
    pwaModalCloseBtn: document.getElementById('pwaModalCloseBtn'),
    pwaTabIos: document.getElementById('pwaTabIos'),
    pwaTabAndroid: document.getElementById('pwaTabAndroid'),
    pwaPanelIos: document.getElementById('pwaPanelIos'),
    pwaPanelAndroid: document.getElementById('pwaPanelAndroid'),
    pwaNativeInstallBtn: document.getElementById('pwaNativeInstallBtn'),

    startBtn: document.getElementById('startBtn'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    soundProfilePicker: document.getElementById('soundProfilePicker'),
    soundProfilePills: Array.from(document.querySelectorAll('#soundProfilePicker .sound-pill')),
    audioHintText: document.getElementById('audioHintText'),
    historySummary: document.getElementById('historySummary'),

    breathHalo: document.getElementById('breathHalo'),
    breathRing: document.getElementById('breathRing'),
    breathInstruction: document.getElementById('breathInstruction'),
    cycleDots: Array.from(document.querySelectorAll('#cycleDots .cycle-dot')),

    gazeInstruction: document.getElementById('gazeInstruction'),

    commitForm: document.getElementById('commitForm'),
    taskInput: document.getElementById('taskInput'),
    commitTimerFill: document.getElementById('commitTimerFill'),

    activeTaskDisplay: document.getElementById('activeTaskDisplay'),
    cooldownTimeInline: document.getElementById('cooldownTimeInline'),
    cooldownTimeButton: document.getElementById('cooldownTimeButton'),
    cooldownStats: document.getElementById('cooldownStats'),
    resetLinkBtn: document.getElementById('resetLinkBtn'),
    resetConfirmBox: document.getElementById('resetConfirmBox'),
    resetCancelBtn: document.getElementById('resetCancelBtn'),
    resetConfirmBtn: document.getElementById('resetConfirmBtn')
  };

  let currentState = STATES.IDLE;
  let storedData = Storage.load();
  let ritualStartTs = 0;
  let rafId = null;
  let cooldownIntervalId = null;
  let wakeLockSentinel = null;
  let lastBreathCue = '';
  let lastCycleIndex = -1;
  let gazeHintHidden = false;
  let hoveredPill = null;
  let previewDebounceId = null;
  let deferredInstallPrompt = null;

  function easeOutSine(t) {
    return Math.sin((t * Math.PI) / 2);
  }

  function easeInOutSine(t) {
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function applyLanguage(lang) {
    const resolved = I18n.setLang(lang);
    I18n.applyToDOM(document);

    document.querySelectorAll('[data-lang-opt]').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-lang-opt') === resolved);
    });

    renderAudioControls();
    renderIdleHistory();
    renderCooldownStats();
    updateDocumentTitle();
  }

  function toggleLanguage() {
    const nextLang = I18n.getLang() === 'tr' ? 'en' : 'tr';
    storedData = Storage.setLang(nextLang);
    applyLanguage(nextLang);
  }

  function updateDocumentTitle() {
    if (currentState === STATES.IDLE) {
      document.title = I18n.t('titleIdle');
    } else if (currentState === STATES.STEP_1_BREATH) {
      document.title = I18n.t('titleBreath');
    } else if (currentState === STATES.STEP_2_GAZE) {
      document.title = I18n.t('titleGaze');
    } else if (currentState === STATES.STEP_3_COMMIT) {
      document.title = I18n.t('titleCommit');
    } else if (currentState === STATES.COMPLETED_COOLDOWN) {
      const remainingMs = Storage.getCooldownRemainingMs(storedData);
      document.title = I18n.t('titleLocked', { time: Storage.formatMMSS(remainingMs) });
    }
  }

  function isStandalonePwa() {
    return (
      (global.matchMedia && global.matchMedia('(display-mode: standalone)').matches) ||
      global.navigator.standalone === true
    );
  }

  function detectDefaultPwaPlatform() {
    const ua = (global.navigator && global.navigator.userAgent) || '';
    const isIos = /iPad|iPhone|iPod/.test(ua) || (global.navigator.platform === 'MacIntel' && global.navigator.maxTouchPoints > 1);
    return isIos ? 'ios' : 'android';
  }

  function selectPwaTab(platform) {
    const isIos = platform === 'ios';
    if (dom.pwaTabIos) {
      dom.pwaTabIos.classList.toggle('is-active', isIos);
      dom.pwaTabIos.setAttribute('aria-selected', String(isIos));
    }
    if (dom.pwaTabAndroid) {
      dom.pwaTabAndroid.classList.toggle('is-active', !isIos);
      dom.pwaTabAndroid.setAttribute('aria-selected', String(!isIos));
    }
    if (dom.pwaPanelIos) dom.pwaPanelIos.hidden = !isIos;
    if (dom.pwaPanelAndroid) dom.pwaPanelAndroid.hidden = isIos;
    if (dom.pwaNativeInstallBtn) {
      dom.pwaNativeInstallBtn.hidden = isIos || !deferredInstallPrompt;
    }
  }

  function openPwaModal(platform) {
    if (!dom.pwaModal) return;
    stopPillPreview();
    selectPwaTab(platform || detectDefaultPwaPlatform());
    dom.pwaModal.hidden = false;
    if (dom.pwaModalCloseBtn) dom.pwaModalCloseBtn.focus();
  }

  function closePwaModal() {
    if (!dom.pwaModal) return;
    dom.pwaModal.hidden = true;
  }

  function isPwaModalOpen() {
    return Boolean(dom.pwaModal && !dom.pwaModal.hidden);
  }

  function updatePwaInstalledUI() {
    const installed = isStandalonePwa();
    if (dom.pwaInstalledBadge) {
      dom.pwaInstalledBadge.hidden = !installed;
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const protocol = global.location && global.location.protocol;
    if (protocol !== 'https:' && protocol !== 'http:') return;
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  async function acquireWakeLock() {
    if (!('wakeLock' in navigator) || !navigator.wakeLock) return;
    try {
      if (wakeLockSentinel) return;
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => {
        wakeLockSentinel = null;
      });
    } catch (_) {}
  }

  async function releaseWakeLock() {
    if (!wakeLockSentinel) return;
    try {
      await wakeLockSentinel.release();
    } catch (_) {
    } finally {
      wakeLockSentinel = null;
    }
  }

  function isRitualActive() {
    return (
      currentState === STATES.STEP_1_BREATH ||
      currentState === STATES.STEP_2_GAZE ||
      currentState === STATES.STEP_3_COMMIT
    );
  }

  function showOnlyView(state) {
    currentState = state;
    dom.body.setAttribute('data-state', state);

    dom.viewIdle.hidden = state !== STATES.IDLE;
    dom.viewBreath.hidden = state !== STATES.STEP_1_BREATH;
    dom.viewGaze.hidden = state !== STATES.STEP_2_GAZE;
    dom.viewCommit.hidden = state !== STATES.STEP_3_COMMIT;
    dom.viewCooldown.hidden = state !== STATES.COMPLETED_COOLDOWN;

    dom.abortBtn.hidden = !isRitualActive();

    if (state === STATES.IDLE) {
      dom.progressFill.style.width = '0%';
    }
    updateDocumentTitle();
  }

  function renderAudioControls() {
    const enabled = storedData.soundEnabled;
    const profile = storedData.selectedSoundProfile || 'deep_focus';

    AudioEngine.setEnabled(enabled);
    AudioEngine.setProfile(profile);

    dom.soundToggleBtn.setAttribute('aria-pressed', String(enabled));
    dom.soundToggleBtn.setAttribute(
      'aria-label',
      enabled ? I18n.t('soundMuteAria') : I18n.t('soundUnmuteAria')
    );

    if (dom.soundProfilePicker) {
      dom.soundProfilePicker.classList.toggle('is-muted', !enabled);
    }

    dom.soundProfilePills.forEach((pill) => {
      const isSelected = pill.getAttribute('data-profile') === profile;
      pill.classList.toggle('is-active', isSelected);
      pill.setAttribute('aria-checked', String(isSelected));
    });

    dom.audioHintText.textContent = enabled
      ? AudioEngine.getProfileLabel(profile)
      : I18n.t('hint_muted');
  }

  function clearPreviewUI() {
    dom.soundProfilePills.forEach((p) => p.classList.remove('is-previewing'));
    if (dom.audioHintText) {
      const enabled = storedData.soundEnabled;
      const profile = storedData.selectedSoundProfile || 'deep_focus';
      dom.audioHintText.textContent = enabled
        ? AudioEngine.getProfileLabel(profile)
        : I18n.t('hint_muted');
    }
  }

  function schedulePillPreview(pill, immediate) {
    if (!pill || currentState !== STATES.IDLE) return;
    hoveredPill = pill;

    if (previewDebounceId !== null) {
      global.clearTimeout(previewDebounceId);
      previewDebounceId = null;
    }

    const profile = pill.getAttribute('data-profile');
    if (!profile) return;

    if (storedData.soundEnabled && dom.audioHintText) {
      dom.audioHintText.textContent = AudioEngine.getProfileLabel(profile);
    }

    if (!storedData.soundEnabled) return;

    const run = async () => {
      previewDebounceId = null;
      if (hoveredPill !== pill || currentState !== STATES.IDLE || !storedData.soundEnabled) return;

      const isPlaying = await AudioEngine.startPreview(profile);
      if (isPlaying && hoveredPill === pill && currentState === STATES.IDLE && storedData.soundEnabled) {
        dom.soundProfilePills.forEach((p) => p.classList.toggle('is-previewing', p === pill));
      } else {
        pill.classList.remove('is-previewing');
      }
    };

    if (immediate) {
      run();
    } else {
      previewDebounceId = global.setTimeout(run, 65);
    }
  }

  function stopPillPreview() {
    if (previewDebounceId !== null) {
      global.clearTimeout(previewDebounceId);
      previewDebounceId = null;
    }
    hoveredPill = null;
    AudioEngine.stopPreview();
    clearPreviewUI();
  }

  function renderIdleHistory() {
    const hasHistory = storedData.totalSessions > 0 || Boolean(storedData.lastTask);
    if (!hasHistory) {
      dom.historySummary.hidden = true;
      dom.historySummary.textContent = '';
      return;
    }

    dom.historySummary.hidden = false;
    dom.historySummary.textContent = '';

    const taskLabel = storedData.lastTask || I18n.t('defaultTaskFallback');
    const prefix = document.createTextNode(`${I18n.t('historyLastTarget')} `);
    const strongTask = document.createElement('strong');
    strongTask.textContent = taskLabel;
    const suffix = document.createTextNode(
      ` • ${I18n.t('historyTotal')} ${storedData.totalSessions}`
    );

    dom.historySummary.appendChild(prefix);
    dom.historySummary.appendChild(strongTask);
    dom.historySummary.appendChild(suffix);

    if (storedData.streak && storedData.streak > 1) {
      const streakNode = document.createTextNode(
        ` • ${I18n.t('historyStreak', { count: storedData.streak })}`
      );
      dom.historySummary.appendChild(streakNode);
    }
  }

  function renderCooldownStats() {
    if (!dom.cooldownStats) return;
    const statsParts = [`${I18n.t('historyTotal')} ${storedData.totalSessions}`];
    if (storedData.streak && storedData.streak > 1) {
      statsParts.push(I18n.t('historyStreak', { count: storedData.streak }));
    }
    dom.cooldownStats.textContent = statsParts.join(' • ');
  }

  function startRitual() {
    stopPillPreview();

    storedData = Storage.load();
    if (Storage.getCooldownRemainingMs(storedData) > 0) {
      enterCooldownState();
      return;
    }

    AudioEngine.setEnabled(storedData.soundEnabled);
    AudioEngine.setProfile(storedData.selectedSoundProfile);
    AudioEngine.startBreathPhase();

    acquireWakeLock();

    ritualStartTs = performance.now();
    lastBreathCue = '';
    lastCycleIndex = -1;
    gazeHintHidden = false;
    dom.gazeInstruction.classList.remove('is-hidden');
    dom.taskInput.value = '';
    dom.commitTimerFill.style.transform = 'scaleX(1)';
    global.scrollTo({ top: 0, behavior: 'instant' });

    showOnlyView(STATES.STEP_1_BREATH);
    updateBreathFrame(0);

    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tickRitual);
  }

  function tickRitual(now) {
    if (!isRitualActive()) return;

    const elapsed = now - ritualStartTs;
    const totalProgress = clamp01(elapsed / TOTAL_RITUAL_MS);
    dom.progressFill.style.width = `${(totalProgress * 100).toFixed(3)}%`;

    if (elapsed < STEP_1_MS) {
      updateBreathFrame(elapsed);
      rafId = requestAnimationFrame(tickRitual);
      return;
    }

    if (elapsed < STEP_1_MS + STEP_2_MS) {
      if (currentState !== STATES.STEP_2_GAZE) {
        enterGazeStep();
      }
      const gazeElapsed = elapsed - STEP_1_MS;
      if (!gazeHintHidden && gazeElapsed >= GAZE_HINT_MS) {
        gazeHintHidden = true;
        dom.gazeInstruction.classList.add('is-hidden');
      }
      rafId = requestAnimationFrame(tickRitual);
      return;
    }

    if (elapsed < TOTAL_RITUAL_MS) {
      if (currentState !== STATES.STEP_3_COMMIT) {
        enterCommitStep();
      }
      const commitElapsed = elapsed - (STEP_1_MS + STEP_2_MS);
      const remainingRatio = clamp01(1 - commitElapsed / STEP_3_MS);
      dom.commitTimerFill.style.transform = `scaleX(${remainingRatio.toFixed(4)})`;
      rafId = requestAnimationFrame(tickRitual);
      return;
    }

    completeRitual(dom.taskInput.value);
  }

  function updateBreathFrame(elapsedMs) {
    const cycleIndex = Math.min(2, Math.floor(elapsedMs / BREATH_CYCLE_MS));
    const cycleTimeSec = (elapsedMs % BREATH_CYCLE_MS) / 1000;

    let scale = 0.55;
    let cueText = '';

    if (cycleTimeSec < 3.0) {
      const t = easeOutSine(cycleTimeSec / 3.0);
      scale = 0.55 + (0.88 - 0.55) * t;
      cueText = I18n.t('breathInhale1');
    } else if (cycleTimeSec < 4.0) {
      const t = easeOutSine((cycleTimeSec - 3.0) / 1.0);
      scale = 0.88 + (1.0 - 0.88) * t;
      cueText = I18n.t('breathInhale2');
    } else {
      const t = easeInOutSine((cycleTimeSec - 4.0) / 6.0);
      scale = 1.0 - (1.0 - 0.55) * t;
      cueText = I18n.t('breathExhale');
    }

    const haloScale = scale * 1.12;
    const haloOpacity = 0.35 + ((scale - 0.55) / 0.45) * 0.65;

    dom.breathRing.style.transform = `scale(${scale.toFixed(4)})`;
    dom.breathHalo.style.transform = `scale(${haloScale.toFixed(4)})`;
    dom.breathHalo.style.opacity = haloOpacity.toFixed(3);

    if (cueText !== lastBreathCue) {
      lastBreathCue = cueText;
      dom.breathInstruction.textContent = cueText;
    }

    if (cycleIndex !== lastCycleIndex) {
      lastCycleIndex = cycleIndex;
      dom.cycleDots.forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx === cycleIndex);
        dot.classList.toggle('is-done', idx < cycleIndex);
      });
    }
  }

  function enterGazeStep() {
    showOnlyView(STATES.STEP_2_GAZE);
    gazeHintHidden = false;
    dom.gazeInstruction.classList.remove('is-hidden');
    AudioEngine.startGazeBinaural();
  }

  function enterCommitStep() {
    showOnlyView(STATES.STEP_3_COMMIT);
    global.setTimeout(() => {
      if (currentState === STATES.STEP_3_COMMIT) {
        try {
          dom.taskInput.focus({ preventScroll: true });
        } catch (_) {
          dom.taskInput.focus();
        }
      }
    }, 30);
  }

  function completeRitual(rawTask) {
    if (!isRitualActive()) return;

    cancelAnimationFrame(rafId);
    rafId = null;
    dom.progressFill.style.width = '100%';

    storedData = Storage.recordCompletion(rawTask, I18n.t('defaultTaskFallback'));

    AudioEngine.completeAndChime();
    releaseWakeLock();

    enterCooldownState();
  }

  function abortRitual() {
    if (!isRitualActive()) return;

    cancelAnimationFrame(rafId);
    rafId = null;

    AudioEngine.stopImmediate();
    releaseWakeLock();

    enterIdleState();
  }

  function enterIdleState() {
    stopCooldownTimer();
    storedData = Storage.load();
    renderAudioControls();
    renderIdleHistory();
    showOnlyView(STATES.IDLE);
  }

  function enterCooldownState() {
    stopCooldownTimer();
    storedData = Storage.load();

    const remainingMs = Storage.getCooldownRemainingMs(storedData);
    if (remainingMs <= 0) {
      enterIdleState();
      return;
    }

    dom.activeTaskDisplay.textContent = storedData.lastTask || I18n.t('defaultTaskFallback');
    dom.resetConfirmBox.hidden = true;
    dom.resetLinkBtn.hidden = false;
    renderCooldownStats();

    showOnlyView(STATES.COMPLETED_COOLDOWN);
    updateCooldownDisplay();

    cooldownIntervalId = global.setInterval(updateCooldownDisplay, 250);
  }

  function updateCooldownDisplay() {
    const remainingMs = Storage.getCooldownRemainingMs(storedData);
    if (remainingMs <= 0) {
      enterIdleState();
      return;
    }

    const formatted = Storage.formatMMSS(remainingMs);
    dom.cooldownTimeInline.textContent = formatted;
    dom.cooldownTimeButton.textContent = formatted;
    document.title = I18n.t('titleLocked', { time: formatted });
  }

  function stopCooldownTimer() {
    if (cooldownIntervalId !== null) {
      global.clearInterval(cooldownIntervalId);
      cooldownIntervalId = null;
    }
  }

  function bindEvents() {
    dom.startBtn.addEventListener('touchstart', () => {
      if (storedData.soundEnabled) {
        AudioEngine.unlock();
      }
    }, { passive: true });

    dom.startBtn.addEventListener('click', () => {
      startRitual();
    });

    if (dom.langToggleBtn) {
      dom.langToggleBtn.addEventListener('click', toggleLanguage);
    }
    if (dom.cooldownLangToggleBtn) {
      dom.cooldownLangToggleBtn.addEventListener('click', toggleLanguage);
    }

    if (dom.pwaHeaderBtn) {
      dom.pwaHeaderBtn.addEventListener('click', () => openPwaModal());
    }
    if (dom.pwaIosBtn) {
      dom.pwaIosBtn.addEventListener('click', () => openPwaModal('ios'));
    }
    if (dom.pwaAndroidBtn) {
      dom.pwaAndroidBtn.addEventListener('click', async () => {
        if (deferredInstallPrompt) {
          try {
            deferredInstallPrompt.prompt();
            await deferredInstallPrompt.userChoice;
          } catch (_) {}
          deferredInstallPrompt = null;
          if (dom.pwaNativeInstallBtn) dom.pwaNativeInstallBtn.hidden = true;
        } else {
          openPwaModal('android');
        }
      });
    }
    if (dom.pwaTabIos) {
      dom.pwaTabIos.addEventListener('click', () => selectPwaTab('ios'));
    }
    if (dom.pwaTabAndroid) {
      dom.pwaTabAndroid.addEventListener('click', () => selectPwaTab('android'));
    }
    if (dom.pwaNativeInstallBtn) {
      dom.pwaNativeInstallBtn.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        try {
          deferredInstallPrompt.prompt();
          const choice = await deferredInstallPrompt.userChoice;
          if (choice && choice.outcome === 'accepted') {
            closePwaModal();
          }
        } catch (_) {}
        deferredInstallPrompt = null;
        dom.pwaNativeInstallBtn.hidden = true;
      });
    }
    if (dom.pwaModalCloseBtn) {
      dom.pwaModalCloseBtn.addEventListener('click', closePwaModal);
    }
    if (dom.pwaModal) {
      dom.pwaModal.addEventListener('click', (e) => {
        if (e.target === dom.pwaModal) closePwaModal();
      });
    }

    global.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (dom.pwaNativeInstallBtn && dom.pwaPanelAndroid && !dom.pwaPanelAndroid.hidden) {
        dom.pwaNativeInstallBtn.hidden = false;
      }
    });

    global.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      if (dom.pwaNativeInstallBtn) dom.pwaNativeInstallBtn.hidden = true;
      if (dom.pwaInstalledBadge) dom.pwaInstalledBadge.hidden = false;
      closePwaModal();
    });

    dom.soundToggleBtn.addEventListener('click', () => {
      storedData = Storage.setSoundEnabled(!storedData.soundEnabled);
      if (!storedData.soundEnabled) {
        stopPillPreview();
      }
      renderAudioControls();
    });

    dom.soundProfilePills.forEach((pill) => {
      pill.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        schedulePillPreview(pill, false);
      });

      pill.addEventListener('pointerleave', () => {
        if (hoveredPill === pill) {
          stopPillPreview();
        }
      });

      pill.addEventListener('click', () => {
        const nextProfile = pill.getAttribute('data-profile');
        if (!nextProfile) return;
        AudioEngine.stopImmediate();
        storedData = Storage.setSoundProfile(nextProfile);
        if (!storedData.soundEnabled) {
          storedData = Storage.setSoundEnabled(true);
        }
        renderAudioControls();
        if (hoveredPill === pill) {
          schedulePillPreview(pill, true);
        }
      });
    });

    const unlockOnFirstGesture = () => {
      if (storedData.soundEnabled) {
        AudioEngine.unlock().then(() => {
          if (hoveredPill && currentState === STATES.IDLE && !hoveredPill.classList.contains('is-previewing')) {
            schedulePillPreview(hoveredPill, true);
          }
        });
      }
    };
    document.addEventListener('pointerdown', unlockOnFirstGesture, { once: true, passive: true });
    document.addEventListener('keydown', unlockOnFirstGesture, { once: true, passive: true });

    global.addEventListener('blur', () => {
      stopPillPreview();
    });

    dom.abortBtn.addEventListener('click', () => {
      abortRitual();
    });

    dom.commitForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (currentState === STATES.STEP_3_COMMIT) {
        completeRitual(dom.taskInput.value);
      }
    });

    dom.resetLinkBtn.addEventListener('click', () => {
      dom.resetLinkBtn.hidden = true;
      dom.resetConfirmBox.hidden = false;
      dom.resetCancelBtn.focus();
    });

    dom.resetCancelBtn.addEventListener('click', () => {
      dom.resetConfirmBox.hidden = true;
      dom.resetLinkBtn.hidden = false;
      dom.resetLinkBtn.focus();
    });

    dom.resetConfirmBtn.addEventListener('click', () => {
      storedData = Storage.clearCooldown();
      enterIdleState();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (isPwaModalOpen()) {
          e.preventDefault();
          closePwaModal();
        } else if (isRitualActive()) {
          e.preventDefault();
          abortRitual();
        } else if (currentState === STATES.COMPLETED_COOLDOWN && !dom.resetConfirmBox.hidden) {
          e.preventDefault();
          dom.resetConfirmBox.hidden = true;
          dom.resetLinkBtn.hidden = false;
        }
        return;
      }

      if (isPwaModalOpen()) return;

      if (currentState === STATES.IDLE && (e.key === ' ' || e.key === 'Enter')) {
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        const isInteractiveControl =
          activeTag === 'SELECT' ||
          activeTag === 'INPUT' ||
          activeTag === 'TEXTAREA' ||
          activeTag === 'A' ||
          (activeTag === 'BUTTON' && document.activeElement !== dom.startBtn);

        if (isInteractiveControl) return;
        if (document.activeElement === dom.startBtn) return;

        e.preventDefault();
        startRitual();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        stopPillPreview();
      } else if (document.visibilityState === 'visible' && isRitualActive()) {
        acquireWakeLock();
      }
    });

    if (global.visualViewport) {
      const syncViewportHeight = () => {
        if (currentState === STATES.STEP_3_COMMIT) {
          dom.viewCommit.style.height = `${global.visualViewport.height}px`;
        } else {
          dom.viewCommit.style.height = '';
        }
      };
      global.visualViewport.addEventListener('resize', syncViewportHeight);
    }

    global.addEventListener('storage', (e) => {
      if (e.key !== Storage.STORAGE_KEY) return;
      if (isRitualActive()) return;
      storedData = Storage.load();
      applyLanguage(I18n.resolveLang(storedData.lang));
      if (Storage.getCooldownRemainingMs(storedData) > 0) {
        enterCooldownState();
      } else {
        enterIdleState();
      }
    });
  }

  function init() {
    bindEvents();
    applyLanguage(I18n.resolveLang(storedData.lang));
    updatePwaInstalledUI();
    registerServiceWorker();

    if (Storage.getCooldownRemainingMs(storedData) > 0) {
      enterCooldownState();
    } else {
      enterIdleState();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
