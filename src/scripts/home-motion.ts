import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let cleanup: (() => void) | undefined;

function clearMotion() {
  cleanup?.();
  cleanup = undefined;
}

export function initHomeMotion() {
  clearMotion();
  const opening = document.querySelector<HTMLElement>('[data-shrink]');
  const reel = document.querySelector<HTMLElement>('[data-reel]');
  if (!opening && !reel) return;

  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    if (opening) {
      const frame = opening.querySelector<HTMLElement>('[data-shrink-frame]');
        const intro = opening.querySelector<HTMLElement>('[data-intro]');
        if (frame) {
          gsap.set(frame, {
            left: 0,
            top: 0,
            xPercent: 0,
            yPercent: 0,
            width: () => window.innerWidth,
            height: () => window.innerHeight,
          });
          if (intro) gsap.set(intro, { autoAlpha: 0, y: 32 });
        const span = 1467;
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: opening,
            start: 'top top',
            end: `+=${span}`,
            scrub: true,
            invalidateOnRefresh: true,
            refreshPriority: 2,
          },
        });
        const keys = [
          { at: 82, width: 1410, height: 887, left: 15, top: 6 },
          { at: 155, width: 1333, height: 854, left: 54, top: 23 },
          { at: 241, width: 1182, height: 789, left: 129, top: 56 },
          { at: 315, width: 999, height: 711, left: 220, top: 94 },
          { at: 400, width: 746, height: 602, left: 347, top: 149 },
          { at: 477, width: 558, height: 522, left: 441, top: 189 },
          { at: 559, width: 417, height: 461, left: 512, top: 220 },
          { at: 639, width: 336, height: 427, left: 552, top: 236 },
          { at: 716, width: 312, height: 417, left: 564, top: 242 },
          { at: 799, width: 309, height: 411, left: 566, top: 244 },
          { at: 884, width: 300, height: 393, left: 570, top: 254 },
          { at: 959, width: 288, height: 368, left: 576, top: 266 },
          { at: 1033, width: 271, height: 334, left: 584, top: 283 },
          { at: 1117, width: 246, height: 285, left: 597, top: 308 },
          { at: 1199, width: 217, height: 226, left: 612, top: 337 },
          { at: 1283, width: 208, height: 208, left: 616, top: 284 },
          { at: 1364, width: 208, height: 208, left: 616, top: 203 },
          { at: 1439, width: 208, height: 208, left: 616, top: 128 },
          { at: span, width: 208, height: 208, left: 616, top: 100 },
        ];
        const sx = () => window.innerWidth / 1440;
        const sy = () => window.innerHeight / 900;
        let prev = 0;
        for (const key of keys) {
          tl.to(
            frame,
            {
              width: () => key.width * sx(),
              height: () => key.height * sy(),
              left: () => key.left * sx(),
              top: () => key.top * sy(),
              duration: (key.at - prev) / span,
            },
            prev / span,
          );
          prev = key.at;
        }
          if (intro) {
            tl.to(intro, { autoAlpha: 1, y: 0, duration: 0.14, ease: 'expo.out' }, 0.84);
          }
          const title = opening.querySelector<HTMLElement>('[data-opening-title]');
          if (title) tl.to(title, { autoAlpha: 0, y: -60, duration: 0.14, ease: 'power2.in' }, 0);
      }
    }

    if (reel) {
      const photos = gsap.utils.toArray<HTMLElement>('[data-reel-photo]', reel);
      const row = reel.querySelector<HTMLElement>('[data-reel-words]');
      const words = row ? gsap.utils.toArray<HTMLElement>('.reel-word', row) : [];
      if (photos.length > 1 && row && words.length === photos.length) {
        reel.classList.add('is-motion');
        const center = (index: number) => {
          const word = words[index];
          return window.innerWidth / 2 - (word.offsetLeft + word.offsetWidth / 2);
        };
        gsap.set(photos, { autoAlpha: 0 });
        gsap.set(photos[0], { autoAlpha: 1 });
        gsap.set(words, { opacity: 0.5 });
        gsap.set(words[0], { opacity: 1 });
        gsap.set(row, { x: () => center(0) });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: reel,
            start: 'top top',
            end: () => `+=${Math.round(window.innerHeight * 0.9) * (photos.length - 1)}`,
            pin: true,
            scrub: 0.5,
            invalidateOnRefresh: true,
            refreshPriority: 1,
          },
        });

        const hint = reel.querySelector<HTMLElement>('[data-reel-hint]');
        if (hint) tl.to(hint, { autoAlpha: 0, duration: 0.3 }, 0.4);

        photos.slice(1).forEach((photo, index) => {
          const at = index + 1;
          tl.to(photos[at - 1], { autoAlpha: 0, duration: 0.45 }, at);
          tl.to(photo, { autoAlpha: 1, duration: 0.45 }, at);
          tl.to(words[at - 1], { opacity: 0.5, duration: 0.45, ease: 'power3.out' }, at);
          tl.to(words[at], { opacity: 1, duration: 0.45, ease: 'power3.out' }, at);
          tl.to(row, { x: () => center(at), duration: 0.45, ease: 'power3.out' }, at);
        });
      }
    }

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      reel?.classList.remove('is-motion');
    };
  });

  // Telefono: niente pin né ritiro della foto. Ingresso (zoom e titolo che sale), foto che scorre più piano del testo,
  // titolo che sfuma, bordi che si arrotondano, e ogni capitolo del reel con foto in parallax e testo che sale.
  mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
    if (opening) {
      const frame = opening.querySelector<HTMLElement>('[data-shrink-frame]');
      const img = frame?.querySelector<HTMLElement>('img');
      const title = opening.querySelector<HTMLElement>('[data-opening-title]');
      const intro = opening.querySelector<HTMLElement>('[data-intro]');
      const span = () => `+=${Math.round(window.innerHeight * 0.85)}`;
      const scrub = { trigger: opening, start: 'top top', end: span, scrub: true, invalidateOnRefresh: true };

      if (img) {
        gsap.fromTo(img, { scale: 1.32 }, { scale: 1.15, duration: 2.4, ease: 'expo.out' });
        gsap.fromTo(img, { yPercent: 0 }, { yPercent: 7, ease: 'none', scrollTrigger: scrub, overwrite: 'auto' });
      }
      if (title) {
        const [kicker, word, cue] = Array.from(title.children) as HTMLElement[];
        gsap.from([kicker, word], { y: 40, autoAlpha: 0, duration: 1.2, stagger: 0.14, delay: 0.3, ease: 'expo.out' });
        if (cue) gsap.from(cue, { autoAlpha: 0, duration: 1, delay: 1.1 });
        gsap.to(title, { y: -70, autoAlpha: 0, ease: 'none', scrollTrigger: { ...scrub, end: () => `+=${Math.round(window.innerHeight * 0.5)}` } });
      }
      if (frame) {
        gsap.fromTo(
          frame,
          { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)' },
          { clipPath: 'inset(0% 7% 0% 7% round 0px 0px 48px 48px)', ease: 'none', scrollTrigger: scrub },
        );
      }
      if (intro) {
        gsap.from(Array.from(intro.children), {
          y: 36,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: intro, start: 'top 88%', once: true },
        });
      }
    }

    if (reel) {
      gsap.utils.toArray<HTMLElement>('[data-reel-photo]', reel).forEach((photo) => {
        const img = photo.querySelector<HTMLElement>(':scope > img');
        const copy = photo.querySelector<HTMLElement>('.reel-copy');
        if (img) {
          gsap.set(img, { scale: 1.14 });
          gsap.fromTo(
            img,
            { yPercent: -5 },
            { yPercent: 5, ease: 'none', scrollTrigger: { trigger: photo, start: 'top bottom', end: 'bottom top', scrub: true } },
          );
        }
        if (copy) {
          gsap.from(Array.from(copy.children), {
            y: 44,
            autoAlpha: 0,
            duration: 0.9,
            stagger: 0.1,
            ease: 'expo.out',
            scrollTrigger: { trigger: photo, start: 'top 55%', once: true },
          });
        }
      });
    }

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  });

  cleanup = () => mm.revert();
}

document.addEventListener('astro:before-swap', clearMotion);
document.addEventListener('astro:page-load', initHomeMotion);
initHomeMotion();
