// Home widgets part A: document fan, invoice desk, posting pipeline, ledger explorer.
import { gsap, onPage, prefersReducedMotion, ScrollTrigger, scrollToTarget } from '../engine';
import { $, $$, clamp, money, pad2, press } from './util';
import { featuredDocs, ledgerEntries } from '../data/story';

/* ------------------------------------------------------------------ */
/* 01 Document fan stack                                               */
/* ------------------------------------------------------------------ */

export function initDocs() {
  onPage(() => {
    const stack = $('[data-doc-stack]');
    if (!stack) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const reduced = prefersReducedMotion();
    const cards = $$('[data-doc-card]', stack);
    const total = cards.length;
    const count = $('[data-doc-count]');
    const jumps = $$('[data-doc-jump]');
    const prev = $<HTMLButtonElement>('[data-doc-prev]');
    const next = $<HTMLButtonElement>('[data-doc-next]');
    const autoBtn = $<HTMLButtonElement>('[data-doc-auto]');
    const demoStateEl = $('[data-doc-demo-state]');
    const demoLabel = $('[data-doc-demo-label]');
    let active = 0;
    let autoPaused = reduced;
    let autoInView = false;
    let autoTimer: number | null = null;
    let autoObserver: IntersectionObserver | null = null;

    function clearAutoTimer() {
      if (autoTimer !== null) {
        window.clearTimeout(autoTimer);
        autoTimer = null;
      }
    }

    function updateAutoUi() {
      const running = !reduced && !autoPaused;
      if (autoBtn) {
        autoBtn.textContent = running ? 'Pause demo' : 'Auto demo';
        autoBtn.setAttribute('aria-pressed', running ? 'true' : 'false');
        autoBtn.hidden = reduced;
      }
      if (demoStateEl) {
        demoStateEl.classList.toggle('is-paused', !running);
        demoStateEl.hidden = reduced;
      }
      if (demoLabel) demoLabel.textContent = running ? 'Auto demo' : 'Manual';
    }

    function pauseAutoForUser() {
      if (reduced || autoPaused) return;
      autoPaused = true;
      clearAutoTimer();
      updateAutoUi();
    }

    function autoStep() {
      if (reduced || autoPaused || !autoInView) return;
      go(active + 1);
      scheduleAuto(autoStep, 2400);
    }

    function scheduleAuto(step: () => void, ms: number) {
      clearAutoTimer();
      if (reduced || autoPaused || !autoInView) return;
      autoTimer = window.setTimeout(() => {
        autoTimer = null;
        if (!autoPaused && autoInView) step();
      }, ms);
    }

    function layout(animate = true) {
      const wide = (stack!.clientWidth || 600) > 520 ? 1 : 0.5;
      cards.forEach((card, i) => {
        const d = (i - active + total) % total;
        const dir = d === 0 ? 0 : 1;
        const cfg = {
          x: d === 0 ? 0 : (26 + d * 22) * wide * dir,
          y: d === 0 ? 0 : -8 - d * 7,
          rotation: d === 0 ? -2 : 2.4 + d * 2.1,
          scale: d === 0 ? 1 : 1 - d * 0.04,
          opacity: d === 0 ? 1 : Math.max(0.4, 1 - d * 0.15),
          duration: animate && !reduced ? 0.65 : 0,
          ease: 'expo.out',
          overwrite: 'auto' as const,
        };
        gsap.set(card, { zIndex: 20 - d });
        gsap.to(card, cfg);
        card.classList.toggle('is-active', d === 0);
        card.setAttribute('tabindex', d === 0 ? '0' : '-1');
        card.style.pointerEvents = d > 2 ? 'none' : 'auto';
        card.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
      });
      if (count) count.textContent = `${pad2(active + 1)} / ${pad2(total)} · ${featuredDocs[active]?.name ?? ''}`;
      jumps.forEach((j, i) => j.setAttribute('aria-pressed', i === active ? 'true' : 'false'));
    }

    function go(i: number) {
      active = (i + total) % total;
      layout(true);
    }

    cards.forEach((card, i) => {
      card.addEventListener('click', () => {
        if (i === active) return;
        pauseAutoForUser();
        go(i);
      }, { signal });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (i === active) return;
          pauseAutoForUser();
          go(i);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          pauseAutoForUser();
          go(active + 1);
          stack.querySelector<HTMLElement>('.is-active')?.focus();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          pauseAutoForUser();
          go(active - 1);
          stack.querySelector<HTMLElement>('.is-active')?.focus();
        }
      }, { signal });
    });
    prev?.addEventListener('click', () => { pauseAutoForUser(); go(active - 1); }, { signal });
    next?.addEventListener('click', () => { pauseAutoForUser(); go(active + 1); }, { signal });
    jumps.forEach((j, i) => j.addEventListener('click', () => { pauseAutoForUser(); go(i); }, { signal }));

    // Horizontal swipe for touch
    let startX = 0;
    let tracking = false;
    stack.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      startX = e.clientX; tracking = true;
    }, { signal });
    stack.addEventListener('pointerup', (e) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 42) {
        pauseAutoForUser();
        go(active + (dx < 0 ? 1 : -1));
      }
    }, { signal });
    stack.addEventListener('focusin', pauseAutoForUser, { signal });

    autoBtn?.addEventListener('click', () => {
      if (reduced) return;
      clearAutoTimer();
      autoPaused = !autoPaused;
      updateAutoUi();
      if (!autoPaused && autoInView) scheduleAuto(autoStep, 500);
    }, { signal });

    layout(false);
    updateAutoUi();

    if (!reduced && 'IntersectionObserver' in window) {
      autoObserver = new IntersectionObserver((entries) => {
        autoInView = entries.some((e) => e.isIntersecting);
        if (autoInView && !autoPaused) scheduleAuto(autoStep, 900);
        else clearAutoTimer();
      }, { threshold: 0.3 });
      autoObserver.observe(stack);
    }

    return () => {
      clearAutoTimer();
      autoObserver?.disconnect();
      ctrl.abort();
    };
  });
}

