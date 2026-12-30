// Global chrome: command palette, copy buttons, header progress, chapter rail, footer word.
import { navigate } from 'astro:transitions/client';
import { gsap, onScroll, onPage, prefersReducedMotion, ScrollTrigger, scrollToTarget, startScroll, stopScroll } from '../engine';
import { $, $$ } from './util';

function hashTarget(hash: string): HTMLElement | null {
  if (!hash) return null;
  let id = hash.slice(1);
  try { id = decodeURIComponent(id); } catch { /* keep raw */ }
  return document.getElementById(id) || (id === 'top' ? document.body : null);
}

function sameDocumentHash(url: URL): boolean {
  return url.origin === location.origin && url.pathname === location.pathname && !!url.hash;
}

function goToSameDocumentHash(url: URL) {
  const id = url.hash.slice(1);
  void navigate(url.href, { history: 'auto' })
    .then(() => {
      const target = hashTarget(url.hash);
      if (!target) return;
      startScroll();
      scrollToTarget(target);
      if (id === 'main') target.focus?.({ preventScroll: true });
    })
    .catch(() => { location.href = url.href; });
}

export function initGlobals() {
  onPage(() => {
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const reduced = prefersReducedMotion();

    // Keyboard hint glyph
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    $$('[data-kbd-hint]').forEach((k) => { k.textContent = isMac ? '⌘K' : 'Ctrl K'; });
    document.documentElement.dataset.platform = isMac ? 'mac' : 'other';

    /* ----------------------------- Palette ----------------------------- */
    const palette = $('#palette') as HTMLElement | null;
    const input = $('#palette-input') as HTMLInputElement | null;
    const items = $$('[data-palette-item]', palette ?? document);
    const empty = $('.palette__empty', palette ?? document);
    let activeIndex = 0;
    let open = false;
    let lastFocus: HTMLElement | null = null;

    const visibleItems = () => items.filter((i) => !i.classList.contains('is-hidden'));

    function setActive(index: number) {
      const vis = visibleItems();
      if (!vis.length) { activeIndex = -1; return; }
      activeIndex = (index + vis.length) % vis.length;
      items.forEach((i) => { i.classList.remove('is-active'); i.setAttribute('aria-selected', 'false'); });
      const cur = vis[activeIndex];
      cur.classList.add('is-active');
      cur.setAttribute('aria-selected', 'true');
      input?.setAttribute('aria-activedescendant', cur.id);
      cur.scrollIntoView({ block: 'nearest' });
    }

    function filter(q: string) {
      const term = q.trim().toLowerCase();
      let shown = 0;
      items.forEach((i) => {
        const hay = i.dataset.search || '';
        const hit = !term || term.split(/\s+/).every((w) => hay.includes(w));
        i.classList.toggle('is-hidden', !hit);
        if (hit) shown++;
      });
      if (empty) empty.hidden = shown > 0;
      setActive(0);
    }

    async function copyText(text: string) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch { ok = false; }
        ta.remove();
        return ok;
      }
    }

    function openPalette() {
      if (!palette || open) return;
      open = true;
      lastFocus = document.activeElement as HTMLElement | null;
      palette.hidden = false;
      document.documentElement.classList.add('palette-open');
      stopScroll();
      if (input) {
        input.value = '';
        filter('');
        requestAnimationFrame(() => input.focus());
      }
      const box = $('.palette__box', palette);
      if (box && !reduced) {
        gsap.fromTo(box, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.34, ease: 'expo.out' });
        gsap.fromTo(items, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.025, ease: 'power3.out', delay: 0.04 });
      }
    }

    function closePalette(restore = true) {
      if (!palette || !open) return;
      open = false;
      palette.hidden = true;
      document.documentElement.classList.remove('palette-open');
      startScroll();
      if (restore) (lastFocus || $<HTMLElement>('[data-palette-open]'))?.focus?.();
    }

    function runItem(item: HTMLElement) {
      const action = item.dataset.action;
      const href = item.dataset.href;
      if (action === 'copy-demo') {
        void copyText('./scripts/demo');
        item.querySelector('.palette__hint')!.textContent = 'Copied ./scripts/demo';
        return;
      }
      if (!href) return;
      closePalette(false);
      if (href.startsWith('mailto:') || href.startsWith('http')) {
        window.open(href, href.startsWith('http') ? '_blank' : '_self', 'noopener');
        return;
      }
      if (href.startsWith('/#') || href.startsWith('#')) {
        const url = new URL(href, location.href);
        if (sameDocumentHash(url) && hashTarget(url.hash)) goToSameDocumentHash(url);
        else void navigate(url.href).catch(() => { window.location.href = url.href; });
      } else {
        void navigate(href).catch(() => { window.location.href = href; });
      }
    }

    document.addEventListener('click', (e) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      if (t.closest('[data-palette-open]')) { e.preventDefault(); openPalette(); return; }
      if (t.closest('[data-palette-close]')) { closePalette(); return; }
      const item = t.closest<HTMLElement>('[data-palette-item]');
      if (item && palette?.contains(item)) { e.preventDefault(); runItem(item); }
    }, { signal });

    input?.addEventListener('input', () => filter(input.value), { signal });
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(activeIndex + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(activeIndex - 1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        const cur = visibleItems()[activeIndex];
        if (cur) runItem(cur);
      } else if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
      else if (e.key === 'Tab') {
        // Keep focus in the palette input/box.
        e.preventDefault();
      }
    }, { signal });

    document.addEventListener('keydown', (e) => {
      const mod = isMac ? e.metaKey : e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) closePalette(); else openPalette();
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        closePalette();
      } else if (open && e.key === 'Tab') {
        e.preventDefault();
      }
    }, { signal });

    /* ---------------------------- Hash links ------------------------------ */
    // Same-page menu/anchor links: let Astro manage the history entry (so back/forward
    // and cross-page returns stay in sync with the router), then scroll ourselves because
    // the router's intra-page hash shortcut does not move the page.
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
      let url: URL;
      try { url = new URL(link.href, location.href); } catch { return; }
      if (!sameDocumentHash(url) || !hashTarget(url.hash)) return;
      e.preventDefault();
      e.stopPropagation();
      goToSameDocumentHash(url);
    }, { capture: true, signal });

    window.addEventListener('hashchange', () => {
      const target = hashTarget(location.hash);
      if (!target) return;
      startScroll();
      scrollToTarget(target);
    }, { signal });

    // Stateless history entries can come from native fragment navigation. If one belongs
    // to another route than the DOM currently showing, reload so content never goes stale.
    window.addEventListener('popstate', (e) => {
      if (e.state !== null) return;
      const route = location.pathname.startsWith('/sandbox') ? 'sandbox' : 'home';
      if (document.body.dataset.page !== route) {
        location.reload();
        return;
      }
      const target = hashTarget(location.hash);
      if (target) {
        requestAnimationFrame(() => {
          startScroll();
          scrollToTarget(target);
        });
      }
    }, { signal });

    /* ---------------------------- Copy buttons --------------------------- */
    $$<HTMLButtonElement>('[data-copy]').forEach((btn) => {
      const label = btn.textContent;
      btn.addEventListener('click', async () => {
        const srcId = btn.dataset.copySrc;
        const src = srcId ? document.getElementById(srcId) : null;
        const text = src?.textContent ?? '';
        const ok = await copyText(text);
        btn.textContent = ok ? 'Copied' : 'Press Ctrl+C';
        btn.classList.add('is-copied');
        window.setTimeout(() => { btn.textContent = label; btn.classList.remove('is-copied'); }, 1800);
      }, { signal });
    });

    /* --------------------------- Header progress -------------------------- */
    const bar = $('[data-progress-bar]');
    if (bar) {
      const apply = (p: number) => { bar.style.transform = `scaleX(${Math.max(0, Math.min(1, p))})`; };
      apply(0);
      const off = onScroll((s) => apply(s.progress));
      signal.addEventListener('abort', off);
      if (reduced) apply(0);
    }

    /* ----------------------------- Back to top ---------------------------- */
    const toTop = $<HTMLButtonElement>('[data-totop]');
    if (toTop) {
      const updateTop = (y: number) => {
        toTop.classList.toggle('is-visible', y > Math.max(420, window.innerHeight * 0.6));
      };
      updateTop(window.scrollY);
      const off = onScroll((s) => updateTop(s.y));
      signal.addEventListener('abort', off);
      toTop.addEventListener('click', () => scrollToTarget(0), { signal });
    }

    /* ------------------------------- Rail -------------------------------- */
    const railLinks = $$('[data-rail-link]');
    if (railLinks.length) {
      const sections = railLinks
        .map((l) => document.getElementById(l.dataset.railLink || ''))
        .filter((s): s is HTMLElement => !!s);
      let activeId = '';
      const update = () => {
        const probe = window.scrollY + window.innerHeight * 0.35;
        let current = sections[0]?.id ?? '';
        for (const s of sections) {
          if (s.offsetTop <= probe) current = s.id;
        }
        if (current === activeId) return;
        activeId = current;
        railLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.railLink === current));
      };
      update();
      const off = onScroll(update);
      signal.addEventListener('abort', off);
      ScrollTrigger.addEventListener('refresh', update);
      signal.addEventListener('abort', () => ScrollTrigger.removeEventListener('refresh', update));
    }

    return () => {
      ctrl.abort();
      if (open) { open = false; document.documentElement.classList.remove('palette-open'); startScroll(); }
    };
  });
}
