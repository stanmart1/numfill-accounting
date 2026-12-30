import { gsap, prefersReducedMotion } from '../engine';

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel);
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

export const money = (n: number, digits = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const int = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const pad2 = (n: number) => String(n).padStart(2, '0');

/** Tween a number in an element using tabular numerals. Returns the tween. */
export function countTo(
  el: HTMLElement | null,
  from: number,
  to: number,
  format: (n: number) => string,
  duration = 0.6,
) {
  if (!el) return;
  if (prefersReducedMotion() || duration <= 0) {
    el.textContent = format(to);
    return;
  }
  const box = { v: from };
  gsap.to(box, {
    v: to,
    duration,
    ease: 'power3.out',
    onUpdate: () => { el.textContent = format(box.v); },
    onComplete: () => { el.textContent = format(to); },
  });
}

/** A soft tick sound-free "stamp": scale press in with GSAP on any element. */
export function press(el: Element | null) {
  if (!el || prefersReducedMotion()) return;
  gsap.fromTo(el, { scale: 0.94 }, { scale: 1, duration: 0.32, ease: 'back.out(2.2)' });
}
