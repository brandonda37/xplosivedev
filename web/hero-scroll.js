(() => {
  'use strict';
  const section = document.querySelector('.hero-scroll');
  if (!section) return;
  const stage = section.querySelector('.hero');
  const content = section.querySelector('.hero-content');
  const about = section.querySelector('.hero-about');
  const video = section.querySelector('video');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const shortScreen = matchMedia('(max-height: 520px)');
  // The single public tuning knob is data-scroll-screens="3" in index.html.
  const screens = Math.max(0.5, Number(section.dataset.scrollScreens) || 3);
  const fps = Math.max(1, Number(section.dataset.videoFps) || 24);
  const tolerance = 0.5 / fps;
  let active = false;
  let failed = false;
  let metadataReady = false;
  let frameReady = false;
  let duration = 0;
  let distance = 1;
  let start = 0;
  let target = 0;
  let pendingFrame = 0;
  let seeking = false;
  let issuedTarget = null;
  let lastProgress = null;

  function restoreContent() {
    lastProgress = null;
    content.style.opacity = '1';
    content.inert = false;
    content.removeAttribute('aria-hidden');
    section.style.setProperty('--scroll-progress', '0');
    if (about) { about.style.opacity = '1'; about.inert = false; about.removeAttribute('aria-hidden'); }
  }

  // Preserve the position of subsequent sections when metadata arrives late,
  // or when the user changes their reduced-motion setting while reading.
  function layout(enable) {
    const oldBottom = section.getBoundingClientRect().bottom;
    const oldHeight = section.offsetHeight;
    const wasActive = active;
    const y = window.scrollY;
    const previousProgress = Math.max(0, Math.min(1, (y - start) / distance));
    active = enable;
    section.classList.toggle('scroll-ready', enable);
    if (about) (enable ? stage : section).append(about);
    distance = stage.offsetHeight * screens;
    section.style.setProperty('--scroll-distance', `${distance}px`);
    start = section.getBoundingClientRect().top + window.scrollY;
    if (oldBottom <= 1) {
      const delta = section.offsetHeight - oldHeight;
      if (delta) window.scrollTo({ top: Math.max(0, y + delta), behavior: 'instant' });
    } else if (wasActive && !enable && y > start) {
      window.scrollTo({ top: start, behavior: 'instant' });
    } else if (wasActive && enable && y >= start && previousProgress < 1) {
      window.scrollTo({ top: start + previousProgress * distance, behavior: 'instant' });
    }
    if (!enable) restoreContent();
    schedule();
  }

  // Zero velocity and acceleration at both ends of each scroll interval.
  function easeBetween(progress, from, to) {
    const t = Math.max(0, Math.min(1, (progress - from) / (to - from)));
    return t * t * t * (t * (6 * t - 15) + 10);
  }

  function updateContent(progress) {
    if (progress === lastProgress) return;
    lastProgress = progress;
    const departure = easeBetween(progress, 0.04, 0.32);
    const opacity = 1 - departure;
    section.style.setProperty('--intro-lift', `${-26 * departure}px`);
    section.style.setProperty('--portrait-lift', `${-10 * departure}px`);
    content.style.opacity = String(opacity);
    content.inert = opacity < 0.03;
    if (content.inert) content.setAttribute('aria-hidden', 'true');
    else content.removeAttribute('aria-hidden');
    section.style.setProperty('--scroll-progress', String(progress));
    if (about) {
      const aboutOpacity = easeBetween(progress, 0.34, 0.53);
      const bodyReveal = easeBetween(progress, 0.41, 0.60);
      section.style.setProperty('--about-lift', `${30 * (1 - aboutOpacity)}px`);
      section.style.setProperty('--body-lift', `${16 * (1 - bodyReveal)}px`);
      section.style.setProperty('--body-reveal', String(bodyReveal));
      about.style.opacity = String(aboutOpacity);
      about.inert = aboutOpacity < 0.03;
      if (about.inert) about.setAttribute('aria-hidden', 'true');
      else about.removeAttribute('aria-hidden');
    }
  }

  function synchronize() {
    pendingFrame = 0;
    if (!active || document.hidden) return;
    const progress = Math.max(0, Math.min(1, (window.scrollY - start) / distance));
    updateContent(progress);
    // Seek once per distinct source frame. The tiny offset avoids rounding
    // onto the preceding frame in decoders with a different media timescale.
    const lastFrame = Math.max(0, Math.floor(duration * fps) - 1);
    const frame = Math.round(progress * lastFrame);
    target = frame === 0 ? 0 : Math.min(duration - 0.00001, frame / fps + 0.0001);
    // No playback, inertia, continuous RAF or smoothing that drifts after scroll.
    // A busy decoder finishes its seek; seeked then takes the latest scroll target.
    if (seeking || video.seeking || video.readyState < 2) return;
    const epsilon = progress === 0 || progress === 1 ? 0.00001 : tolerance;
    if (Math.abs(video.currentTime - target) < epsilon) return;
    if (issuedTarget !== null && Math.abs(issuedTarget - target) < epsilon) return;
    try {
      seeking = true;
      issuedTarget = target;
      video.currentTime = target;
    } catch {
      fail();
    }
  }

  function schedule() {
    if (!pendingFrame && active) pendingFrame = requestAnimationFrame(synchronize);
  }

  function activateWhenReady() {
    if (failed || preference.matches || shortScreen.matches || !metadataReady || !frameReady) return;
    // Never add a long pinned section before a frame can actually be displayed.
    if (!active) {
      layout(true);
      if (window.location.hash === '#sobre-mi') goToAbout('instant');
    }
  }

  function fail() {
    failed = true;
    video.pause();
    seeking = false;
    if (pendingFrame) cancelAnimationFrame(pendingFrame);
    pendingFrame = 0;
    layout(false);
    section.classList.remove('video-visible');
  }

  function loadVideo() {
    if (preference.matches || shortScreen.matches || failed || video.getAttribute('src')) return;
    video.muted = true;
    // Pick once per visit; rotating the phone must not restart the download.
    const compact = window.innerWidth <= 700 || navigator.connection?.saveData;
    video.src = compact && video.dataset.srcMobile ? video.dataset.srcMobile : video.dataset.src;
    video.load();
  }

  video.addEventListener('loadedmetadata', () => {
    duration = video.duration;
    metadataReady = Number.isFinite(duration) && duration > 0;
    if (!metadataReady) return fail();
    activateWhenReady();
  });
  video.addEventListener('loadeddata', () => {
    frameReady = true;
    video.pause();
    section.classList.add('video-visible');
    activateWhenReady();
  });
  video.addEventListener('seeked', () => {
    seeking = false;
    schedule();
  });
  video.addEventListener('canplay', schedule);
  video.addEventListener('error', fail);
  video.addEventListener('play', () => video.pause());
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', () => {
    if (shortScreen.matches) { if (active) layout(false); }
    else if (active) layout(true);
    else { activateWhenReady(); loadVideo(); }
  }, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('pageshow', () => { if (active) layout(true); });
  preference.addEventListener('change', () => {
    video.pause();
    if (preference.matches) {
      if (pendingFrame) cancelAnimationFrame(pendingFrame);
      pendingFrame = 0;
      layout(false);
    } else {
      activateWhenReady();
      loadVideo();
    }
  });
  function goToAbout(behavior = 'smooth') {
    if (!active || !about) return;
    window.scrollTo({ top: start + distance * 0.64, behavior });
  }
  document.querySelectorAll('a[href="#sobre-mi"]').forEach(link => {
    link.addEventListener('click', event => {
      if (!active || !about) return;
      event.preventDefault();
      window.history.pushState(null, '', '#sobre-mi');
      goToAbout();
    });
  });
  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#sobre-mi') goToAbout();
  });
  // Let the poster and portrait finish before the MP4 competes for bandwidth.
  const pendingImages = [...document.querySelectorAll('.hero-poster, .avatar img')]
    .filter(image => !image.complete);
  if (!pendingImages.length) loadVideo();
  else {
    let remaining = pendingImages.length;
    function imageFinished() {
      if (--remaining === 0) loadVideo();
    }
    for (const image of pendingImages) {
      image.addEventListener('load', imageFinished, { once: true });
      image.addEventListener('error', imageFinished, { once: true });
    }
  }
})();
