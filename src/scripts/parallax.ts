/** Parallax lento sulle foto dentro le maschere, hero interna, gruppo foto e fascia a schermo pieno che si apre (clip-path).
    Desktop: effetto pieno. Telefono: versione più leggera (solo transform, opacity e clip-path). Mai con reduced-motion. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let mm: gsap.MatchMedia | undefined;

interface Strength {
  scale: number;
  shift: number;
  drift: number;
  expandFrom: string;
  expandStart: string;
  expandEnd: string;
}

const desktop: Strength = {
  scale: 1.16,
  shift: 6,
  drift: 1,
  expandFrom: 'inset(14% 20% round 999px)',
  expandStart: 'top 85%',
  expandEnd: 'top 5%',
};

const phone: Strength = {
  scale: 1.12,
  shift: 4,
  drift: 0.35,
  expandFrom: 'inset(10% 8% round 44px)',
  expandStart: 'top 92%',
  expandEnd: 'top 12%',
};

function setup(s: Strength, onlyMedia: boolean) {
  gsap.utils.toArray<HTMLElement>('.mask:not(.no-parallax)').forEach((mask) => {
    const img = mask.querySelector('img');
    if (!img) return;
    gsap.set(img, { scale: s.scale });
    gsap.fromTo(
      img,
      { yPercent: -s.shift },
      {
        yPercent: s.shift,
        ease: 'none',
        scrollTrigger: { trigger: mask, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });

  gsap.utils.toArray<HTMLElement>('[data-page-hero]').forEach((hero) => {
    const inner = hero.querySelector<HTMLElement>('[data-ph-inner]');
    const content = hero.querySelector<HTMLElement>('[data-ph-content]');
    const trigger = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
    if (inner) gsap.to(inner, { y: () => hero.offsetHeight * 0.15, ease: 'none', scrollTrigger: { ...trigger, invalidateOnRefresh: true } });
    if (content) gsap.to(content, { y: -60, autoAlpha: 0, ease: 'none', scrollTrigger: { ...trigger, end: 'bottom 40%' } });
  });

  // Su telefono le colonne sono impilate: solo il gruppo foto prende uno scarto, ridotto.
  gsap.utils.toArray<HTMLElement>(onlyMedia ? '.mg[data-drift]' : '[data-drift]').forEach((el) => {
    const drift = Number(el.dataset.drift ?? 0) * s.drift;
    if (!drift) return;
    gsap.to(el, {
      y: drift,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  gsap.utils.toArray<HTMLElement>('[data-expand]').forEach((section) => {
    const frame = section.querySelector<HTMLElement>('[data-expand-frame]');
    const img = frame?.querySelector('img');
    const copy = section.querySelector<HTMLElement>('[data-expand-copy]');
    if (!frame) return;
    gsap.set(frame, { clipPath: s.expandFrom });
    if (img) gsap.set(img, { scale: 1.25 });
    if (copy) gsap.set(copy, { autoAlpha: 0, y: 40 });
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: section, start: s.expandStart, end: s.expandEnd, scrub: 0.6 },
    });
    tl.to(frame, { clipPath: 'inset(0% 0% round 0px)', duration: 1 }, 0);
    if (img) tl.to(img, { scale: 1, duration: 1 }, 0);
    if (copy) tl.to(copy, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' }, 0.6);
  });
}

function init() {
  mm?.revert();
  mm = gsap.matchMedia();
  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    setup(desktop, false);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {};
  });
  mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
    setup(phone, true);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {};
  });
}

document.addEventListener('astro:before-swap', () => mm?.revert());
document.addEventListener('astro:page-load', init);
