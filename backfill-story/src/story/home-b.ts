// Home widgets part B: correction, lock, reconciliation & reports, extension, run.
import { gsap, onPage, prefersReducedMotion, ScrollTrigger } from '../engine';
import { $, $$, clamp, countTo, int, money, press } from './util';
import {
  apiEndpoints,
  codeTabs,
  instanceCompanies,
  reportData,
  reportTabs,
  type ReportSet,
} from '../data/story';

/* ------------------------------------------------------------------ */
/* 05 Correction                                                       */
/* ------------------------------------------------------------------ */

export function initCorrection() {
  onPage(() => {
    const root = $('[data-corr]');
    if (!root) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const reduced = prefersReducedMotion();

    const form = $<HTMLFormElement>('[data-corr-form]', root);
    const input = $<HTMLInputElement>('[data-corr-input]', root);
    const resetBtn = $<HTMLButtonElement>('[data-corr-reset]', root);
    const compareBtn = $<HTMLButtonElement>('[data-corr-compare]', root);
    const compareView = $('[data-corr-compareview]', root);
    const badge = $('[data-corr-badge]', root);
    const totals = $('[data-corr-totals]', root);
    const status = $('[data-corr-status]', root);
    const revGroup = $('[data-cgroup="rev"]', root);
    const repGroup = $('[data-cgroup="rep"]', root);
    const repDr = $('[data-rep-dr]', root);
    const repCr = $('[data-rep-cr]', root);
    const barDr = $('[data-bal-dr]', root);
    const barCr = $('[data-bal-cr]', root);
    const numDr = $('[data-bal-dr-num]', root);
    const numCr = $('[data-bal-cr-num]', root);
    if (!form || !input || !revGroup || !repGroup) return;

    const BASE = 892.4;
    const SCALE_MAX = 2729.8;
    let corrected = false;
    let current = BASE;
    let compare = false;

    function setBars(total: number, animate: boolean) {
      const s = clamp(total / SCALE_MAX, 0.18, 1);
      if (!animate || reduced) gsap.set([barDr, barCr], { scaleY: s });
      else gsap.to([barDr, barCr], { scaleY: s, duration: 0.7, ease: 'expo.out', overwrite: true });
    }

    function setBadge() {
      if (!badge) return;
      badge.innerHTML = '<i aria-hidden="true"></i> Dr = Cr · balanced';
    }

    function reveal(el: Element | null, delay = 0) {
      if (!el || reduced) return;
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.5, delay, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
      );
    }

    function applyCorrection(amount: number, animate: boolean) {
      const first = !corrected;
      const prevTotal = corrected ? BASE + BASE + current : BASE;
      corrected = true;
      current = amount;

      if (repDr) repDr.textContent = money(amount);
      if (repCr) repCr.textContent = money(amount);

      const wasHidden = revGroup!.hidden;
      revGroup!.hidden = false;
      repGroup!.hidden = false;
      if (wasHidden) {
        reveal(revGroup, 0);
        reveal(repGroup, 0.1);
      } else if (animate && !reduced) {
        gsap.fromTo(repGroup!, { scale: 0.985 }, { scale: 1, duration: 0.35, ease: 'back.out(2)', clearProps: 'transform' });
      }

      const total = BASE + BASE + amount;
      if (totals) totals.textContent = `Dr ${money(total)} · Cr ${money(total)}`;
      countTo(numDr, prevTotal, total, (n) => `$${money(n)}`, animate ? 0.7 : 0);
      countTo(numCr, prevTotal, total, (n) => `$${money(n)}`, animate ? 0.7 : 0);
      setBars(total, animate);
      setBadge();

      if (status) {
        status.textContent = first
          ? `Reversal JE-2046 and repost JE-2047 appended for ${money(amount)}. JE-2043 stays exactly as posted. Debits and credits both total ${money(total)}.`
          : `Repost JE-2047 updated to ${money(amount)} on the next pass. The reversal still offsets the original, and debits and credits both total ${money(total)}.`;
      }
      press(repGroup);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = parseFloat(input.value);
      if (!Number.isFinite(v) || v <= 0 || v > 999999) {
        if (status) status.textContent = 'Enter a corrected amount between $0.01 and $999,999.00. Nothing changed.';
        input.focus();
        return;
      }
      applyCorrection(Math.round(v * 100) / 100, true);
    }, { signal });

    resetBtn?.addEventListener('click', () => {
      corrected = false;
      current = BASE;
      revGroup.hidden = true;
      repGroup.hidden = true;
      input.value = '945.00';
      if (totals) totals.textContent = 'Dr 892.40 · Cr 892.40';
      if (numDr) numDr.textContent = '$892.40';
      if (numCr) numCr.textContent = '$892.40';
      setBars(BASE, true);
      setBadge();
      if (status) status.textContent = 'Original entry posted. Press Reverse & repost to correct it.';
      press(repGroup);
    }, { signal });

    compareBtn?.addEventListener('click', () => {
      compare = !compare;
      compareBtn.setAttribute('aria-pressed', compare ? 'true' : 'false');
      if (compareView) compareView.hidden = !compare;
      if (compare) reveal(compareView, 0);
    }, { signal });

    setBars(BASE, false);
    return () => ctrl.abort();
  });
}