/* ------------------------------------------------------------------ */
/* 02 Invoice desk                                                     */
/* ------------------------------------------------------------------ */

type InvState = 'draft' | 'pending_approval' | 'approved' | 'paid' | 'rejected' | 'void';

const INV_COPY: Record<InvState, string> = {
  draft: 'Draft. Nothing has posted to the ledger. Submit it for approval.',
  pending_approval: 'Waiting on approval. No journal entry exists yet; the document is versioned, not posted.',
  approved: 'Approved. A policy worker posts Dr Accounts receivable / Cr Service revenue. The journal entry is balanced and append-only.',
  paid: 'Payment status: paid. Cash application reduces AR; the original sale entry stays in the ledger.',
  rejected: 'Rejected. No ledger entry was created. The document stays in history.',
  void: 'Void with tombstone. Reversals are appended; nothing is deleted from the canonical history.',
};

export function initInvoiceDesk() {
  onPage(() => {
    const app = $('[data-app]');
    if (!app) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const reduced = prefersReducedMotion();

    const statusEl = $('[data-inv-status]');
    const verEl = $('[data-inv-version]');
    const noteEl = $('[data-inv-note]');
    const subEl = $('[data-inv-subtotal]');
    const totEl = $('[data-inv-total]');
    const actionsEl = $('[data-inv-actions]');
    const logEl = $('[data-inv-log]');
    const resetBtn = $<HTMLButtonElement>('[data-inv-reset]');
    const autoBtn = $<HTMLButtonElement>('[data-inv-auto]');
    const demoStateEl = $('[data-inv-demo-state]');
    const demoLabel = $('[data-inv-demo-label]');
    const themeBtn = $<HTMLButtonElement>('[data-app-theme-toggle]');
    const qtyInputs = $$<HTMLInputElement>('[data-line-qty]', app);
    const rateInputs = $$<HTMLInputElement>('[data-line-rate]', app);
    const amtEls = $$('[data-line-amt]', app);
    const lifeRows = $$('[data-life-row]');
    const initialQty = qtyInputs.map((i) => i.value);
    const initialRate = rateInputs.map((i) => i.value);

    let state: InvState = 'draft';
    let version = 2;
    let editing = false;
    let autoClicking = false;
    let autoPaused = reduced;
    let autoInView = false;
    let autoTimer: number | null = null;
    let autoObserver: IntersectionObserver | null = null;

    const EMPTY_LOG = 'Watch the auto demo, or edit the lines and press Submit, Approve, Mark paid, Void, or Delete.';
    const DRAFT_NOTE = 'Interactive demo. Edit the lines or use the action buttons. Nothing is overwritten: a saved edit creates a new canonical version.';

    function clearAutoTimer() {
      if (autoTimer !== null) {
        window.clearTimeout(autoTimer);
        autoTimer = null;
      }
    }

    function updateAutoUi() {
      const running = !reduced && !autoPaused;
      if (autoBtn) {
        autoBtn.textContent = running ? 'Pause demo' : 'Auto demo';
        autoBtn.setAttribute('aria-pressed', running ? 'true' : 'false');
        autoBtn.hidden = reduced;
      }
      if (demoStateEl) {
        demoStateEl.classList.toggle('is-paused', !running);
        demoStateEl.hidden = reduced;
      }
      if (demoLabel) demoLabel.textContent = running ? 'Auto demo' : 'Manual';
    }

    function pauseAutoForUser() {
      if (reduced || autoPaused) return;
      autoPaused = true;
      clearAutoTimer();
      updateAutoUi();
    }

    function autoStep() {
      if (reduced || autoPaused || !autoInView) return;
      if (state === 'draft') {
        if (!clickAutoAction('Submit for approval')) return;
        scheduleAuto(autoStep, 1500);
      } else if (state === 'pending_approval') {
        if (!clickAutoAction('Approve')) return;
        scheduleAuto(autoStep, 1600);
      } else if (state === 'approved') {
        if (!clickAutoAction('Mark paid')) return;
        scheduleAuto(autoStep, 1600);
      } else if (state === 'paid') {
        if (!clickAutoAction('Void')) return;
        scheduleAuto(autoStep, 1900);
      } else {
        resetDesk();
        scheduleAuto(autoStep, 1000);
      }
    }

    function scheduleAuto(step: () => void, ms: number) {
      clearAutoTimer();
      if (reduced || autoPaused || !autoInView) return;
      autoTimer = window.setTimeout(() => {
        autoTimer = null;
        if (!autoPaused && autoInView) step();
      }, ms);
    }

    function clickAutoAction(labelStart: string) {
      const btn = Array.from(actionsEl?.querySelectorAll<HTMLButtonElement>('.app__act') ?? [])
        .find((b) => (b.textContent || '').trim().toLowerCase().startsWith(labelStart.toLowerCase()));
      if (!btn) return false;
      autoClicking = true;
      btn.click();
      autoClicking = false;
      return true;
    }

    const lineTotal = (i: number) => {
      const q = Math.max(0, parseFloat(qtyInputs[i]?.value || '0') || 0);
      const r = Math.max(0, parseFloat(rateInputs[i]?.value || '0') || 0);
      return q * r;
    };

    function recalc() {
      let sum = 0;
      amtEls.forEach((el, i) => {
        const v = lineTotal(i);
        sum += v;
        el.textContent = money(v);
      });
      if (subEl) subEl.textContent = money(sum);
      if (totEl) totEl.textContent = money(sum);
    }

    function renderLifecycle() {
      lifeRows.forEach((row, i) => {
        const text = row.textContent || '';
        const isAny = text.includes('any state');
        const isNonVoid = text.includes('non-void');
        const froms = text.split('→')[0]?.trim() ?? '';
        row.classList.remove('is-current', 'is-active', 'is-refused');
        if (state === 'void') return;
        if (isAny || isNonVoid) {
          row.classList.add('is-active');
          return;
        }
        const fromList = froms.split(/\s+/);
        const match = fromList.includes(state) || (state === 'paid' && fromList.includes('draft') && text.includes('mark_paid'));
        if (match) {
          row.classList.add('is-active');
          if (i < 2) row.classList.add('is-current');
        }
      });
    }

    function log(text: string) {
      if (!logEl) return;
      const empty = $('.actionlog__empty', logEl);
      empty?.remove();
      const li = document.createElement('li');
      li.className = 'actionlog__item';
      const now = new Date();
      const t = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
      li.innerHTML = `<time>${t}</time><span>${text}</span>`;
      logEl.appendChild(li);
      logEl.scrollTop = logEl.scrollHeight;
      if (!prefersReducedMotion()) {
        gsap.fromTo(li, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out' });
      }
    }

    function setState(next: InvState, msg?: string) {
      state = next;
      if (statusEl) {
        statusEl.textContent = next.replace('_', ' ');
        statusEl.setAttribute('data-state', next);
      }
      if (noteEl) noteEl.textContent = msg || INV_COPY[next];
      renderActions();
      renderLifecycle();
      if (next === 'pending_approval') press(statusEl);
      if (!reduced) {
        gsap.fromTo(statusEl!, { scale: 0.92 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
      }
    }

    function renderActions() {
      if (!actionsEl) return;
      actionsEl.innerHTML = '';
      const mk = (label: string, fn: () => void, kind: 'primary' | 'danger' | '' = '') => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `app__act${kind === 'primary' ? ' app__act--primary' : ''}${kind === 'danger' ? ' app__act--danger' : ''}`;
        b.textContent = label;
        b.addEventListener('click', () => {
          if (!autoClicking) pauseAutoForUser();
          fn();
          if (!reduced) {
            b.classList.remove('is-pressed');
            void b.offsetWidth;
            b.classList.add('is-pressed');
          }
        });
        actionsEl.appendChild(b);
      };

      if (state === 'draft') {
        mk('Submit for approval', () => {
          log('<strong>submit</strong> · draft → pending approval. Version remains canonical v' + version + '; no ledger entry yet.');
          setState('pending_approval', 'Submitted for approval. Nothing has posted; approval is a human decision.');
        }, 'primary');
        mk('Mark paid', () => {
          log('<strong>mark_paid</strong> · payment status recorded as paid. Cash application posts its own entry.');
          setState('paid', INV_COPY.paid);
        });
      } else if (state === 'pending_approval') {
        mk('Approve', () => {
          log('<strong>approve</strong> · pending approval → approved. Policy worker posts Dr AR / Cr Service revenue for ' + (totEl?.textContent ?? '') + '.');
          setState('approved', INV_COPY.approved);
        }, 'primary');
        mk('Reject', () => {
          log('<strong>reject</strong> · pending approval → rejected. No journal entry was created.');
          setState('rejected', INV_COPY.rejected);
        });
      } else if (state === 'approved') {
        mk('Mark paid', () => {
          log('<strong>mark_paid</strong> · payment status recorded as paid. Cash application reduces AR; the sale entry stays.');
          setState('paid', INV_COPY.paid);
        }, 'primary');
      }

      if (state !== 'void') {
        mk('Void', () => {
          log('<strong>void</strong> · ' + state + ' → void. Reversals are appended; nothing is deleted.');
          setState('void', INV_COPY.void);
        });
        mk('Delete', () => {
          log('<strong>DELETE</strong> · tombstone recorded; reversals appended. Canonical history stays intact.');
          setState('void', INV_COPY.void + ' DELETE is a soft delete: the row is tombstoned, never dropped.');
        }, 'danger');
      }

      if (state === 'void') {
        const p = document.createElement('p');
        p.className = 'app__note';
        p.style.margin = '0';
        p.style.borderLeft = '0';
        p.style.paddingLeft = '0';
        p.textContent = 'This invoice is void. Its history is still here.';
        actionsEl.appendChild(p);
      }
    }

    function resetDesk() {
      state = 'draft';
      version = 2;
      editing = false;
      qtyInputs.forEach((i, idx) => { i.value = initialQty[idx] ?? i.value; });
      rateInputs.forEach((i, idx) => { i.value = initialRate[idx] ?? i.value; });
      if (verEl) verEl.textContent = 'canonical v2';
      if (logEl) logEl.innerHTML = `<li class="actionlog__empty">${EMPTY_LOG}</li>`;
      recalc();
      setState('draft', DRAFT_NOTE);
    }

    qtyInputs.concat(rateInputs).forEach((inp) => {
      inp.addEventListener('input', () => {
        pauseAutoForUser();
        recalc();
        editing = true;
        if (noteEl) noteEl.textContent = 'Editing lines. Totals update live; saving an edit creates a new canonical version and the previous one stays in history.';
      }, { signal });
      inp.addEventListener('change', () => {
        if (!editing) return;
        editing = false;
        recalc();
        version += 1;
        if (verEl) verEl.textContent = `canonical v${version}`;
        if (noteEl) noteEl.textContent = `Saved edit creates canonical v${version}. Version ${version - 1} stays in history; posting policies read the latest canonical version.`;
        log(`<strong>edit</strong> · lines saved as canonical v${version}; previous version kept.`);
      }, { signal });
    });

    themeBtn?.addEventListener('click', () => {
      const dark = app.getAttribute('data-app-theme') !== 'light';
      app.setAttribute('data-app-theme', dark ? 'light' : 'dark');
      themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      themeBtn.textContent = dark ? 'Dark mode' : 'Light mode';
    }, { signal });

    resetBtn?.addEventListener('click', () => {
      clearAutoTimer();
      resetDesk();
      scheduleAuto(autoStep, 900);
    }, { signal });

    autoBtn?.addEventListener('click', () => {
      if (reduced) return;
      clearAutoTimer();
      autoPaused = !autoPaused;
      if (!autoPaused) {
        resetDesk();
        updateAutoUi();
        scheduleAuto(autoStep, 500);
      } else {
        updateAutoUi();
      }
    }, { signal });

    recalc();
    setState('draft', DRAFT_NOTE);
    updateAutoUi();

    if (!reduced && 'IntersectionObserver' in window) {
      autoObserver = new IntersectionObserver((entries) => {
        autoInView = entries.some((e) => e.isIntersecting);
        if (autoInView && !autoPaused) scheduleAuto(autoStep, 650);
        else clearAutoTimer();
      }, { threshold: 0.3 });
      autoObserver.observe(app);
    }

    return () => {
      clearAutoTimer();
      autoObserver?.disconnect();
      ctrl.abort();
    };
  });
}

/* ------------------------------------------------------------------ */
/* 03 Posting pipeline                                                 */
/* ------------------------------------------------------------------ */

const GATES = [
  { name: 'Document', body: 'An invoice, bill, expense, or journal entry enters as a posting payload.' },
  { name: 'Reactor', body: 'An atomic workflow/reactor pipeline validates and applies it. Invalid payloads go to quarantine instead of corrupting the books.' },
  { name: 'Canonical version', body: 'The document is stored as an immutable canonical version. An edit creates a new version; the previous one stays.' },
  { name: 'Policy run', body: 'A policy worker evaluates the canonical version and writes journal entries and lines.' },
  { name: 'Journal entry', body: 'Balanced debits and credits, with accounts referenced by UUID and full attribution.' },
  { name: 'Balanced lines', body: 'Every entry balances before it posts. Provenance links each line back to its canonical version and policy run.' },
];

export function initPosting() {
  onPage(() => {
    const section = $('[data-posting]');
    if (!section) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const reduced = prefersReducedMotion();

    const pipe = $('[data-pipe]', section);
    const track = $('.pipe__track', section);
    const token = $('[data-pipe-token]', section);
    const path = $('[data-pipe-path]', section) as unknown as SVGPathElement | null;
    const branch = $('[data-pipe-branch]', section) as unknown as SVGPathElement | null;
    const invalidBtn = $<HTMLButtonElement>('[data-pipe-invalid]', section);
    const playBtn = $<HTMLButtonElement>('[data-pipe-play]', section);
    const stepEl = $('[data-pipe-step]', section);
    const nameEl = $('[data-pipe-name]', section);
    const bodyEl = $('[data-pipe-body]', section);
    const hintEl = $('[data-pipe-hint]', section);
    const gateEls = $$('[data-gate]', section);
    const gateBtns = $$<HTMLButtonElement>('[data-gate-btn]', section);

    if (!pipe || !track || !token || !path || !branch) return;

    path.setAttribute('pathLength', '1');
    branch.setAttribute('pathLength', '1');
    path.style.strokeDasharray = '1';
    path.style.strokeDashoffset = '0';
    branch.style.strokeDasharray = '1';
    branch.style.strokeDashoffset = '0';

    const mainLen = path.getTotalLength();
    // Find the main-path length fraction where x reaches the branch junction (x = 300).
    let splitT = 0.25;
    for (let i = 0; i <= 200; i++) {
      const pt = path.getPointAtLength((i / 200) * mainLen);
      if (pt.x >= 299) { splitT = i / 200; break; }
    }

    let invalid = false;
    let p = 0.001;
    let lastReadout = '';
    let mainPathLen = 1;
    let branchPathLen = 1;

    function measure() {
      const rect = track!.getBoundingClientRect();
      mainPathLen = rect.width || 1;
      branchPathLen = rect.height || 1;
    }

    function pointOn(pathEl: SVGPathElement, t: number, pathWidth: number, pathHeight: number) {
      const pt = pathEl.getPointAtLength(clamp(t, 0, 1) * pathEl.getTotalLength());
      return { x: (pt.x / 1200) * pathWidth, y: (pt.y / 180) * pathHeight };
    }

    function setReadout(step: string, name: string, body: string) {
      const key = step + name;
      if (key === lastReadout) return;
      lastReadout = key;
      if (stepEl) stepEl.textContent = step;
      if (nameEl) nameEl.textContent = name;
      if (bodyEl) bodyEl.textContent = body;
      if (!reduced && nameEl) {
        gsap.fromTo([nameEl, bodyEl], { autoAlpha: 0.3, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out', overwrite: true });
      }
    }

    function apply(progress: number) {
      p = clamp(progress, 0, 1);
      let gateIdx = Math.min(5, Math.floor(p * 6 - 0.0001));
      if (gateIdx < 0) gateIdx = 0;

      let pt = { x: 0, y: 0 };
      if (invalid) {
        if (p < 0.38) {
          const t = (p / 0.38) * splitT;
          pt = pointOn(path!, t, mainPathLen, branchPathLen);
          gateIdx = 0;
        } else {
          const bt = clamp((p - 0.38) / 0.3, 0, 1);
          pt = pointOn(branch!, bt, mainPathLen, branchPathLen);
          gateIdx = 1;
        }
      } else {
        pt = pointOn(path!, p, mainPathLen, branchPathLen);
      }

      gsap.set(token!, { x: pt.x, y: pt.y });

      gateEls.forEach((g, i) => {
        g.classList.toggle('is-active', i === gateIdx);
        const past = invalid ? (i === 0 && p >= 0.38) : i < gateIdx || (p >= 0.999 && i === 5);
        g.classList.toggle('is-past', past && i !== gateIdx);
      });

      if (invalid && p >= 0.38) {
        setReadout('Invalid payload', 'Held in Quarantine', 'The reactor rejects the invalid payload before it can reach the ledger. Nothing posts; the failure is recorded for review instead of silently corrupting the books.');
      } else {
        const g = GATES[gateIdx]!;
        setReadout(`Step ${pad2(gateIdx + 1)} / 06`, g.name, g.body);
      }
    }

    function setInvalid(next: boolean) {
      invalid = next;
      invalidBtn?.setAttribute('aria-pressed', next ? 'true' : 'false');
      pipe!.classList.toggle('is-invalid', next);
      token!.classList.toggle('is-invalid', next);
      lastReadout = '';
      if (reduced) apply(next ? 0.55 : 0);
      else apply(p);
    }

    invalidBtn?.addEventListener('click', () => setInvalid(!invalid), { signal });

    function stepManual() {
      const cur = Math.min(5, Math.floor(p * 6 - 0.0001));
      const next = cur >= 5 ? 0 : (cur + 1) / 5;
      lastReadout = '';
      if (invalid && next > 0.2) setInvalid(false);
      apply(next || 0.001);
    }
    playBtn?.addEventListener('click', stepManual, { signal });

    gateBtns.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        lastReadout = '';
        if (invalid) setInvalid(false);
        if (reduced) {
          apply(i === 0 ? 0.001 : i / 5);
          return;
        }
        const top = section.offsetTop;
        const range = Math.max(1, section.offsetHeight - window.innerHeight);
        const target = top + (i / 5) * range + 2;
        scrollToTarget(target);
      }, { signal });
    });

    measure();
    window.addEventListener('resize', () => { measure(); apply(p); }, { signal });

    let trigger: ScrollTrigger | null = null;
    if (reduced) {
      if (playBtn) { playBtn.hidden = false; playBtn.textContent = 'Next gate →'; }
      if (hintEl) hintEl.textContent = 'Use Next gate to step the entry through the pipeline. Tap a gate to read what it keeps.';
      apply(0.001);
    } else {
      trigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => apply(self.progress),
      });
      apply(0.001);
    }

    return () => {
      trigger?.kill();
      ctrl.abort();
    };
  });
}

