(() => {
  'use strict';

  /* ==========================================================================
     1. REAL-TIME COUNTDOWN
        Target: Saturday, January 16, 2027 · 7:30 p.m. Venezuela Time (VET / UTC-4)
     ========================================================================== */
  const TARGET_TIMESTAMP = new Date('2027-01-16T19:30:00-04:00').getTime();

  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');
  const countdownDone = document.getElementById('countdownDone');

  const pad2 = (value) => String(value).padStart(2, '0');

  let countdownInterval = null;

  function updateCountdown() {
    const now = Date.now();
    const diff = TARGET_TIMESTAMP - now;

    if (diff <= 0) {
      cdDays.textContent = '00';
      cdHours.textContent = '00';
      cdMinutes.textContent = '00';
      cdSeconds.textContent = '00';
      if (countdownDone) countdownDone.hidden = false;
      if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
      }
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    cdDays.textContent = pad2(days);
    cdHours.textContent = pad2(hours);
    cdMinutes.textContent = pad2(minutes);
    cdSeconds.textContent = pad2(seconds);
  }

  updateCountdown();
  countdownInterval = window.setInterval(updateCountdown, 1000);

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================================
     1B. MONOGRAM OPENING ANIMATION (Objeto inteligente vectorial.png)
         - Plays immediately on load if autoplay succeeds / no welcome gate.
         - If the welcome gate opens, holds cleanly and replays right after
           the user clicks "Abrir invitación y activar música" / "Entrar sin música".
         - Non-blocking (pointer-events: none) and ends crisp & stable (~2.05s).
     ========================================================================== */
  const monogramStage = document.getElementById('monogramStage');
  let monogramDone = false;
  let monogramTimer = null;

  function resetMonogram() {
    if (!monogramStage || monogramDone || prefersReducedMotion) return;
    if (monogramTimer) {
      clearTimeout(monogramTimer);
      monogramTimer = null;
    }
    monogramStage.classList.remove('is-animated');
  }

  function playMonogram() {
    if (!monogramStage || monogramDone) return;
    if (prefersReducedMotion) {
      monogramDone = true;
      monogramStage.classList.add('is-static');
      return;
    }
    monogramStage.classList.remove('is-animated');
    // Force layout flush so replay after gate dismissal starts from frame 0
    void monogramStage.offsetWidth;
    monogramStage.classList.add('is-animated');
    if (monogramTimer) clearTimeout(monogramTimer);
    monogramTimer = window.setTimeout(() => {
      monogramDone = true;
      monogramStage.classList.remove('is-animated');
      monogramStage.classList.add('is-done');
      monogramTimer = null;
    }, 2150);
  }

  // Trigger immediately on initial view; if the welcome gate opens before finishing,
  // showGate() resets it cleanly so the user watches the full opening sequence on enter.
  if (monogramStage) {
    if (prefersReducedMotion) {
      monogramDone = true;
      monogramStage.classList.add('is-static');
    } else {
      window.requestAnimationFrame(() => {
        if (!gateShown) {
          playMonogram();
        }
      });
    }
  }

  /* ==========================================================================
     2. SCROLL-LINKED BOTANICAL BREEZE (ONLY THE 7 ISOLATED PNG LAYERS)
        - Zero fade-in, zero opacity change, zero section reveal.
        - Smooth lerp inertia coupled to scroll progress.
        - Strictly transform: translate3d(x%, 0, 0) rotate(deg).
     ========================================================================== */
  const breezeNodes = Array.from(document.querySelectorAll('.breeze-layer'));

  if (!prefersReducedMotion && breezeNodes.length > 0) {
    const layers = breezeNodes.map((el) => ({
      el,
      amp: parseFloat(el.dataset.breezeAmp) || 1.2,
      shift: parseFloat(el.dataset.breezeShift) || 0.25,
      freq: parseFloat(el.dataset.breezeFreq) || 1.1,
      phase: parseFloat(el.dataset.breezePhase) || 0,
      scale: parseFloat(el.dataset.breezeScale) || 1,
      section: el.closest('.invite-section')
    }));

    let targetScroll = window.scrollY || 0;
    let smoothedScroll = targetScroll;
    let rafId = null;

    const LERP_FACTOR = 0.085;
    const SETTLE_EPSILON = 0.05;
    const TWO_PI = Math.PI * 2;

    function applyBreeze(scrollPos) {
      const vh = window.innerHeight || 800;

      for (let i = 0; i < layers.length; i++) {
        const layer = layers[i];
        // Normalized continuous wave anchored around the element's own section scroll position
        const sectionTop = layer.section ? layer.section.offsetTop : 0;
        const sectionHeight = layer.section ? layer.section.offsetHeight : vh;
        const localProgress = (scrollPos - sectionTop + vh * 0.65) / (sectionHeight + vh * 0.65);
        const angleWave = Math.sin(localProgress * TWO_PI * layer.freq + layer.phase);
        const secondaryWave = Math.sin(localProgress * TWO_PI * (layer.freq * 0.5) + layer.phase * 0.65);

        // Combined organic breeze clamped cleanly within the requested degree bounds
        const norm = angleWave * 0.78 + secondaryWave * 0.22;
        const deg = norm * layer.amp;
        const tx = norm * layer.shift;
        const ty = layer.scale > 1 ? -((layer.scale - 1) * 50) : 0;
        const scalePart = layer.scale !== 1 ? ` scale(${layer.scale})` : '';

        layer.el.style.transform = `translate3d(${tx.toFixed(3)}%, ${ty.toFixed(3)}%, 0) rotate(${deg.toFixed(3)}deg)${scalePart}`;
      }
    }

    function tick() {
      const diff = targetScroll - smoothedScroll;
      smoothedScroll += diff * LERP_FACTOR;

      if (Math.abs(diff) < SETTLE_EPSILON) {
        smoothedScroll = targetScroll;
        applyBreeze(smoothedScroll);
        rafId = null;
        return;
      }

      applyBreeze(smoothedScroll);
      rafId = window.requestAnimationFrame(tick);
    }

    function onScroll() {
      targetScroll = window.scrollY || 0;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    // Set exact initial pose with zero jump
    applyBreeze(smoothedScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener(
      'resize',
      () => {
        targetScroll = window.scrollY || 0;
        applyBreeze(smoothedScroll);
      },
      { passive: true }
    );
  }

  /* ==========================================================================
     3. YOUTUBE BACKGROUND MUSIC (ID: 0i46B2WPyLk)
        - Uses official YouTube IFrame API (enablejsapi=1, playsinline=1).
        - Host stays 1x1px at opacity 0.001 inside viewport (never display:none)
          so Safari / iOS WebKit does not suspend playback.
        - Binds playVideo() synchronously to "Abrir invitación y activar música"
          and keeps a persistent first-gesture listener until playback starts.
        - Always displays a visible floating Play/Pause button.
     ========================================================================== */
  const YT_VIDEO_ID = '0i46B2WPyLk';

  const audioToggle = document.getElementById('audioToggle');
  const welcomeGate = document.getElementById('welcomeGate');
  const openWithMusicBtn = document.getElementById('openWithMusic');
  const openSilentBtn = document.getElementById('openSilent');

  let ytPlayer = null;
  let playerReady = false;
  let isPlaying = false;
  let gateShown = false;
  let gateDismissed = false;
  let userOptedSilent = false;
  let pendingPlayRequest = false;
  let autoplayCheckTimer = null;
  let gestureListenersActive = false;

  function setAudioUI(playing) {
    isPlaying = playing;
    audioToggle.classList.toggle('is-playing', playing);
    audioToggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
    audioToggle.setAttribute(
      'aria-label',
      playing ? 'Pausar música de fondo' : 'Reproducir música de fondo'
    );
    audioToggle.title = playing ? 'Pausar música' : 'Reproducir música';
  }

  function showGate() {
    if (gateShown || gateDismissed || isPlaying) return;
    gateShown = true;
    monogramDone = false;
    resetMonogram();
    welcomeGate.hidden = false;
    window.requestAnimationFrame(() => {
      welcomeGate.classList.add('is-open');
    });
  }

  function hideGate() {
    if (!gateShown) {
      gateDismissed = true;
      return;
    }
    gateDismissed = true;
    welcomeGate.classList.remove('is-open');
    window.setTimeout(() => {
      welcomeGate.hidden = true;
    }, 450);
    window.setTimeout(() => {
      playMonogram();
    }, 140);
  }

  function sendIframeCommand(func, args) {
    const iframe = document.querySelector('#ytPlayer iframe, iframe#ytPlayer');
    if (!iframe || !iframe.contentWindow) return;
    try {
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func, args: args || '' }),
        '*'
      );
    } catch (_) {
      /* noop */
    }
  }

  function removeGestureListeners() {
    if (!gestureListenersActive) return;
    gestureListenersActive = false;
    document.removeEventListener('touchstart', onFirstGesture, true);
    document.removeEventListener('pointerdown', onFirstGesture, true);
    document.removeEventListener('click', onFirstGesture, true);
  }

  function attachGestureListeners() {
    if (gestureListenersActive) return;
    gestureListenersActive = true;
    document.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true });
    document.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
    document.addEventListener('click', onFirstGesture, { capture: true, passive: true });
  }

  function requestPlay(fromUserGesture) {
    if (!ytPlayer || !playerReady) {
      pendingPlayRequest = true;
      if (fromUserGesture) {
        // Attempt synchronous postMessage unlock in case iframe already exists
        sendIframeCommand('unMute');
        sendIframeCommand('setVolume', [75]);
        sendIframeCommand('playVideo');
      }
      return;
    }
    try {
      if (typeof ytPlayer.unMute === 'function') ytPlayer.unMute();
      if (typeof ytPlayer.setVolume === 'function') ytPlayer.setVolume(75);
      ytPlayer.playVideo();
    } catch (_) {
      if (fromUserGesture) {
        sendIframeCommand('playVideo');
      } else {
        showGate();
      }
    }
  }

  function requestPause() {
    pendingPlayRequest = false;
    if (!ytPlayer || !playerReady) {
      sendIframeCommand('pauseVideo');
      return;
    }
    try {
      ytPlayer.pauseVideo();
    } catch (_) {
      sendIframeCommand('pauseVideo');
    }
  }

  function onFirstGesture(event) {
    if (isPlaying || userOptedSilent) {
      removeGestureListeners();
      return;
    }
    const target = event.target;
    if (
      target &&
      target.closest &&
      (target.closest('#openSilent') ||
        target.closest('#audioToggle') ||
        target.closest('#openWithMusic'))
    ) {
      return;
    }
    // Directly invoke playVideo() within the user gesture stack (Safari/iOS requirement)
    requestPlay(true);
  }

  audioToggle.addEventListener('click', () => {
    if (isPlaying) {
      userOptedSilent = true;
      removeGestureListeners();
      requestPause();
      setAudioUI(false);
    } else {
      userOptedSilent = false;
      requestPlay(true);
      attachGestureListeners();
    }
  });

  openWithMusicBtn.addEventListener('click', () => {
    userOptedSilent = false;
    // Call playVideo() synchronously FIRST inside the click event for Safari/iOS
    requestPlay(true);
    attachGestureListeners();
    hideGate();
  });

  openSilentBtn.addEventListener('click', () => {
    userOptedSilent = true;
    removeGestureListeners();
    hideGate();
  });

  // Listen from first touch/click until playback is actually confirmed
  attachGestureListeners();

  function loadYouTubeAPI() {
    if (window.YT && typeof window.YT.Player === 'function') {
      initYouTubePlayer();
      return;
    }
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (existing) return;
    const ytScript = document.createElement('script');
    ytScript.src = 'https://www.youtube.com/iframe_api';
    ytScript.async = true;
    ytScript.addEventListener('error', () => {
      audioToggle.title = 'Audio no disponible sin conexión';
    });
    document.head.appendChild(ytScript);
  }

  function initYouTubePlayer() {
    if (ytPlayer) return;
    const playerVars = {
      autoplay: 1,
      controls: 0,
      disablekb: 1,
      fs: 0,
      loop: 1,
      playlist: YT_VIDEO_ID,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
      enablejsapi: 1
    };

    if (window.location.protocol.startsWith('http')) {
      playerVars.origin = window.location.origin;
      playerVars.widget_referrer = window.location.href;
    }

    ytPlayer = new window.YT.Player('ytPlayer', {
      height: '1',
      width: '1',
      videoId: YT_VIDEO_ID,
      playerVars,
      events: {
        onReady: (event) => {
          playerReady = true;
          // Ensure Safari sees inline autoplay permission on the rendered iframe
          try {
            const iframe = event.target.getIframe();
            if (iframe) {
              iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
              iframe.setAttribute('playsinline', '1');
              iframe.setAttribute('webkit-playsinline', '1');
              iframe.setAttribute('title', 'Música de fondo');
            }
          } catch (_) {
            /* noop */
          }

          if (userOptedSilent) return;

          if (pendingPlayRequest) {
            pendingPlayRequest = false;
            requestPlay(false);
            return;
          }

          // Attempt autoplay if permitted by browser
          try {
            ytPlayer.setVolume(75);
            ytPlayer.playVideo();
          } catch (_) {
            showGate();
          }

          window.setTimeout(() => {
            if (!isPlaying && !gateDismissed && !userOptedSilent) {
              showGate();
            }
          }, 900);
        },
        onStateChange: (event) => {
          const YT = window.YT;
          if (event.data === YT.PlayerState.PLAYING) {
            if (autoplayCheckTimer) {
              clearTimeout(autoplayCheckTimer);
              autoplayCheckTimer = null;
            }
            pendingPlayRequest = false;
            setAudioUI(true);
            removeGestureListeners();
            hideGate();
          } else if (event.data === YT.PlayerState.ENDED) {
            try {
              ytPlayer.playVideo();
            } catch (_) {
              setAudioUI(false);
            }
          } else if (event.data === YT.PlayerState.PAUSED) {
            setAudioUI(false);
          }
        },
        onError: () => {
          setAudioUI(false);
          if (!gateDismissed && !userOptedSilent) {
            showGate();
          }
        }
      }
    });
  }

  autoplayCheckTimer = window.setTimeout(() => {
    if (!isPlaying && !gateDismissed && !userOptedSilent) {
      showGate();
    }
  }, 1400);

  window.onYouTubeIframeAPIReady = initYouTubePlayer;
  loadYouTubeAPI();
})();