/* ------------------------------------------------------------------ */
/* 06 Lock                                                             */
/* ------------------------------------------------------------------ */

const LOCK_MONTHS = ['October 2026', 'November 2026', 'December 2026', 'January 2027'];
const LOCK_SEALS = ['OCT 2026', 'NOV 2026', 'DEC 2026', 'JAN 2027'];

export function initLock() {
  onPage(() => {
    const root = $('[data-lock]');
    if (!root) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const reduced = prefersReducedMotion();

    const months = $$<HTMLButtonElement>('[data-month]', root);
    const monthName = $('[data-lock-month]', root);
    const statePill = $('[data-lock-state]', root);
    const amountInput = $<HTMLInputElement>('[data-lock-amount]', root);
    const postBtn = $<HTMLButtonElement>('[data-lock-post]', root);
    const postLabel = $('[data-lock-post-label]', root);
    const forwardBtn = $<HTMLButtonElement>('[data-lock-forward]', root);
    const msg = $('[data-lock-msg]', root);
    const forwardRow = $('[data-lock-forwardrow]', root);
    const fwdAmts = $$('[data-fwd-amt]', root);
    const seal = $('[data-lock-seal]', root);
    const sealMonth = $('[data-seal-month]', root);
    if (!months.length || !monthName || !statePill || !msg) return;

    let current = 2;

    function setSeal(closed: boolean, i: number, animate: boolean) {
      if (!seal) return;
      if (sealMonth) sealMonth.textContent = LOCK_SEALS[i] ?? LOCK_SEALS[2]!;
      if (!closed) {
        if (reduced) gsap.set(seal, { autoAlpha: 0, scale: 0.94 });
        else gsap.to(seal, { autoAlpha: 0, scale: 0.94, duration: 0.22, ease: 'power2.in', overwrite: true });
        return;
      }
      if (!animate || reduced) {
        gsap.set(seal, { autoAlpha: 1, scale: 1 });
        return;
      }
      gsap.fromTo(
        seal,
        { autoAlpha: 0, scale: 1.5 },
        { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)', overwrite: true },
      );
    }

    function resetMessage(i: number) {
      if (!msg) return;
      msg.classList.remove('is-refused', 'is-ok');
      msg.textContent = i < 3
        ? `${LOCK_MONTHS[i]} is closed. A backdated edit will be refused.`
        : 'January 2027 is open. Forward corrections post here and link back to JE-2043.';
    }

    function selectMonth(i: number, message?: string, animateSeal = true) {
      current = clamp(i, 0, 3);
      const closed = current < 3;
      months.forEach((m, idx) => {
        const on = idx === current;
        m.classList.toggle('is-active', on);
        m.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (monthName) monthName.textContent = LOCK_MONTHS[current];
      if (statePill) {
        statePill.className = closed ? 'pill pill--void' : 'pill pill--posted';
        statePill.dataset.state = closed ? 'closed' : 'open';
        statePill.textContent = closed ? 'closed' : 'open';
      }
      if (postLabel) postLabel.textContent = `Post to ${LOCK_MONTHS[current]}`;
      if (forwardBtn) forwardBtn.hidden = true;
      if (forwardRow) forwardRow.hidden = true;
      resetMessage(current);
      if (message && msg) msg.textContent = message;
      setSeal(closed, current, animateSeal);
      if (!reduced) {
        gsap.fromTo(
          $('.lockpanel__sheet', root!),
          { autoAlpha: 0.35, y: 6 },
          { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
        );
      }
    }

    months.forEach((m, i) => {
      m.addEventListener('click', () => selectMonth(i), { signal });
    });

    postBtn?.addEventListener('click', () => {
      const amt = parseFloat(amountInput?.value ?? '');
      if (!Number.isFinite(amt) || amt <= 0 || amt > 999999) {
        if (msg) {
          msg.classList.remove('is-ok');
          msg.classList.add('is-refused');
          msg.textContent = 'Enter a corrected amount between $0.01 and $999,999.00. Nothing was posted.';
        }
        amountInput?.focus();
        return;
      }
      const fixed = Math.round(amt * 100) / 100;

      if (current < 3) {
        if (msg) {
          msg.classList.remove('is-ok');
          msg.classList.add('is-refused');
          msg.textContent = `Refused. ${LOCK_MONTHS[current]} is closed; the planner closed-period check fails closed. Nothing posts and no closed entry is touched.`;
        }
        if (forwardBtn) forwardBtn.hidden = false;
        press(postBtn);
        if (!reduced && msg) {
          gsap.fromTo(msg, { x: -5 }, { x: 0, duration: 0.45, ease: 'elastic.out(1, 0.45)', clearProps: 'transform' });
        }
        if (!reduced && seal) {
          gsap.fromTo(seal, { scale: 1.07 }, { scale: 1, duration: 0.45, ease: 'back.out(2.2)', overwrite: true });
        }
        return;
      }

      if (msg) {
        msg.classList.remove('is-refused');
        msg.classList.add('is-ok');
        msg.textContent = `Posted forward on Jan 04, 2027 at ${money(fixed)}. January 2027 stays open; December 2026 stays closed and the new entry links back to JE-2043.`;
      }
      fwdAmts.forEach((el) => { el.textContent = money(fixed); });
      if (forwardRow) {
        forwardRow.hidden = false;
        if (!reduced) {
          gsap.fromTo(
            forwardRow,
            { autoAlpha: 0, y: 10 },
            { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
          );
        }
      }
      if (forwardBtn) forwardBtn.hidden = true;
      press(forwardRow);
    }, { signal });

    forwardBtn?.addEventListener('click', () => {
      selectMonth(3, 'Moved to the open period, January 2027. Set the corrected amount and press Post to January 2027; the correction lands forward and links back to JE-2043.');
      amountInput?.focus();
    }, { signal });

    selectMonth(2, undefined, false);
    return () => ctrl.abort();
  });
}

/* ------------------------------------------------------------------ */
/* 07 Reconciliation + reports                                         */
/* ------------------------------------------------------------------ */

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl<K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number>) {
  const el = document.createElementNS(SVG_NS, name);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

export function initReports() {
  onPage(() => {
    const recon = $('[data-recon]');
    const root = $('[data-reports]');
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const reduced = prefersReducedMotion();

    /* ---- Bank matching ---- */
    if (recon) {
      const rows = $$('[data-recon-row]', recon);
      const status = $('[data-recon-status]', recon);
      let confirmed = 0;
      rows.forEach((row) => {
        const btn = $<HTMLButtonElement>('[data-recon-btn]', row);
        const done = $('[data-recon-done]', row);
        btn?.addEventListener('click', () => {
          if (row.classList.contains('is-done')) return;
          row.classList.add('is-done');
          btn.hidden = true;
          if (done) done.hidden = false;
          confirmed += 1;
          press(row);
          if (status) {
            status.textContent = confirmed >= rows.length
              ? `All ${rows.length} bank lines reconciled to the ledger. A person confirmed every match; nothing posted on its own.`
              : `${confirmed} of ${rows.length} matches confirmed. The rest stay suggestions until a person confirms them.`;
          }
        }, { signal });
      });
    }

    if (!root) return;

    const tabs = $$<HTMLButtonElement>('[data-rep-tab]', root);
    const cuts = $$<HTMLButtonElement>('[data-rep-cut]', root);
    const rowsEl = $('[data-rep-rows]', root);
    const noteEl = $('[data-rep-note]', root);
    const chart = $<SVGSVGElement>('[data-rep-chart]', root);
    const caption = $('[data-rep-caption]', root);
    const panel = $('#rep-panel');
    if (!tabs.length || !cuts.length || !rowsEl || !chart) return;

    let tab: string = reportTabs[0];
    let cutoff: 'dec' | 'nov' = 'dec';
    let manualScrollIndex: number | null = null;
    let lastScrollIndex = 0;

    function renderChart(set: ReportSet) {
      if (!chart) return;
      chart.replaceChildren();
      const baseY = 214;
      const topY = 38;
      const left = 26;
      const right = 396;
      const plotH = baseY - topY;
      const items = set.chart;
      const max = Math.max(1, ...items.map((i) => Math.abs(i.value)));
      const step = (right - left) / Math.max(1, items.length);
      const barW = Math.min(74, step * 0.5);

      chart.appendChild(svgEl('line', { x1: left, x2: right, y1: baseY, y2: baseY, class: 'chart__axis' }));

      const bars: SVGRectElement[] = [];
      items.forEach((item, i) => {
        const cx = left + step * i + step / 2;
        const h = item.value === 0 ? 2 : Math.max(3, (Math.abs(item.value) / max) * plotH);
        const x = cx - barW / 2;
        const y = baseY - h;
        const rect = svgEl('rect', {
          x: (Math.round(x * 10) / 10),
          y: Math.round(y),
          width: Math.round(barW * 10) / 10,
          height: Math.round(h),
          rx: 1,
          class: 'chart__bar',
        });
        if (item.value === 0) rect.setAttribute('opacity', '0.25');
        chart.appendChild(rect);
        bars.push(rect);

        const val = svgEl('text', {
          x: cx,
          y: Math.round(y) - 8,
          'text-anchor': 'middle',
          class: 'chart__val',
        });
        val.textContent = int(item.value);
        chart.appendChild(val);

        const lbl = svgEl('text', { x: cx, y: baseY + 20, 'text-anchor': 'middle', class: 'chart__label' });
        lbl.textContent = item.label;
        chart.appendChild(lbl);
      });

      const when = cutoff === 'dec' ? 'December 31, 2026' : 'November 30, 2026';
      chart.setAttribute('aria-label', `${tab} bar chart at ${when} for Wavelength Labs, synthetic sample data`);
      if (caption) caption.textContent = `Wavelength Labs · synthetic sample · ${cutoff === 'dec' ? 'Dec 31, 2026' : 'Nov 30, 2026'} cutoff · USD`;

      if (!reduced) {
        bars.forEach((b, i) => {
          gsap.from(b, {
            scaleY: 0,
            transformOrigin: '50% 100%',
            duration: 0.55,
            delay: i * 0.05,
            ease: 'power3.out',
          });
        });
      }
    }

    function renderReport(animate: boolean) {
      const set = reportData[cutoff][tab];
      if (!set) return;
      rowsEl!.replaceChildren();
      set.rows.forEach((r) => {
        const row = document.createElement('div');
        row.className = r.kind === 'total' ? 'rep__row is-total' : 'rep__row';
        const l = document.createElement('span');
        l.textContent = r.label;
        const v = document.createElement('span');
        v.className = 'mono ta-r';
        v.textContent = int(r.value);
        row.append(l, v);
        rowsEl!.appendChild(row);
      });
      if (noteEl) noteEl.textContent = set.note;
      if (animate && !reduced) {
        gsap.fromTo(
          Array.from(rowsEl!.children),
          { autoAlpha: 0, y: 7 },
          { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.035, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
        );
      }
      renderChart(set);
    }

    function renderTabs() {
      tabs.forEach((t, i) => {
        const on = t.dataset.repTab === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (on && panel) panel.setAttribute('aria-labelledby', `reptab-${i}`);
      });
    }

    function pickTab(next: string, focus = false, fromScroll = false) {
      if (!reportTabs.includes(next as (typeof reportTabs)[number])) return;
      if (!fromScroll) manualScrollIndex = lastScrollIndex;
      if (next === tab) {
        renderTabs();
        if (focus) tabs.find((t) => t.dataset.repTab === tab)?.focus();
        return;
      }
      tab = next;
      renderTabs();
      renderReport(true);
      if (focus) tabs.find((t) => t.dataset.repTab === tab)?.focus();
    }

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pickTab(t.dataset.repTab || ''), { signal });
      t.addEventListener('keydown', (e) => {
        let idx = -1;
        if (e.key === 'ArrowRight') idx = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') idx = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') idx = 0;
        else if (e.key === 'End') idx = tabs.length - 1;
        if (idx >= 0) {
          e.preventDefault();
          pickTab(tabs[idx]?.dataset.repTab || '', true);
        }
      }, { signal });
    });

    cuts.forEach((c) => {
      c.addEventListener('click', () => {
        const next = c.dataset.repCut === 'nov' ? 'nov' : 'dec';
        if (next === cutoff) return;
        cutoff = next;
        cuts.forEach((x) => {
          const on = x === c;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        renderReport(true);
      }, { signal });
    });

    renderTabs();
    renderReport(false);

    let scrollTrigger: ScrollTrigger | null = null;
    const pinEl = $<HTMLElement>('[data-rep-pin]') ?? root;
    const hdrEl = $<HTMLElement>('.hdr');
    let pinned = false;

    function canPin() {
      if (reduced || !pinEl.classList.contains('rep-pin')) return false;
      const hdrH = hdrEl?.offsetHeight || 63;
      return window.innerHeight - hdrH - 16 >= root!.offsetHeight;
    }

    function syncPin() {
      const hdrH = hdrEl?.offsetHeight || 63;
      pinEl.style.setProperty('--rep-hdr', `${hdrH}px`);
      const want = canPin();
      if (want !== pinned) {
        pinned = want;
        pinEl.classList.toggle('is-pinned', pinned);
      }
      return pinned;
    }

    function buildTrigger() {
      scrollTrigger?.kill();
      scrollTrigger = null;
      if (reduced) return;
      scrollTrigger = ScrollTrigger.create({
        trigger: pinned ? pinEl : root,
        start: pinned ? 'top top' : 'top 78%',
        end: pinned ? 'bottom bottom' : 'bottom 22%',
        onUpdate: (self) => {
          const idx = clamp(Math.floor(self.progress * reportTabs.length), 0, reportTabs.length - 1);
          if (idx === lastScrollIndex) return;
          lastScrollIndex = idx;
          if (manualScrollIndex !== null) {
            if (idx === manualScrollIndex) return;
            manualScrollIndex = null;
          }
          pickTab(reportTabs[idx], false, true);
        },
      });
    }

    syncPin();
    buildTrigger();

    let resizeRaf = 0;
    const onResize = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        const before = pinned;
        pinEl.style.setProperty('--rep-hdr', `${hdrEl?.offsetHeight || 63}px`);
        if (canPin() !== before) {
          syncPin();
          buildTrigger();
        }
      });
    };
    window.addEventListener('resize', onResize, { signal });

    return () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      scrollTrigger?.kill();
      ctrl.abort();
    };
  });
}

