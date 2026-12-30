// Page transitions. "The ruled sheet": a ledger sheet with ruled lines sweeps up on leave
// and lifts away on enter, carrying the ink line across pages.
import { gsap } from 'gsap';
import { ease, prefersReducedMotion } from './env';

export type Transition = {
  leave: (curtain: HTMLElement) => Promise<unknown> | gsap.core.Animation;
  enter: (curtain: HTMLElement) => Promise<unknown> | gsap.core.Animation;
};

let current: Transition = {
  leave: (c) => gsap.timeline()
    .set(c, { autoAlpha: 1 })
    .fromTo(c.querySelector('.curtain__panel'), { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: ease.inOut }),
  enter: (c) => gsap.timeline()
    .to(c.querySelector('.curtain__panel'), { yPercent: -100, duration: 0.8, ease: ease.inOut })
    .set(c, { autoAlpha: 0 }),
};

const reduced: Transition = {
  leave: (c) => gsap.timeline().set(c, { autoAlpha: 1 }).fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.15 }),
  enter: (c) => gsap.to(c, { autoAlpha: 0, duration: 0.15 }),
};

export const setTransition = (t: Transition) => { current = t; };
const pick = () => (prefersReducedMotion() ? reduced : current);
const curtain = () => document.getElementById('curtain') as HTMLElement;

let activeAnim: gsap.core.Animation | null = null;
let activeCancel: (() => void) | null = null;

function run(kind: 'leave' | 'enter'): Promise<void> {
  // A newer transition (or an aborted one) supersedes whatever is still playing.
  if (activeCancel) activeCancel();
  const c = curtain();
  if (!c) return Promise.resolve();
  const result = pick()[kind](c);
  const anim = result as gsap.core.Animation;
  const hasKill = !!anim && typeof anim.kill === 'function';
  if (hasKill) activeAnim = anim;
  return new Promise<void>((resolve) => {
    let done = false;
    const cancel = () => {
      if (done) return;
      done = true;
      if (activeCancel === cancel) activeCancel = null;
      if (activeAnim === anim) activeAnim = null;
      if (hasKill) anim.kill();
      resolve();
    };
    const finish = () => {
      if (done) return;
      done = true;
      if (activeCancel === cancel) activeCancel = null;
      if (activeAnim === anim) activeAnim = null;
      resolve();
    };
    activeCancel = cancel;
    Promise.resolve(result).then(finish, finish);
  });
}

export const playLeave = () => run('leave');
export const playEnter = () => run('enter');

/** Stop an in-flight leave (navigation aborted) and lift the curtain back out. */
export const cancelLeave = () => {
  if (activeCancel) activeCancel();
  const c = curtain();
  if (!c) return Promise.resolve();
  const style = getComputedStyle(c);
  if (style.visibility === 'hidden' || style.opacity === '0') return Promise.resolve();
  return run('enter');
};
