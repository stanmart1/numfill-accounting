// Global motion for this site. Runs once on the client before the first page initializes.
import { gsap } from 'gsap';
import { ease, setLoaderExit, setLoaderFormat, setTransition } from '../engine';

export function setupMotion() {
  setLoaderFormat((p) => String(Math.round(p)).padStart(3, '0'));

  // Loader -> hero: the ruled sheet lifts and hands off to the hero intro.
  setLoaderExit((root) => {
    const tl = gsap.timeline();
    tl.to(root.querySelectorAll('[data-loader-out]'), {
      yPercent: -120,
      duration: 0.55,
      ease: ease.inOut,
      stagger: 0.04,
    })
      .to(root.querySelector('.loader__mid'), { yPercent: -18, autoAlpha: 0, duration: 0.5, ease: ease.inOut }, 0)
      .to(root, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.75, ease: ease.inOut }, '-=0.22');
    return tl;
  });

  // Page transition: the ruled ledger sheet sweeps up on leave and lifts on enter.
  setTransition({
    leave: (c) =>
      gsap
        .timeline()
        .set(c, { autoAlpha: 1 })
        .fromTo(c.querySelector('.curtain__panel'), { yPercent: 100 }, { yPercent: 0, duration: 0.62, ease: ease.inOut }),
    enter: (c) =>
      gsap
        .timeline()
        .to(c.querySelector('.curtain__panel'), { yPercent: -100, duration: 0.72, ease: ease.inOut })
        .set(c, { autoAlpha: 0 }),
  });
}
