(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');

  const onScroll = () => header.classList.toggle('stuck', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* peças: troca de imagem ao passar o mouse, focar ou tocar */
  const items = [...document.querySelectorAll('.pitem')];
  const frames = [...document.querySelectorAll('.pview-frame img')];
  const activate = (item) => {
    const i = Number(item.dataset.img);
    items.forEach((el) => el.classList.toggle('is-active', el === item));
    frames.forEach((img, n) => img.classList.toggle('on', n === i));
  };
  items.forEach((item) => {
    item.addEventListener('mouseenter', () => activate(item));
    item.addEventListener('focus', () => activate(item));
    item.addEventListener('click', () => activate(item));
  });

  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  if (!gsap || !ST || !root.classList.contains('motion')) {
    root.classList.remove('motion');
    return;
  }
  gsap.registerPlugin(ST);
  const mm = gsap.matchMedia();
  const ease = 'power3.out';

  /* hero: entrada */
  const intro = gsap.timeline({ defaults: { ease } });
  intro
    .to('.arch', { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'power4.inOut' }, 0)
    .fromTo('.arch img', { scale: 1.3 }, { scale: 1.08, duration: 2, ease: 'power3.out' }, 0)
    .to('.hero h1 .w > span', { yPercent: 0, y: 0, transform: 'translateY(0%)', duration: 1.1, stagger: 0.07 }, 0.25)
    .to('.orb', { scale: 1, duration: 1.2, ease: 'back.out(1.5)' }, 0.9)
    .to('[data-hero="fade"]', { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 }, 0.8);

  /* hero: leve parallax ao rolar */
  mm.add('(min-width: 1001px)', () => {
    gsap.to('.hero .orb', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero .arch img', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  });

  /* processo: cena fixada, do desenho à joia */
  const chapters = gsap.utils.toArray('.chapter');
  const count = document.querySelector('.rail-count');
  const rail = document.querySelector('.rail-fill');
  const reveal = { r: 0 };
  const draw = () => {
    document.querySelector('.finished').style.clipPath = `circle(${reveal.r}% at 33% 49%)`;
  };
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '.process', start: 'top top', end: '+=240%', pin: true, scrub: 0.6, anticipatePin: 1,
      onUpdate: (self) => {
        const step = Math.min(2, Math.floor(self.progress * 3 - 0.001 * 0));
        count.textContent = `0${Math.max(0, step) + 1} / 03`;
        rail.style.setProperty('--p', `${self.progress * 100}%`);
      },
    },
  });
  tl.fromTo('.sketch img', { scale: 1 }, { scale: 1.05, duration: 3 }, 0)
    .to(chapters[0], { autoAlpha: 0, y: -18, duration: 0.3 }, 0.85)
    .fromTo('.halo', { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power2.out' }, 0.95)
    .fromTo(chapters[1], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 1.05)
    .to(chapters[1], { autoAlpha: 0, y: -18, duration: 0.25 }, 1.9)
    .to('.halo', { scale: 2.6, autoAlpha: 0, duration: 0.5 }, 1.85)
    .to(reveal, { r: 150, duration: 1.1, ease: 'power1.inOut', onUpdate: draw }, 1.9)
    .fromTo(chapters[2], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 2.55)
    .to({}, { duration: 0.45 }, 3);

  /* alianças */
  gsap.utils.toArray('.rings figure').forEach((fig) => {
    gsap.to(fig, { clipPath: 'inset(0 0 0% 0)', duration: 1.3, ease: 'power4.inOut', scrollTrigger: { trigger: fig, start: 'top 85%' } });
  });
  mm.add('(min-width: 1001px)', () => {
    gsap.utils.toArray('[data-speed]').forEach((img) => {
      const s = Number(img.dataset.speed);
      gsap.fromTo(img, { yPercent: -s }, { yPercent: s, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  /* textos que sobem */
  ST.batch('[data-reveal]', {
    start: 'top 88%',
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease, stagger: 0.12, overwrite: true }),
  });

  window.addEventListener('load', () => ST.refresh());
})();
