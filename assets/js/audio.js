(function (global) {
  'use strict';

  const VALID_PROFILES = [
    'deep_focus',
    'ambient_pad',
    'night_rain',
    'alpha_wind',
    'fireplace_beta'
  ];

  const C_MINOR_PENTATONIC = [
    130.81, 155.56, 174.61, 196.00, 233.08, 261.63, 311.13, 392.00
  ];

  const FALLBACK_HINTS = {
    deep_focus: 'Brown Noise + 40 Hz Gama Binaural • Derin odak (Kulaklık önerilir)',
    ambient_pad: 'Generatif C Minör Pentatonik Pad • Enstrümantal ambient',
    night_rain: 'Gece Yağmuru + 40 Hz Gama Binaural • Yumuşak yağış dokusu',
    alpha_wind: 'Pembe Gürültü + 10 Hz Alfa Binaural • Okuma ve dil öğrenme',
    fireplace_beta: 'Şömine Çıtırtısı + 14 Hz Beta Binaural • Analitik çalışma ve kodlama'
  };

  class FocusAudioEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.profile = 'deep_focus';
      this.activeSession = null;
      this.sessionToken = 0;
      this.previewSession = null;
      this.previewToken = 0;
      this.previewProfile = null;
      this.brownBuffer = null;
      this.pinkBuffer = null;
      this.crackleBuffer = null;
    }

    normalizeProfile(profile) {
      if (VALID_PROFILES.includes(profile)) return profile;
      if (profile === 'binaural_brown' || profile === 'pure_binaural') return 'deep_focus';
      if (profile === 'ambient_drone') return 'ambient_pad';
      return 'deep_focus';
    }

    setEnabled(enabled) {
      this.enabled = Boolean(enabled);
      if (!this.enabled) {
        this.stopPreview();
        this.stopImmediate();
      }
    }

    setProfile(profile) {
      const normalized = this.normalizeProfile(profile);
      if (normalized !== this.profile) {
        this.stopImmediate();
        this.profile = normalized;
      }
    }

    getProfileLabel(profile) {
      const key = this.normalizeProfile(profile || this.profile);
      if (global.FocusI18n) {
        return global.FocusI18n.t(`hint_${key}`);
      }
      return FALLBACK_HINTS[key] || FALLBACK_HINTS.deep_focus;
    }

    async unlock() {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }

      if (this.ctx.state === 'suspended') {
        try {
          await this.ctx.resume();
        } catch (_) {}
      }

      return true;
    }

    crossfadeLoop(output, length, sampleRate) {
      const fadeSamples = Math.min(Math.floor(sampleRate * 0.15), Math.floor(length / 4));
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        const tailIdx = length - fadeSamples + i;
        output[tailIdx] = output[tailIdx] * (1 - t) + output[i] * t;
      }
    }

    createBrownNoiseBuffer(ctx) {
      if (this.brownBuffer && this.brownBuffer.sampleRate === ctx.sampleRate) {
        return this.brownBuffer;
      }

      const length = ctx.sampleRate * 6;
      const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

      for (let ch = 0; ch < 2; ch++) {
        const output = buffer.getChannelData(ch);
        let lastOut = 0.0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.02 * white) / 1.02;
          output[i] = lastOut * 3.2;
        }
        this.crossfadeLoop(output, length, ctx.sampleRate);
      }

      this.brownBuffer = buffer;
      return buffer;
    }

    createPinkNoiseBuffer(ctx) {
      if (this.pinkBuffer && this.pinkBuffer.sampleRate === ctx.sampleRate) {
        return this.pinkBuffer;
      }

      const length = ctx.sampleRate * 6;
      const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

      for (let ch = 0; ch < 2; ch++) {
        const output = buffer.getChannelData(ch);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
          b6 = white * 0.115926;
        }
        this.crossfadeLoop(output, length, ctx.sampleRate);
      }

      this.pinkBuffer = buffer;
      return buffer;
    }

    createCrackleBuffer(ctx) {
      if (this.crackleBuffer && this.crackleBuffer.sampleRate === ctx.sampleRate) {
        return this.crackleBuffer;
      }

      const durationSec = 8;
      const sampleRate = ctx.sampleRate;
      const length = sampleRate * durationSec;
      const buffer = ctx.createBuffer(2, length, sampleRate);

      for (let ch = 0; ch < 2; ch++) {
        const output = buffer.getChannelData(ch);
        let i = 0;
        while (i < length) {
          if (Math.random() > 0.998) {
            const burstMs = 1 + Math.random() * 2;
            const burstSamples = Math.max(1, Math.floor((burstMs / 1000) * sampleRate));
            const peakAmp = 0.25 + Math.random() * 0.65;
            for (let j = 0; j < burstSamples && i + j < length; j++) {
              const decay = 1 - j / burstSamples;
              output[i + j] = (Math.random() * 2 - 1) * peakAmp * decay * decay;
            }
            i += burstSamples + Math.floor(sampleRate * (0.015 + Math.random() * 0.08));
          } else {
            i++;
          }
        }
      }

      this.crackleBuffer = buffer;
      return buffer;
    }

    createSession(ctx, fadeInSec) {
      const now = ctx.currentTime;
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.linearRampToValueAtTime(1.0, now + (fadeInSec || 1.4));
      masterGain.connect(ctx.destination);

      return {
        masterGain,
        sources: new Set(),
        nodes: new Set([masterGain]),
        intervals: [],
        timeouts: [],
        binauralStarted: false,
        disposed: false
      };
    }

    addBrownLayer(ctx, session, targetGain, cutoffHz, fadeInSec) {
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.createBrownNoiseBuffer(ctx);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoffHz || 400, now);
      filter.Q.setValueAtTime(0.7, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(targetGain, now + (fadeInSec || 2.0));

      src.connect(filter);
      filter.connect(gain);
      gain.connect(session.masterGain);
      src.start(now);

      session.sources.add(src);
      session.nodes.add(filter);
      session.nodes.add(gain);
    }

    buildAmbientPadLayer(ctx, session) {
      const now = ctx.currentTime;

      const padBus = ctx.createGain();
      padBus.gain.setValueAtTime(0.0001, now);
      padBus.gain.linearRampToValueAtTime(0.55, now + 1.8);

      const lpFilter = ctx.createBiquadFilter();
      lpFilter.type = 'lowpass';
      lpFilter.frequency.setValueAtTime(600, now);
      lpFilter.Q.setValueAtTime(0.8, now);

      const delay = ctx.createDelay(2.0);
      delay.delayTime.setValueAtTime(0.65, now);

      const feedbackGain = ctx.createGain();
      feedbackGain.gain.setValueAtTime(0.4, now);

      const wetGain = ctx.createGain();
      wetGain.gain.setValueAtTime(0.48, now);

      padBus.connect(lpFilter);
      lpFilter.connect(session.masterGain);

      lpFilter.connect(delay);
      delay.connect(feedbackGain);
      feedbackGain.connect(delay);
      delay.connect(wetGain);
      wetGain.connect(session.masterGain);

      session.nodes.add(padBus);
      session.nodes.add(lpFilter);
      session.nodes.add(delay);
      session.nodes.add(feedbackGain);
      session.nodes.add(wetGain);

      let lastIndex = -1;

      const triggerNote = () => {
        if (session.disposed || !this.ctx) return;
        if (this.activeSession !== session && this.previewSession !== session) return;

        let idx = Math.floor(Math.random() * C_MINOR_PENTATONIC.length);
        if (idx === lastIndex) {
          idx = (idx + 1 + Math.floor(Math.random() * (C_MINOR_PENTATONIC.length - 1))) % C_MINOR_PENTATONIC.length;
        }
        lastIndex = idx;

        const freq = C_MINOR_PENTATONIC[idx];
        const t0 = ctx.currentTime;
        const attackSec = 2.0;
        const releaseSec = 5.0;
        const totalSec = attackSec + releaseSec;

        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);

        const noteGain = ctx.createGain();
        noteGain.gain.setValueAtTime(0.0001, t0);
        noteGain.gain.linearRampToValueAtTime(0.11, t0 + attackSec);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, t0 + totalSec);

        osc.connect(noteGain);
        noteGain.connect(padBus);

        session.sources.add(osc);
        session.nodes.add(noteGain);

        osc.onended = () => {
          try { osc.disconnect(); } catch (_) {}
          try { noteGain.disconnect(); } catch (_) {}
          session.sources.delete(osc);
          session.nodes.delete(noteGain);
        };

        osc.start(t0);
        osc.stop(t0 + totalSec + 0.08);
      };

      triggerNote();
      const intervalId = global.setInterval(triggerNote, 3500);
      session.intervals.push(intervalId);
    }

    buildNightRainLayer(ctx, session) {
      const now = ctx.currentTime;
      this.addBrownLayer(ctx, session, 0.13, 380);

      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = this.createPinkNoiseBuffer(ctx);
      rainSrc.loop = true;

      const rainBand = ctx.createBiquadFilter();
      rainBand.type = 'bandpass';
      rainBand.frequency.setValueAtTime(1450, now);
      rainBand.Q.setValueAtTime(0.55, now);

      const rainGain = ctx.createGain();
      rainGain.gain.setValueAtTime(0.0001, now);
      rainGain.gain.linearRampToValueAtTime(0.11, now + 2.4);

      const breezeLfo = ctx.createOscillator();
      const breezeDepth = ctx.createGain();
      breezeLfo.type = 'sine';
      breezeLfo.frequency.setValueAtTime(0.12, now);
      breezeDepth.gain.setValueAtTime(0.025, now);
      breezeLfo.connect(breezeDepth);
      breezeDepth.connect(rainGain.gain);
      breezeLfo.start(now);

      rainSrc.connect(rainBand);
      rainBand.connect(rainGain);
      rainGain.connect(session.masterGain);
      rainSrc.start(now);

      session.sources.add(rainSrc);
      session.sources.add(breezeLfo);
      session.nodes.add(rainBand);
      session.nodes.add(rainGain);
      session.nodes.add(breezeDepth);
    }

    buildAlphaWindLayer(ctx, session) {
      const now = ctx.currentTime;
      const pinkSrc = ctx.createBufferSource();
      pinkSrc.buffer = this.createPinkNoiseBuffer(ctx);
      pinkSrc.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.setValueAtTime(1400, now);
      windFilter.Q.setValueAtTime(0.65, now);

      const windLfo = ctx.createOscillator();
      const windLfoDepth = ctx.createGain();
      windLfo.type = 'sine';
      windLfo.frequency.setValueAtTime(0.09, now);
      windLfoDepth.gain.setValueAtTime(420, now);
      windLfo.connect(windLfoDepth);
      windLfoDepth.connect(windFilter.frequency);
      windLfo.start(now);

      const pinkGain = ctx.createGain();
      pinkGain.gain.setValueAtTime(0.0001, now);
      pinkGain.gain.linearRampToValueAtTime(0.16, now + 2.2);

      pinkSrc.connect(windFilter);
      windFilter.connect(pinkGain);
      pinkGain.connect(session.masterGain);
      pinkSrc.start(now);

      session.sources.add(pinkSrc);
      session.sources.add(windLfo);
      session.nodes.add(windFilter);
      session.nodes.add(windLfoDepth);
      session.nodes.add(pinkGain);
    }

    buildFireplaceLayer(ctx, session) {
      const now = ctx.currentTime;
      this.addBrownLayer(ctx, session, 0.1, 300);

      const crackleSrc = ctx.createBufferSource();
      crackleSrc.buffer = this.createCrackleBuffer(ctx);
      crackleSrc.loop = true;

      const crackleFilter = ctx.createBiquadFilter();
      crackleFilter.type = 'bandpass';
      crackleFilter.frequency.setValueAtTime(1500, now);
      crackleFilter.Q.setValueAtTime(1.3, now);

      const crackleGain = ctx.createGain();
      crackleGain.gain.setValueAtTime(0.0001, now);
      crackleGain.gain.linearRampToValueAtTime(0.32, now + 2.0);

      crackleSrc.connect(crackleFilter);
      crackleFilter.connect(crackleGain);
      crackleGain.connect(session.masterGain);
      crackleSrc.start(now);

      session.sources.add(crackleSrc);
      session.nodes.add(crackleFilter);
      session.nodes.add(crackleGain);
    }

    attachProfileBase(ctx, session, profile, fastMode) {
      const fade = fastMode ? 0.35 : undefined;
      switch (profile) {
        case 'ambient_pad':
          this.buildAmbientPadLayer(ctx, session);
          break;
        case 'night_rain':
          this.buildNightRainLayer(ctx, session);
          break;
        case 'alpha_wind':
          this.buildAlphaWindLayer(ctx, session);
          break;
        case 'fireplace_beta':
          this.buildFireplaceLayer(ctx, session);
          break;
        case 'deep_focus':
        default:
          this.addBrownLayer(ctx, session, 0.16, 400, fade);
          break;
      }
    }

    attachBinauralLayer(ctx, session, profile, fadeInSec) {
      if (session.binauralStarted || session.disposed) return;
      session.binauralStarted = true;

      const now = ctx.currentTime;
      const leftFreq = 200;
      let rightFreq = 240;
      let targetGain = 0.06;

      if (profile === 'alpha_wind') {
        rightFreq = 210;
        targetGain = 0.058;
      } else if (profile === 'fireplace_beta') {
        rightFreq = 214;
        targetGain = 0.058;
      } else if (profile === 'ambient_pad') {
        rightFreq = 240;
        targetGain = 0.042;
      }

      const leftOsc = ctx.createOscillator();
      const rightOsc = ctx.createOscillator();
      leftOsc.type = 'sine';
      rightOsc.type = 'sine';
      leftOsc.frequency.setValueAtTime(leftFreq, now);
      rightOsc.frequency.setValueAtTime(rightFreq, now);

      const binauralGain = ctx.createGain();
      binauralGain.gain.setValueAtTime(0.0001, now);
      binauralGain.gain.linearRampToValueAtTime(targetGain, now + (fadeInSec || 2.6));

      if (typeof ctx.createStereoPanner === 'function') {
        const leftPan = ctx.createStereoPanner();
        const rightPan = ctx.createStereoPanner();
        leftPan.pan.setValueAtTime(-1, now);
        rightPan.pan.setValueAtTime(1, now);

        leftOsc.connect(leftPan);
        rightOsc.connect(rightPan);
        leftPan.connect(binauralGain);
        rightPan.connect(binauralGain);

        session.nodes.add(leftPan);
        session.nodes.add(rightPan);
      } else {
        const merger = ctx.createChannelMerger(2);
        leftOsc.connect(merger, 0, 0);
        rightOsc.connect(merger, 0, 1);
        merger.connect(binauralGain);
        session.nodes.add(merger);
      }

      binauralGain.connect(session.masterGain);
      leftOsc.start(now);
      rightOsc.start(now);

      session.sources.add(leftOsc);
      session.sources.add(rightOsc);
      session.nodes.add(binauralGain);
    }

    async startPreview(profile) {
      if (!this.enabled || this.activeSession) return false;
      const targetProfile = this.normalizeProfile(profile);

      if (this.previewSession && this.previewProfile === targetProfile && this.ctx && this.ctx.state === 'running') {
        return true;
      }

      this.stopPreview();
      const myToken = ++this.previewToken;

      const unlocked = await this.unlock();
      if (!unlocked || !this.ctx || this.ctx.state !== 'running') return false;
      if (!this.enabled || this.activeSession || myToken !== this.previewToken) return false;

      const ctx = this.ctx;
      const session = this.createSession(ctx, 0.3);
      this.previewSession = session;
      this.previewProfile = targetProfile;

      this.attachProfileBase(ctx, session, targetProfile, true);
      this.attachBinauralLayer(ctx, session, targetProfile, 0.45);

      return true;
    }

    stopPreview() {
      this.previewToken++;
      this.previewProfile = null;
      if (!this.previewSession) return;

      const session = this.previewSession;
      this.previewSession = null;
      this.clearSessionTimers(session);

      if (!this.ctx) {
        this.disposeSession(session);
        return;
      }

      const ctx = this.ctx;
      const now = ctx.currentTime;

      try {
        session.masterGain.gain.cancelScheduledValues(now);
        session.masterGain.gain.setValueAtTime(
          Math.max(0.0001, session.masterGain.gain.value),
          now
        );
        session.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      } catch (_) {}

      global.setTimeout(() => {
        this.disposeSession(session);
      }, 220);
    }

    async startBreathPhase() {
      this.stopPreview();
      this.stopImmediate();
      if (!this.enabled) return;

      const myToken = ++this.sessionToken;
      const unlocked = await this.unlock();
      if (!unlocked || !this.ctx || !this.enabled || myToken !== this.sessionToken) return;

      const ctx = this.ctx;
      const session = this.createSession(ctx, 1.4);
      this.activeSession = session;

      this.attachProfileBase(ctx, session, this.profile, false);
    }

    startGazeBinaural() {
      if (!this.enabled || !this.ctx || !this.activeSession) return;
      this.attachBinauralLayer(this.ctx, this.activeSession, this.profile, 2.6);
    }

    completeAndChime() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;

      if (this.activeSession) {
        const session = this.activeSession;
        this.activeSession = null;

        this.clearSessionTimers(session);

        try {
          session.masterGain.gain.cancelScheduledValues(now);
          session.masterGain.gain.setValueAtTime(
            Math.max(0.0001, session.masterGain.gain.value),
            now
          );
          session.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
        } catch (_) {}

        const disposeId = global.setTimeout(() => {
          this.disposeSession(session);
        }, 1600);
        session.timeouts.push(disposeId);
      }

      if (!this.enabled) return;

      const chimeStart = now + 1.45;
      const partials = [
        { freq: 587.33, gain: 0.075, decay: 2.5 },
        { freq: 880.0, gain: 0.032, decay: 2.0 },
        { freq: 1174.66, gain: 0.015, decay: 1.4 }
      ];

      partials.forEach((p, idx) => {
        const tStart = chimeStart + idx * 0.035;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(p.freq, tStart);

        g.gain.setValueAtTime(0.0001, tStart);
        g.gain.linearRampToValueAtTime(p.gain, tStart + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, tStart + p.decay);

        osc.connect(g);
        g.connect(ctx.destination);

        osc.onended = () => {
          try { osc.disconnect(); } catch (_) {}
          try { g.disconnect(); } catch (_) {}
        };

        osc.start(tStart);
        osc.stop(tStart + p.decay + 0.06);
      });
    }

    stopImmediate() {
      this.sessionToken++;
      if (!this.activeSession) return;

      const session = this.activeSession;
      this.activeSession = null;
      this.clearSessionTimers(session);

      if (!this.ctx) {
        this.disposeSession(session);
        return;
      }

      const ctx = this.ctx;
      const now = ctx.currentTime;

      try {
        session.masterGain.gain.cancelScheduledValues(now);
        session.masterGain.gain.setValueAtTime(
          Math.max(0.0001, session.masterGain.gain.value),
          now
        );
        session.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      } catch (_) {}

      global.setTimeout(() => {
        this.disposeSession(session);
      }, 240);
    }

    clearSessionTimers(session) {
      if (!session) return;
      session.intervals.forEach((id) => global.clearInterval(id));
      session.intervals = [];
      session.timeouts.forEach((id) => global.clearTimeout(id));
      session.timeouts = [];
    }

    disposeSession(session) {
      if (!session || session.disposed) return;
      session.disposed = true;
      this.clearSessionTimers(session);

      session.sources.forEach((src) => {
        try { src.onended = null; } catch (_) {}
        try { src.stop(); } catch (_) {}
        try { src.disconnect(); } catch (_) {}
      });
      session.sources.clear();

      session.nodes.forEach((node) => {
        try { node.disconnect(); } catch (_) {}
      });
      session.nodes.clear();
    }
  }

  global.FocusAudio = new FocusAudioEngine();
  global.FocusAudio.VALID_PROFILES = VALID_PROFILES;
  global.FocusAudio.C_MINOR_PENTATONIC = C_MINOR_PENTATONIC;
})(window);
