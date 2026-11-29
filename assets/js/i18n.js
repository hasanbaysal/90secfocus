(function (global) {
  'use strict';

  const DICT = {
    tr: {
      metaDescription: '90secfocus: Erteleme direncini kıran 90 saniyelik fizyolojik nefes, görsel sabitleme ve mikro taahhüt protokolü.',
      titleIdle: '90secfocus — 90 Saniyelik Odak Başlangıç Protokolü',
      titleBreath: '90secfocus • Fizyolojik Nefes',
      titleGaze: '90secfocus • Görsel Sabitleme',
      titleCommit: '90secfocus • Mikro Taahhüt',
      titleLocked: '90secfocus • Kilitli ({time})',

      abortLabel: 'İptal',
      abortAria: 'Ritüeli iptal et',
      soundSettingsAria: 'Ses ayarları',
      soundProfileLabel: 'Ses ortamı seçimi',
      soundProfileTitle: 'Telifsiz Web Audio ses ortamı',
      soundMuteAria: 'Sesi kapat',
      soundUnmuteAria: 'Sesi aç',
      soundToggleTitle: 'Sesi aç / kapat',
      langSwitchAria: 'Dili İngilizce yap',
      langSwitchTitle: 'Switch to English',

      profile_deep_focus: '40Hz Derin Odak',
      profile_ambient_pad: 'Ambient Pad',
      profile_night_rain: 'Yağmur / Gece',
      profile_alpha_wind: 'Alfa + Rüzgar',
      profile_fireplace_beta: 'Şömine + Beta',

      hint_deep_focus: 'Brown Noise + 40 Hz Gama Binaural • Derin odak (Kulaklık önerilir)',
      hint_ambient_pad: 'Generatif C Minör Pentatonik Pad • Enstrümantal ambient',
      hint_night_rain: 'Gece Yağmuru + 40 Hz Gama Binaural • Yumuşak yağış dokusu',
      hint_alpha_wind: 'Pembe Gürültü + 10 Hz Alfa Binaural • Okuma ve dil öğrenme',
      hint_fireplace_beta: 'Şömine Çıtırtısı + 14 Hz Beta Binaural • Analitik çalışma ve kodlama',
      hint_muted: 'Ses kapalı (Sessiz protokol)',

      protocolTag: '90-SANİYELİK ODAK PROTOKOLÜ',
      heroTitle: '90 Saniyede Zihnini Çalışmaya Kilitle.',
      heroSubtitle: 'Erteleme direncini kıran; fizyolojik nefes, görsel sabitleme ve mikro taahhüt protokolü.',
      startBtnText: 'Ritüeli Başlat',
      shortcutPrefix: 'Başlatmak için',
      shortcutOr: 'veya',
      scrollCue: 'Neden 90 Saniye?',
      scrollCueAria: 'Nasıl çalışır bölümüne kaydır',

      historyLastTarget: 'Son odak hedefi:',
      historyTotal: 'Toplam tamamlanan:',
      historyStreak: '{count} günlük seri',
      defaultTaskFallback: 'Derin çalışma oturumu',

      methodEyebrow: 'BİLİMSEL METODOLOJİ',
      methodTitle: 'Neden 90 Saniye?',
      methodLead: 'Çalışmaya başlamak zor değildir; zor olan, beynin dağılmış dikkatini mevcut bağlamdan koparıp tek bir noktaya getirmektir. Bilimsel literatürde "Attention Residue" (Dikkat Kalıntısı) olarak bilinen bu durum, masaya oturduğunuz ilk dakikalarda zihninizin hala önceki uyaranlarda kalmasına neden olur.',
      methodBody: 'Bu protokol, bir oyun veya zamanlayıcı değildir. Zihninizi çalışma moduna geçiren 3 aşamalı biyolojik bir anahtardır:',

      step1Title: 'Fizyolojik İç Çekiş (00:00 – 00:30)',
      step1Desc: 'Burundan arka arkaya alınan çift nefes ve ağızdan yapılan uzun veriş, akciğerlerdeki alveolleri açarak kandaki karbondioksit dengesini düzenler ve kalp atış hızını yavaşlatır. Otonom sinir sistemini stres veya uyuşukluk halinden çıkarıp sakin bir uyanıklık seviyesine çeker.',

      step2Title: 'Görsel Sabitleme ve 40 Hz Akustik Sürüklenme (00:30 – 01:15)',
      step2Desc: 'Bilişsel odaklanma, görsel odaklanmayı takip eder. Ekrandaki tek bir noktaya göz kırpmayı azaltarak 45 saniye boyunca bakmak, beyinde dikkat ve uyanıklıktan sorumlu norepinefrin salınımını tetikler. Arka plandaki 40 Hz (Gama) frekansı ve kahverengi gürültü dış uyaranları maskeler.',

      step3Title: 'Mikro Taahhüt (01:15 – 01:30)',
      step3Desc: 'Belirsizlik ertelemenin en büyük yakıtıdır. Yapacağınız tek bir eylemi net bir cümleyle yazmak, beynin yürütücü işlevlerini (prefrontal korteks) aktive eder ve karar yorgunluğunu ortadan kaldırır.',

      ruleStrong: 'Kural Basittir:',
      ruleText: 'Ritüeli tamamla, hedefine kilitlen ve 90 saniye bittiği an çalışmaya başla. Üst üste tekrarlama; ritüel bir kaçış değil, başlangıç çizgisidir.',

      pwaBtnTitle: 'Uygulama olarak ekle (PWA)',
      pwaBtnAria: 'Ana ekrana uygulama olarak ekle (PWA)',
      githubBtnTitle: 'GitHub kaynak kodu',
      githubBtnAria: 'GitHub kaynak kodunu görüntüle',

      pwaEyebrow: 'UYGULAMA OLARAK EKLE (PWA)',
      pwaTitle: 'Telefonuna Uygulama Gibi Ekle',
      pwaExplainer: 'PWA nedir? App Store veya Google Play’den indirme yapmadan bu sayfayı telefonunun ana ekranına gerçek bir uygulama gibi eklemeni sağlar. Tam ekran açılır, depolama alanı kaplamaz ve çevrimdışı çalışır.',
      pwaBtnIos: 'iOS (iPhone / iPad) İçin Ekle',
      pwaBtnAndroid: 'Android İçin Ekle',
      pwaInstalledBadge: 'Uygulama olarak yüklü',

      pwaModalTitle: 'Ana Ekrana Ekle (PWA)',
      pwaModalCloseAria: 'Kapat',
      pwaTabAndroid: 'Android',
      pwaTabIos: 'iOS (Safari)',
      pwaNativeInstallBtn: 'Şimdi Uygulamayı Yükle',
      pwaAndroidStep1: 'Chrome tarayıcısında sağ üstteki üç nokta (⋮) menüsüne dokun.',
      pwaAndroidStep2: '“Ana ekrana ekle” veya “Uygulamayı yükle” seçeneğine dokun.',
      pwaAndroidStep3: 'Onayla — 90secfocus ana ekranında tam ekran uygulama olarak açılacaktır.',
      pwaIosStep1: 'Sayfayı Safari tarayıcısında aç ve alttaki Paylaş (↑) ikonuna dokun.',
      pwaIosStep2: 'Menüyü aşağı kaydır ve “Ana Ekrana Ekle” seçeneğine dokun.',
      pwaIosStep3: 'Sağ üstten “Ekle”ye dokun — 90secfocus artık tek dokunuşla yanında.',

      storyEyebrow: 'HİKAYE',
      storyTitle: 'Neden 90secfocus?',
      storyBody: 'İnternette her gün çok fazla içeriğe maruz kaldığımız için artık bir şeylere odaklanmakta ve başlamakta oldukça zorlanıyoruz. Bu amaçla ufak birkaç araştırma yaptım; birkaç odaklanma yönteminin gerçekten faydalı olduğunu gördüm ve bunları 90secfocus içinde birleştirmeyi düşündüm. İlk başta bu uygulamayı kendim için yaptım, sonra herkesin faydalanması gerektiğini düşündüm.',
      storyPromise: '“Bu app her zaman ücretsiz olacak ve asla reklam barındırmayacak.”',
      storyContactText: 'Uygulama ile ilgili fikir, öneri veya geri bildirimlerini doğrudan iletebilirsin:',
      githubLinkLabel: 'GitHub Kaynak Kodu',

      breathInhale1: 'Burundan derin nefes al',
      breathInhale2: 'Kısa bir ek nefes daha al',
      breathExhale: 'Ağızdan yavaşça ve tamamen ver',

      gazeInstruction: 'Gözlerini ayırmadan sadece merkezdeki noktaya bak',

      commitPrompt: 'Şu an masada yapacağın tek şey ne?',
      commitPlaceholder: 'Örn: IELTS Reading 1. pasajı çöz, Backend auth servisini yaz...',
      commitBtn: 'Kilitle ve Başla',

      statusActive: 'OTURUM AKTİF',
      activeTargetLabel: 'AKTİF HEDEF',
      cooldownMsgPrefix: 'Zihnin şu an hazır. Ritüeli tekrarlamak yerine belirlediğin göreve odaklan. Yeni oturum için kalan süre:',
      btnLockedText: 'Ritüel Kilitli',
      resetLinkText: 'Oturumum bölündü, kilidi sıfırla',
      resetConfirmText: 'Oturumun gerçekten bölündü mü? Kilit sıfırlandığında yeni bir 90 saniyelik ritüel başlatabilirsin.',
      resetCancelBtn: 'Vazgeç',
      resetConfirmBtn: 'Kilidi Sıfırla',
      cooldownFooter: 'Alarm çalmaz. Görevine dön.'
    },

    en: {
      metaDescription: '90secfocus: A 90-second physiological sigh, visual fixation, and micro-commitment protocol designed to break task initiation friction.',
      titleIdle: '90secfocus — 90-Second Focus Start Protocol',
      titleBreath: '90secfocus • Physiological Breath',
      titleGaze: '90secfocus • Visual Fixation',
      titleCommit: '90secfocus • Micro-Commitment',
      titleLocked: '90secfocus • Locked ({time})',

      abortLabel: 'Cancel',
      abortAria: 'Cancel ritual',
      soundSettingsAria: 'Audio settings',
      soundProfileLabel: 'Soundscape selection',
      soundProfileTitle: 'Royalty-free Web Audio soundscape',
      soundMuteAria: 'Mute sound',
      soundUnmuteAria: 'Unmute sound',
      soundToggleTitle: 'Toggle sound',
      langSwitchAria: 'Switch language to Turkish',
      langSwitchTitle: 'Türkçeye geç',

      profile_deep_focus: '40Hz Deep Focus',
      profile_ambient_pad: 'Ambient Pad',
      profile_night_rain: 'Night Rain',
      profile_alpha_wind: 'Alpha + Wind',
      profile_fireplace_beta: 'Fireplace + Beta',

      hint_deep_focus: 'Brown Noise + 40 Hz Gamma Binaural • Deep focus (Headphones recommended)',
      hint_ambient_pad: 'Generative C-Minor Pentatonic Pad • Instrumental ambient',
      hint_night_rain: 'Night Rain + 40 Hz Gamma Binaural • Soft rain ambience',
      hint_alpha_wind: 'Pink Noise + 10 Hz Alpha Binaural • Reading & language study',
      hint_fireplace_beta: 'Fireplace Crackle + 14 Hz Beta Binaural • Analytical work & coding',
      hint_muted: 'Sound muted (Silent protocol)',

      protocolTag: '90-SECOND FOCUS PROTOCOL',
      heroTitle: 'Lock Your Mind Into Work in 90 Seconds.',
      heroSubtitle: 'A physiological breath, visual fixation, and micro-commitment protocol built to break procrastination friction.',
      startBtnText: 'Start Ritual',
      shortcutPrefix: 'Press',
      shortcutOr: 'or',
      scrollCue: 'Why 90 Seconds?',
      scrollCueAria: 'Scroll to scientific methodology',

      historyLastTarget: 'Last focus target:',
      historyTotal: 'Total completed:',
      historyStreak: '{count}-day streak',
      defaultTaskFallback: 'Deep work session',

      methodEyebrow: 'SCIENTIFIC METHODOLOGY',
      methodTitle: 'Why 90 Seconds?',
      methodLead: 'Starting work isn’t the hard part—the hard part is pulling your scattered attention out of its previous context and converging it onto a single point. Known in cognitive science as "Attention Residue," this effect leaves your mind lingering on prior stimuli during your first minutes at the desk.',
      methodBody: 'This protocol is not a game or a timer. It is a 3-stage biological switch that shifts your nervous system into deep work mode:',

      step1Title: 'Physiological Sigh (00:00 – 00:30)',
      step1Desc: 'A double inhale through the nose followed by a long, slow exhale through the mouth reinflates lung alveoli, rebalances blood carbon dioxide levels, and lowers heart rate—moving your autonomic nervous system out of stress or sluggishness into calm alertness.',

      step2Title: 'Visual Fixation & 40 Hz Acoustic Entrainment (00:30 – 01:15)',
      step2Desc: 'Cognitive focus follows visual focus. Holding a steady gaze on a single point for 45 seconds with reduced blinking triggers norepinephrine release tied to alertness and sustained attention. Meanwhile, the 40 Hz (Gamma) binaural beat and brown noise mask external distractions.',

      step3Title: 'Micro-Commitment (01:15 – 01:30)',
      step3Desc: 'Ambiguity is the primary fuel of procrastination. Writing down one concrete action activates executive function in the prefrontal cortex and eliminates decision fatigue before you begin.',

      ruleStrong: 'The Rule Is Simple:',
      ruleText: 'Complete the ritual, lock onto your target, and begin immediately at second 90. Never loop it back-to-back—this ritual is a starting line, not an escape.',

      pwaBtnTitle: 'Install as App (PWA)',
      pwaBtnAria: 'Add to home screen as an app (PWA)',
      githubBtnTitle: 'GitHub Source Code',
      githubBtnAria: 'View source code on GitHub',

      pwaEyebrow: 'INSTALL AS APP (PWA)',
      pwaTitle: 'Add to Your Phone Like a Native App',
      pwaExplainer: 'What is a PWA? It lets you add this web page to your home screen like a real app—no App Store or Google Play download needed. It opens fullscreen, takes virtually zero storage, and works offline.',
      pwaBtnIos: 'Add on iOS (iPhone / iPad)',
      pwaBtnAndroid: 'Add on Android',
      pwaInstalledBadge: 'Installed as an app',

      pwaModalTitle: 'Add to Home Screen (PWA)',
      pwaModalCloseAria: 'Close',
      pwaTabAndroid: 'Android',
      pwaTabIos: 'iOS (Safari)',
      pwaNativeInstallBtn: 'Install App Now',
      pwaAndroidStep1: 'In Chrome, tap the three-dot menu (⋮) in the top right corner.',
      pwaAndroidStep2: 'Tap “Add to Home screen” or “Install app”.',
      pwaAndroidStep3: 'Confirm — 90secfocus will appear on your home screen as a fullscreen app.',
      pwaIosStep1: 'Open this page in Safari and tap the Share icon (↑) at the bottom.',
      pwaIosStep2: 'Scroll down the menu and tap “Add to Home Screen”.',
      pwaIosStep3: 'Tap “Add” in the top right — 90secfocus is now one tap away.',

      storyEyebrow: 'THE STORY',
      storyTitle: 'Why 90secfocus?',
      storyBody: 'Because we are exposed to so much content online every day, focusing and simply starting something has become genuinely difficult. I did some research, saw that a few focus methods actually worked well, and decided to combine them inside 90secfocus. I originally built this app just for myself—then realized everyone should be able to benefit from it.',
      storyPromise: '“This app will always be free and will never contain ads.”',
      storyContactText: 'Have ideas, suggestions, or feedback about the app? Reach out anytime:',
      githubLinkLabel: 'GitHub Source Code',

      breathInhale1: 'Take a deep breath in through your nose',
      breathInhale2: 'Take one short extra inhale',
      breathExhale: 'Exhale slowly and completely through your mouth',

      gazeInstruction: 'Keep your eyes locked solely on the center dot',

      commitPrompt: 'What is the one thing you will do at your desk right now?',
      commitPlaceholder: 'e.g. Solve IELTS Reading passage 1, build the backend auth service...',
      commitBtn: 'Lock In & Start',

      statusActive: 'SESSION ACTIVE',
      activeTargetLabel: 'ACTIVE TARGET',
      cooldownMsgPrefix: 'Your mind is ready. Focus on your chosen task instead of repeating the ritual. Time until next session:',
      btnLockedText: 'Ritual Locked',
      resetLinkText: 'My session was interrupted, reset lock',
      resetConfirmText: 'Was your session genuinely interrupted? Resetting the lock lets you begin a new 90-second ritual.',
      resetCancelBtn: 'Cancel',
      resetConfirmBtn: 'Reset Lock',
      cooldownFooter: 'No alarm will sound. Return to your task.'
    }
  };

  let currentLang = 'en';

  function detectBrowserLang() {
    try {
      const nav = global.navigator || {};
      const primary =
        (Array.isArray(nav.languages) && nav.languages.length > 0 && nav.languages[0]) ||
        nav.language ||
        nav.userLanguage ||
        '';
      return String(primary).toLowerCase().startsWith('tr') ? 'tr' : 'en';
    } catch (_) {
      return 'en';
    }
  }

  function resolveLang(savedLang) {
    if (savedLang === 'tr' || savedLang === 'en') {
      return savedLang;
    }
    return detectBrowserLang();
  }

  function setLang(lang) {
    currentLang = lang === 'tr' ? 'tr' : 'en';
    return currentLang;
  }

  function getLang() {
    return currentLang;
  }

  function t(key, vars) {
    const table = DICT[currentLang] || DICT.en;
    let str = table[key] !== undefined ? table[key] : (DICT.en[key] || key);
    if (vars) {
      Object.keys(vars).forEach((k) => {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
      });
    }
    return str;
  }

  function applyToDOM(doc) {
    const d = doc || global.document;
    if (!d) return;

    if (d.documentElement) {
      d.documentElement.lang = currentLang;
    }

    const metaDesc = d.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', t('metaDescription'));
    }

    d.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) {
        el.textContent = t(key);
      }
    });

    d.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) {
        el.setAttribute('placeholder', t(key));
      }
    });

    d.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (key) {
        el.setAttribute('aria-label', t(key));
      }
    });

    d.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) {
        el.setAttribute('title', t(key));
      }
    });
  }

  global.FocusI18n = {
    DICT,
    detectBrowserLang,
    resolveLang,
    setLang,
    getLang,
    t,
    applyToDOM
  };
})(window);
