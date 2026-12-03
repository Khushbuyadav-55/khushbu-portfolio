(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.navigation');
  const navLinks = [...document.querySelectorAll('.navigation a[href^="#"]')];
  const sections = [...document.querySelectorAll('main section[id]')];
  const year = document.querySelector('#year');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Keep the footer date current without changing the page markup.
  if (year) year.textContent = new Date().getFullYear();

  // Accessible mobile menu: close with Escape, outside click, or a chosen link.
  const setMenuOpen = (open) => {
    if (!menuButton || !navigation) return;
    navigation.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  };

  menuButton?.addEventListener('click', () => {
    setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  navLinks.forEach((link) => link.addEventListener('click', () => setMenuOpen(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenuOpen(false);
  });
  document.addEventListener('click', (event) => {
    if (navigation?.classList.contains('open') &&
        !navigation.contains(event.target) && !menuButton?.contains(event.target)) {
      setMenuOpen(false);
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 650) setMenuOpen(false);
  }, { passive: true });

  // Add a small reading progress line at the top of the viewport.
  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<span></span>';
  document.body.append(progress);

  const style = document.createElement('style');
  style.textContent = `
    .reading-progress{position:fixed;z-index:30;top:0;left:0;width:100%;height:2px;pointer-events:none}
    .reading-progress span{display:block;width:100%;height:100%;background:linear-gradient(90deg,#db725a,#ddb96f);transform:scaleX(0);transform-origin:left center}
    .js-reveal{opacity:0;transform:translateY(20px);transition:opacity .65s ease,transform .65s cubic-bezier(.2,.7,.2,1)}
    .js-reveal.is-visible{opacity:1;transform:translateY(0)}
    .navigation a[aria-current="location"]{color:#db725a}
    @media(prefers-reduced-motion:reduce){.js-reveal{opacity:1;transform:none;transition:none}}
  `;
  document.head.append(style);

  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
    progress.firstElementChild.style.transform = `scaleX(${Math.min(1, Math.max(0, amount))})`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  // Reveal sections and cards as they enter view; leave everything visible for reduced motion.
  const revealTargets = document.querySelectorAll(
    '.intro-grid, .values-row > div, .section-heading, .project-card, .education-item, .interests, .contact-content'
  );
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -35px 0px' });

    revealTargets.forEach((target, index) => {
      target.classList.add('js-reveal');
      if (target.matches('.values-row > div, .project-card')) {
        target.style.transitionDelay = `${(index % 3) * 90}ms`;
      }
      revealObserver.observe(target);
    });
  }

  // Keep the current section reflected in the desktop and mobile navigation.
  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((section) => sectionObserver.observe(section));
  }
})();

// Show supplied image files cleanly while keeping intentional placeholders when absent.
const portrait = document.querySelector('.profile-photo');
const portraitFrame = document.querySelector('.hero-art');
if (portrait && portraitFrame) {
  const showPortrait = () => portraitFrame.classList.add('photo-ready');
  portrait.addEventListener('load', showPortrait, { once: true });
  portrait.addEventListener('error', () => portrait.remove(), { once: true });
  if (portrait.complete && portrait.naturalWidth > 0) showPortrait();
}

document.querySelectorAll('.certificate-image img').forEach((image) => {
  const frame = image.closest('.certificate-image');
  const showCertificate = () => frame?.classList.add('has-image');
  image.addEventListener('load', showCertificate, { once: true });
  image.addEventListener('error', () => image.remove(), { once: true });
  if (image.complete && image.naturalWidth > 0) showCertificate();
});