/* ------------------------------------------------------------------ */
/* 08 Security: company switcher                                       */
/* ------------------------------------------------------------------ */

type CompanyKey = keyof typeof instanceCompanies;

export function initInstance() {
  onPage(() => {
    const root = $('[data-tenant]');
    if (!root) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const reduced = prefersReducedMotion();

    const btns = $$<HTMLButtonElement>('[data-company]', root);
    const panel = $('[data-tenant-panel]', root);
    const ring = $('.tenant__ring', root);
    const tag = $('[data-tenant-tag]', root);
    const rowsEl = $('[data-tenant-rows]', root);
    const policy = $('[data-tenant-policyin]', root);
    if (!btns.length || !panel || !rowsEl) return;
    const rowsBox = rowsEl;

    let current: CompanyKey = 'wavelength';

    function render(animate: boolean) {
      const c = instanceCompanies[current];
      if (!c) return;
      if (tag) tag.textContent = c.tag;
      if (policy) policy.textContent = c.policy;
      rowsBox.replaceChildren();
      c.entries.forEach((e) => {
        const li = document.createElement('li');
        const id = document.createElement('span');
        id.className = 'mono tenant__id';
        id.textContent = e.id;
        const memo = document.createElement('span');
        memo.className = 'tenant__memo';
        memo.textContent = e.memo;
        const amt = document.createElement('span');
        amt.className = 'mono num';
        amt.textContent = e.amount.toLocaleString('en-US', { maximumFractionDigits: 2 });
        li.append(id, memo, amt);
        rowsBox.appendChild(li);
      });

      btns.forEach((b) => {
        const on = b.dataset.company === current;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });

      if (animate && !reduced) {
        if (ring) {
          gsap.fromTo(
            ring,
            { autoAlpha: 0, scale: 0.94 },
            { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'expo.out', clearProps: 'transform,opacity,visibility' },
          );
        }
        gsap.fromTo(
          Array.from(rowsBox.children),
          { autoAlpha: 0, x: -8 },
          { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
        );
        gsap.fromTo(
          [tag, policy],
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.4, ease: 'power2.out', clearProps: 'opacity,visibility' },
        );
      }
    }

    btns.forEach((b) => {
      b.addEventListener('click', () => {
        const key = (b.dataset.company === 'cedar' ? 'cedar' : 'wavelength') as CompanyKey;
        if (key === current) return;
        current = key;
        render(true);
        press(panel);
      }, { signal });
    });

    render(false);
    return () => ctrl.abort();
  });
}

