// Engine core: framework-agnostic page lifecycle. No DOM access at import time (SSR-safe).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initScroll, resetScroll, scrollToTarget, startScroll, stopScroll } from './scroll';
import { initReveals } from './reveal';
import { initMagnetic } from './interactions';
import { runLoader } from './loader';
import { playEnter, playLeave } from './transition';
import { prefersReducedMotion } from './env';

export { onScroll, scrollState, scrollToTarget, stopScroll, startScroll } from './scroll';
export { setTransition, cancelLeave } from './transition';
export { setLoaderFormat, setLoaderExit } from './loader';
export { ease, isTouch, isMobile, prefersReducedMotion } from './env';
export { gsap, ScrollTrigger };

export type PageFn = (page: { intro: gsap.core.Timeline; path: string }) => void | (() => void);
const pageFns = new Set<PageFn>();
const cleanups: (() => void)[] = [];
let ctx: gsap.Context | null = null;
let intro: gsap.core.Timeline | null = null;
let ready = false;
let booted = false;
let stopGL: (() => void) | null = null;

export function onPage(fn: PageFn) {
  pageFns.add(fn);
  if (ready) runPageFn(fn);
  return () => { pageFns.delete(fn); };
}

function runPageFn(fn: PageFn) {
  ctx?.add(() => {
    const c = fn({ intro: intro!, path: location.pathname });
    if (typeof c === 'function') cleanups.push(c);
  });
}

export function syncFlags() {
  const h = document.documentElement.classList;
  h.add('js', 'is-booted');
  h.toggle('motion', !prefersReducedMotion());
  h.toggle('gl-on', !!document.querySelector('.gl-canvas'));
}

export function refreshMotion() {
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

function initPage(skipIntro = false) {
  syncFlags();
  document.getElementById('cursor')?.classList.remove('is-active');
  ctx = gsap.context(() => {
    intro = initReveals(document, skipIntro);
    initMagnetic(document);
  });
  ready = true;
  pageFns.forEach(runPageFn);
  refreshMotion();
}

function scrollToHash(hash: string) {
  if (!hash || hash === '#') return;
  let id = hash.slice(1);
  try { id = decodeURIComponent(id); } catch { /* keep raw */ }
  const target = document.getElementById(id) || (id === 'top' ? document.body : null);
  if (target) {
    startScroll();
    requestAnimationFrame(() => {
      scrollToTarget(target);
      if (id === 'main') target.focus?.({ preventScroll: true });
    });
  }
}

function markNoGl() {
  document.documentElement.classList.add('no-gl');
}

async function initGL() {
  if (stopGL) return;
  if (prefersReducedMotion() || document.documentElement.classList.contains('no-gl')) return;
  try {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) { markNoGl(); return; }
    const test = document.createElement('canvas');
    if (!test.getContext('webgl2') && !test.getContext('webgl')) { markNoGl(); return; }
  } catch { markNoGl(); return; }
  try {
    const mod = await import('./gl-field');
    if (stopGL) return;
    stopGL = mod.initGLField();
    syncFlags();
  } catch (e) {
    markNoGl();
    console.warn('GL field unavailable; static ink background active.', e);
  }
}

function stopField() {
  stopGL?.();
  stopGL = null;
}

export async function boot(setup?: () => void) {
  if (booted) return;
  booted = true;
  syncFlags();
  initScroll();
  setup?.();
  stopScroll();
  const mobile = typeof matchMedia !== 'undefined' && matchMedia('(max-width: 900px)').matches;
  const late = typeof performance !== 'undefined' && performance.now() > 1500;
  const skipIntro = mobile || late;
  initPage(skipIntro);
  // Small grace for fonts on desktop; mobile lands immediately.
  if (!skipIntro) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 200)),
    ]);
  }
  await runLoader();
  startScroll();
  if (!skipIntro) intro?.play();
  scrollToHash(location.hash);
  // Lazy-load the GL field only after the first paint.
  const launchGL = () => { void initGL(); };
  if (typeof requestIdleCallback !== 'undefined') {
    requestIdleCallback(launchGL, { timeout: 1800 });
  } else {
    requestAnimationFrame(launchGL);
  }
}

export async function leave() {
  stopScroll();
  await playLeave();
}

export function cleanup() {
  if (!ready) return;
  ready = false;
  stopField();
  cleanups.splice(0).forEach((c) => c());
  ctx?.revert();
  ctx = null;
}

export async function enter({ transition = true, scrollTop = true, hash = '' } = {}) {
  if (!booted) return;
  cleanup();
  if (scrollTop) resetScroll();
  initPage();
  if (hash) scrollToHash(hash);
  if (transition) {
    const lift = playEnter();
    intro?.play();
    await lift;
  } else {
    intro?.play();
  }
  startScroll();
  void initGL();
}
