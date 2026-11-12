// Public contact details supplied by Brandon.
const channels = {
  email: 'xplosivedev1@gmail.com',
  linkedin: 'https://www.linkedin.com/in/delgadillo-arellano-brandon-518794243/',
  github: 'https://github.com/brandonda37'
};

for (const placeholder of document.querySelectorAll('[data-channel]')) {
  const kind = placeholder.dataset.channel;
  const value = channels[kind];
  if (!value) continue;

  const link = document.createElement('a');
  link.className = placeholder.className;
  link.dataset.channel = kind;
  link.href = kind === 'email' ? 'mailto:' + value : value;
  if (kind !== 'email') {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  link.append(...placeholder.childNodes);
  if (kind === 'email') {
    link.setAttribute('aria-label', 'Correo electrónico');
    link.querySelector('strong').textContent = 'Contáctame';
  }
  {
    const profileLabel = link.querySelector('small');
    profileLabel.textContent = kind === 'email' ? 'Enviar correo' : 'Ver perfil';
    profileLabel.classList.add('profile-link-label');
    const arrowPaths = '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>';
    profileLabel.insertAdjacentHTML('beforeend', `
      <span class="action-symbol action-symbol--external" aria-hidden="true">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
          ${arrowPaths}
        </svg>
      </span>`);
  }
  placeholder.replaceWith(link);
}

const hoverMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
for (const card of document.querySelectorAll('.skill-area, .project')) {
  let frame = 0;
  let pointerX, pointerY;

  function followPointer() {
    frame = 0;
    const bounds = card.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (pointerX - bounds.left) / bounds.width));
    const y = Math.min(1, Math.max(0, (pointerY - bounds.top) / bounds.height));
    card.style.setProperty('--tilt-x', (0.5 - y) * 4 + 'deg');
    card.style.setProperty('--tilt-y', (x - 0.5) * 5 + 'deg');
    card.style.setProperty('--shine-x', x * 100 + '%');
    card.style.setProperty('--shine-y', y * 100 + '%');
    card.classList.add('tracking-pointer');
  }

  function release() {
    cancelAnimationFrame(frame);
    frame = 0;
    card.classList.remove('tracking-pointer');
  }

  card.addEventListener('pointermove', event => {
    if (!hoverMotion.matches || event.pointerType === 'touch') return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!frame) frame = requestAnimationFrame(followPointer);
  });
  card.addEventListener('pointerleave', release);
  card.addEventListener('pointercancel', release);
  hoverMotion.addEventListener('change', release);
}

// Give each skill card a fresh, coordinated accent on pointer entry.
const skillAccentPalette = ['#ff805b', '#e7b768', '#63d2b2', '#7db5f5', '#c0a2f4', '#e69bc7'];
for (const card of document.querySelectorAll('.skill-area')) {
  function chooseSkillAccent() {
    const current = card.style.getPropertyValue('--hover-accent');
    const options = skillAccentPalette.filter(color => color !== current);
    card.style.setProperty('--hover-accent', options[Math.floor(Math.random() * options.length)]);
  }
  card.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') chooseSkillAccent();
  });
  card.addEventListener('focusin', event => {
    if (!card.contains(event.relatedTarget)) chooseSkillAccent();
  });
}

// Mobile navigation: native links keep their existing anchor behavior.
const menuButton = document.querySelector('#menu-toggle');
const mainNav = document.querySelector('#main-navigation');
const mobileNav = matchMedia('(max-width: 740px)');
function closeMenu(restoreFocus = false) {
  menuButton.setAttribute('aria-expanded', 'false');
  mainNav.classList.remove('is-open');
  if (restoreFocus) menuButton.focus();
}
menuButton.hidden = false;
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  mainNav.classList.toggle('is-open', open);
});
mainNav.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') closeMenu(true);
});
document.addEventListener('click', event => {
  if (!event.target.closest('header')) closeMenu();
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) closeMenu();
});
mobileNav.addEventListener('change', () => closeMenu());

// Top rim disappears over the first 120px and returns when scrolling to the top.
const pageFrame = document.querySelector('.site-frame');
if (pageFrame) {
  let frameRequest = 0;
  let previousOpacity = -1;
  function updateFrameRim() {
    frameRequest = 0;
    const opacity = Math.max(0, Math.min(1, 1 - window.scrollY / 120));
    if (opacity === previousOpacity) return;
    previousOpacity = opacity;
    pageFrame.style.setProperty('--frame-top-opacity', String(opacity));
  }
  function scheduleFrameRim() {
    if (!frameRequest) frameRequest = requestAnimationFrame(updateFrameRim);
  }
  window.addEventListener('scroll', scheduleFrameRim, { passive: true });
  window.addEventListener('pageshow', scheduleFrameRim);
  updateFrameRim();
}

// Decorative loops do not need to animate outside the viewport or in hidden tabs.
if ('IntersectionObserver' in window) {
  const decorativeScenes = new Map();
  function updateScene(element, visible) {
    element.classList.toggle('motion-offscreen', !visible || document.hidden);
  }
  const sceneObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      decorativeScenes.set(entry.target, entry.isIntersecting);
      updateScene(entry.target, entry.isIntersecting);
    }
  }, { rootMargin: '150px' });
  for (const scene of document.querySelectorAll('.ticker, .chip-scene')) {
    decorativeScenes.set(scene, true);
    sceneObserver.observe(scene);
  }
  document.addEventListener('visibilitychange', () => {
    for (const [scene, visible] of decorativeScenes) updateScene(scene, visible);
  });
}