/* ------------------------------------------------------------------ */
/* 08 Extension: code tabs, request simulator, scope checker           */
/* ------------------------------------------------------------------ */

export function initExtension() {
  onPage(() => {
    const root = $('[data-extension]');
    if (!root) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const reduced = prefersReducedMotion();

    /* ---- Code tabs ---- */
    const codeMap: Record<string, string> = {
      curl: codeTabs.curl,
      typescript: codeTabs.ts,
      webhook: codeTabs.webhook,
    };
    const tabs = $$<HTMLButtonElement>('[data-code-tab]', root);
    const codeEl = $('[data-code-block]', root);
    let activeCode = 'curl';

    function pickCode(next: string, focus = false) {
      if (!(next in codeMap)) return;
      activeCode = next;
      tabs.forEach((t) => {
        const on = t.dataset.codeTab === next;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      if (codeEl) {
        codeEl.textContent = codeMap[next] ?? '';
        if (!reduced) gsap.fromTo(codeEl.parentElement!, { autoAlpha: 0.4 }, { autoAlpha: 1, duration: 0.3, ease: 'power2.out', clearProps: 'opacity,visibility' });
      }
    }

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pickCode(t.dataset.codeTab || ''), { signal });
      t.addEventListener('keydown', (e) => {
        let idx = -1;
        if (e.key === 'ArrowRight') idx = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') idx = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') idx = 0;
        else if (e.key === 'End') idx = tabs.length - 1;
        if (idx >= 0) {
          e.preventDefault();
          pickCode(tabs[idx]?.dataset.codeTab || '', true);
        }
      }, { signal });
    });

    /* ---- Request simulator ---- */
    const select = $<HTMLSelectElement>('[data-sim-select]', root);
    const sendBtn = $<HTMLButtonElement>('[data-sim-send]', root);
    const scopeEl = $('[data-sim-scope]', root);
    const idemEl = $('[data-sim-idem]', root);
    const simStatus = $('[data-sim-status]', root);
    const simBody = $('[data-sim-body]', root);
    let typeTimer = 0;
    let runTimer = 0;

    function stopTimers() {
      if (typeTimer) { window.clearInterval(typeTimer); typeTimer = 0; }
      if (runTimer) { window.clearTimeout(runTimer); runTimer = 0; }
    }

    function endpoint() {
      return apiEndpoints.find((e) => e.id === select?.value) ?? apiEndpoints[0]!;
    }

    function syncEndpoint() {
      const ep = endpoint();
      stopTimers();
      if (scopeEl) scopeEl.textContent = `Scope · ${ep.scope}`;
      if (idemEl) {
        idemEl.textContent = ep.method === 'GET'
          ? 'Idempotency-Key · not needed for GET'
          : `Idempotency-Key · idem_${ep.id === 'create-entry' ? '5e12c9d4' : '7f3a91c2'}`;
      }
      if (simStatus) simStatus.textContent = `Ready · ${ep.method} ${ep.path}`;
      if (simBody) simBody.textContent = 'Press Send request to see an illustrative typed response.';
    }

    function typeBody(text: string) {
      if (!simBody) return;
      stopTimers();
      if (reduced) { simBody.textContent = text; return; }
      simBody.textContent = '';
      let i = 0;
      typeTimer = window.setInterval(() => {
        i = Math.min(text.length, i + 4);
        simBody.textContent = text.slice(0, i);
        if (i >= text.length) { window.clearInterval(typeTimer); typeTimer = 0; }
      }, 12);
    }

    select?.addEventListener('change', syncEndpoint, { signal });

    sendBtn?.addEventListener('click', () => {
      const ep = endpoint();
      stopTimers();
      sendBtn.disabled = true;
      if (simStatus) simStatus.textContent = `Sending · ${ep.method} ${ep.path}`;
      if (simBody) simBody.textContent = 'Waiting for response…';
      runTimer = window.setTimeout(() => {
        runTimer = 0;
        sendBtn.disabled = false;
        if (simStatus) simStatus.textContent = `${ep.status} · ${ep.method} ${ep.path}`;
        typeBody(ep.body);
      }, reduced ? 0 : 340);
    }, { signal });

    syncEndpoint();
    pickCode(activeCode);

    /* ---- Connector contract scope checker ---- */
    const checker = $('[data-scope-checker]', root);
    if (checker) {
      const chips = $$<HTMLButtonElement>('[data-scope]', checker);
      const verdict = $('[data-scope-verdict]', checker);
      let chosen: HTMLButtonElement | null = null;
      chips.forEach((chip) => {
        chip.addEventListener('click', () => {
          const same = chosen === chip;
          if (same) {
            chip.setAttribute('aria-pressed', 'false');
            chosen = null;
            if (verdict) {
              verdict.className = 'scope__verdict mono';
              verdict.textContent = 'Choose a capability';
            }
            return;
          }
          chosen = chip;
          chips.forEach((c) => c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'));
          const isIn = chip.dataset.scope === 'in';
          const name = chip.dataset.scopeName || chip.textContent?.trim() || '';
          if (verdict) {
            verdict.className = `scope__verdict mono ${isIn ? 'is-in' : 'is-out'}`;
            verdict.textContent = isIn
              ? `${name} · inside Connector Contract v1. Supported with host-owned credentials, checkpoints, IDs, persistence, and financial writes.`
              : `${name} · outside Connector Contract v1. Only bank accounts and bank transactions are in scope, on purpose.`;
          }
          press(chip);
        }, { signal });
      });
    }

    return () => {
      ctrl.abort();
      stopTimers();
    };
  });
}