/* ------------------------------------------------------------------ */
/* 04 Ledger explorer                                                  */
/* ------------------------------------------------------------------ */

export function initLedger() {
  onPage(() => {
    const root = $('[data-explorer]');
    if (!root) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const reduced = prefersReducedMotion();

    const rows = $$<HTMLTableRowElement>('tr.lrow', root);
    const entryBtns = $$<HTMLButtonElement>('[data-ledger-row]', root);
    const search = $<HTMLInputElement>('[data-ledger-search]', root);
    const filters = $$<HTMLButtonElement>('[data-ledger-filter]', root);
    const revToggle = $<HTMLInputElement>('[data-ledger-rev]', root);
    const empty = $('[data-ledger-empty]', root);
    const count = $('[data-ledger-count]', root);
    const prov = $('[data-prov]', root);
    const provStatus = $('[data-prov-status]', prov ?? root);
    const provChain = $('[data-prov-chain]', prov ?? root);
    const tableWrap = $('.ledger-tablewrap', root);
    const autoBtn = $<HTMLButtonElement>('[data-ledger-auto]', root);
    const demoStateEl = $('[data-ledger-demo-state]', root);
    const demoLabel = $('[data-ledger-demo-label]', root);

    let selected = 0;
    let filter: string = 'all';
    let showRevs = true;
    let query = '';
    let autoPaused = reduced;
    let autoInView = false;
    let autoTimer: number | null = null;
    let autoObserver: IntersectionObserver | null = null;

    function clearAutoTimer() {
      if (autoTimer !== null) {
        window.clearTimeout(autoTimer);
        autoTimer = null;
      }
    }

    function updateAutoUi() {
      const running = !reduced && !autoPaused;
      if (autoBtn) {
        autoBtn.textContent = running ? 'Pause demo' : 'Auto demo';
        autoBtn.setAttribute('aria-pressed', running ? 'true' : 'false');
        autoBtn.hidden = reduced;
      }
      if (demoStateEl) {
        demoStateEl.classList.toggle('is-paused', !running);
        demoStateEl.hidden = reduced;
      }
      if (demoLabel) demoLabel.textContent = running ? 'Auto demo' : 'Manual';
    }

    function pauseAutoForUser() {
      if (reduced || autoPaused) return;
      autoPaused = true;
      clearAutoTimer();
      updateAutoUi();
    }

    function visibleEntryIds() {
      const ids: number[] = [];
      rows.forEach((r) => {
        if (r.hidden) return;
        const ei = Number(r.dataset.entry);
        if (!ids.includes(ei)) ids.push(ei);
      });
      return ids;
    }

    function revealRow(ei: number) {
      if (!tableWrap) return;
      const row = rows.find((r) => Number(r.dataset.entry) === ei && !r.hidden);
      if (!row) return;
      const wr = tableWrap.getBoundingClientRect();
      const rr = row.getBoundingClientRect();
      if (rr.top >= wr.top + 40 && rr.bottom <= wr.bottom) return;
      const target = tableWrap.scrollTop + (rr.top - wr.top) - (tableWrap.clientHeight - row.offsetHeight) / 2;
      const top = Math.max(0, Math.min(tableWrap.scrollHeight - tableWrap.clientHeight, target));
      if (reduced) tableWrap.scrollTop = top;
      else tableWrap.scrollTo({ top, behavior: 'smooth' });
    }

    function autoStep() {
      if (reduced || autoPaused || !autoInView) return;
      const ids = visibleEntryIds();
      if (ids.length < 2) return;
      const pos = ids.indexOf(selected);
      const next = ids[(pos + 1) % ids.length];
      if (next !== undefined) {
        selectEntry(next);
        revealRow(next);
      }
      scheduleAuto(autoStep, 2400);
    }

    function scheduleAuto(step: () => void, ms: number) {
      clearAutoTimer();
      if (reduced || autoPaused || !autoInView) return;
      autoTimer = window.setTimeout(() => {
        autoTimer = null;
        if (!autoPaused && autoInView) step();
      }, ms);
    }

    function selectEntry(ei: number, animate = true) {
      const e = ledgerEntries[ei];
      if (!e || !prov) return;
      selected = ei;
      rows.forEach((r) => r.classList.toggle('is-selected', Number(r.dataset.entry) === ei));
      entryBtns.forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.ledgerRow) === ei ? 'true' : 'false'));
      if (provStatus) {
        provStatus.className = `pill pill--${e.status}`;
        provStatus.textContent = e.status;
      }
      const set = (sel: string, v: string) => { const el = $(sel, prov); if (el) el.textContent = v; };
      set('[data-prov-id]', e.id);
      set('[data-prov-memo]', e.memo);
      set('[data-prov-canon]', e.canonical);
      set('[data-prov-policy]', e.policy);
      const dr = e.lines.reduce((s, l) => s + (l.debit ?? 0), 0);
      const cr = e.lines.reduce((s, l) => s + (l.credit ?? 0), 0);
      set('[data-prov-je]', `${e.id} · ${e.lines.length} lines · Dr ${money(dr)} = Cr ${money(cr)}`);
      set('[data-prov-lines]', e.rev ? `Dr and Cr linked back to ${e.causal} by line-level provenance` : 'Dr and Cr linked to the same version');
      set('[data-prov-actor]', e.actor);
      set('[data-prov-executor]', e.executor);
      set('[data-prov-idem]', e.idempotency);
      set('[data-prov-causal]', e.causal);
      if (animate && !reduced && provChain) {
        gsap.fromTo($$('.chain__node', prov), { autoAlpha: 0, y: 7 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.05, ease: 'power3.out', overwrite: true });
      }
      revealRow(ei);
    }

    function applyFilters() {
      const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const visibleEntries = new Set<number>();
      let visibleLines = 0;
      rows.forEach((row) => {
        const ei = Number(row.dataset.entry);
        const e = ledgerEntries[ei];
        if (!e) return;
        const hay = row.dataset.search || '';
        const catOk = filter === 'all' || row.dataset.cat === filter;
        const revOk = showRevs || row.dataset.rev !== 'true';
        const qOk = terms.every((t) => hay.includes(t));
        const show = catOk && revOk && qOk;
        row.hidden = !show;
        if (show) { visibleEntries.add(ei); visibleLines++; }
      });
      const n = visibleEntries.size;
      if (count) count.textContent = `${n} ${n === 1 ? 'entry' : 'entries'} · ${visibleLines} ${visibleLines === 1 ? 'line' : 'lines'}`;
      if (empty) empty.hidden = n > 0;
      if (n > 0 && !visibleEntries.has(selected)) {
        const first = Math.min(...Array.from(visibleEntries));
        selectEntry(first);
      }
    }

    entryBtns.forEach((b) => {
      b.addEventListener('click', () => {
        pauseAutoForUser();
        selectEntry(Number(b.dataset.ledgerRow));
      }, { signal });
    });
    rows.forEach((row) => {
      // Let clicking a non-button part of a line also select the entry.
      row.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        pauseAutoForUser();
        selectEntry(Number(row.dataset.entry));
      }, { signal });
    });
    search?.addEventListener('input', () => {
      pauseAutoForUser();
      query = search.value;
      applyFilters();
    }, { signal });
    filters.forEach((f) => {
      f.addEventListener('click', () => {
        pauseAutoForUser();
        filter = f.dataset.ledgerFilter || 'all';
        filters.forEach((x) => {
          const on = x === f;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        applyFilters();
      }, { signal });
    });
    revToggle?.addEventListener('change', () => {
      pauseAutoForUser();
      showRevs = revToggle.checked;
      applyFilters();
    }, { signal });

    autoBtn?.addEventListener('click', () => {
      if (reduced) return;
      clearAutoTimer();
      autoPaused = !autoPaused;
      updateAutoUi();
      if (!autoPaused && autoInView) scheduleAuto(autoStep, 500);
    }, { signal });

    selectEntry(0, false);
    applyFilters();
    updateAutoUi();

    if (!reduced && 'IntersectionObserver' in window) {
      autoObserver = new IntersectionObserver((entries) => {
        autoInView = entries.some((e) => e.isIntersecting);
        if (autoInView && !autoPaused) scheduleAuto(autoStep, 900);
        else clearAutoTimer();
      }, { threshold: 0.3 });
      autoObserver.observe(root);
    }

    return () => {
      clearAutoTimer();
      autoObserver?.disconnect();
      ctrl.abort();
    };
  });
}
