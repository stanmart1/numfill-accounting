// Sandbox page: post, correct by reverse & repost, close the period, reset.
import { gsap, onPage, prefersReducedMotion } from '../engine';
import { $, clamp, countTo, money, press } from './util';

type AuditPart = string | { b: string };

export function initSandbox() {
  onPage(() => {
    const root = $('[data-sandbox]');
    if (!root) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const reduced = prefersReducedMotion();

    const form = $<HTMLFormElement>('[data-sb-form]', root);
    const accountSel = $<HTMLSelectElement>('[data-sb-account]', root);
    const memoInput = $<HTMLInputElement>('[data-sb-memo]', root);
    const amountInput = $<HTMLInputElement>('[data-sb-amount]', root);
    const postBtn = $<HTMLButtonElement>('[data-sb-post]', root);
    const postHint = $('[data-sb-post-hint]', root);
    const corrInput = $<HTMLInputElement>('[data-sb-corr]', root);
    const reverseBtn = $<HTMLButtonElement>('[data-sb-reverse]', root);
    const closeBtn = $<HTMLButtonElement>('[data-sb-close]', root);
    const closeLabel = $('[data-sb-close-label]', root);
    const resetBtn = $<HTMLButtonElement>('[data-sb-reset]', root);

    const auditList = $('[data-sb-audit]', root);
    const auditCount = $('[data-sb-audit-count]', root);
    const sheet = $('[data-sb-sheet]', root);
    const periodEl = $('[data-sb-period]', root);
    const emptyEl = $('[data-sb-empty]', root);

    const origGroup = $('[data-sb-group="orig"]', root);
    const revGroup = $('[data-sb-group="rev"]', root);
    const repGroup = $('[data-sb-group="rep"]', root);

    const origId = $('[data-sb-orig-id]', root);
    const origMemo = $('[data-sb-orig-memo]', root);
    const origAcct = $('[data-sb-orig-acct]', root);
    const origAmtEl = $('[data-sb-orig-amt]', root);
    const origAmt2El = $('[data-sb-orig-amt2]', root);

    const revId = $('[data-sb-rev-id]', root);
    const revAcct = $('[data-sb-rev-acct]', root);
    const revAmt = $('[data-sb-rev-amt]', root);
    const revAmt2 = $('[data-sb-rev-amt2]', root);

    const repId = $('[data-sb-rep-id]', root);
    const repMemo = $('[data-sb-rep-memo]', root);
    const repAcct = $('[data-sb-rep-acct]', root);
    const repAmt = $('[data-sb-rep-amt]', root);
    const repAmt2 = $('[data-sb-rep-amt2]', root);

    const badge = $('[data-sb-badge]', root);
    const totalsEl = $('[data-sb-totals]', root);
    const seal = $('[data-sb-seal]', root);
    const barDr = $('[data-sb-bal-dr]', root);
    const barCr = $('[data-sb-bal-cr]', root);
    const drNum = $('[data-sb-dr-num]', root);
    const crNum = $('[data-sb-cr-num]', root);

    const provId = $('[data-sb-prov-id]', root);
    const provCanon = $('[data-sb-prov-canon]', root);
    const provPolicy = $('[data-sb-prov-policy]', root);
    const provIdem = $('[data-sb-prov-idem]', root);
    const provCausal = $('[data-sb-prov-causal]', root);
    const statusEl = $('[data-sb-status]', root);

    if (
      !form || !accountSel || !memoInput || !amountInput || !postBtn || !corrInput ||
      !reverseBtn || !closeBtn || !auditList || !sheet || !origGroup || !revGroup || !repGroup
    ) return;
    const auditEl = auditList;
    const corrEl = corrInput;

    const BAL_MAX = 2729.8;
    const initialHint = postHint?.textContent ?? '';
    let stage: 0 | 1 | 2 = 0;
    let periodClosed = false;
    let nextNo = 9001;
    let seq = 0;
    let origCents = 0;
    let origIdBase = 'JE-9001';
    let origInfo = { acct: 'Office supplies', code: '6100' };
    let lastTotal = 0;

    function setStatus(text: string, kind: '' | 'ok' | 'refused' = '') {
      if (!statusEl) return;
      statusEl.className = `sb-status${kind ? ` is-${kind}` : ''}`;
      statusEl.textContent = text;
    }

    function setProv(id: string, canon: string, policy: string, idem: string, causal: string) {
      if (provId) provId.textContent = id;
      if (provCanon) provCanon.textContent = canon;
      if (provPolicy) provPolicy.textContent = policy;
      if (provIdem) provIdem.textContent = idem;
      if (provCausal) provCausal.textContent = causal;
    }

    function clearProv() {
      if (provId) provId.textContent = '—';
      if (provCanon) provCanon.textContent = '—';
      if (provPolicy) provPolicy.textContent = '—';
      if (provIdem) provIdem.textContent = '—';
      if (provCausal) provCausal.textContent = '—';
    }

    function appendAudit(parts: AuditPart[]) {
      seq += 1;
      const li = document.createElement('li');
      li.className = 'sb-audit__item';
      const n = document.createElement('span');
      n.className = 'mono';
      n.textContent = String(seq).padStart(2, '0');
      const p = document.createElement('p');
      parts.forEach((part) => {
        if (typeof part === 'string') p.appendChild(document.createTextNode(part));
        else {
          const b = document.createElement('strong');
          b.textContent = part.b;
          p.appendChild(b);
        }
      });
      li.append(n, p);
      $('.sb-audit__empty', auditEl)?.remove();
      auditEl.appendChild(li);
      auditEl.scrollTop = auditEl.scrollHeight;
      if (auditCount) auditCount.textContent = `${seq} ${seq === 1 ? 'event' : 'events'}`;
      if (!reduced) {
        gsap.fromTo(li, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out', clearProps: 'transform,opacity,visibility' });
      }
    }

    function updateBal(total: number, animate: boolean) {
      const s = total > 0 ? clamp(total / BAL_MAX, 0.1, 1) : 0;
      if (!animate || reduced) gsap.set([barDr, barCr], { scaleY: s });
      else gsap.to([barDr, barCr], { scaleY: s, duration: 0.65, ease: 'expo.out', overwrite: true });
      countTo(drNum, lastTotal, total, (n) => `$${money(n)}`, animate ? 0.65 : 0);
      countTo(crNum, lastTotal, total, (n) => `$${money(n)}`, animate ? 0.65 : 0);
      lastTotal = total;
    }

    function showGroup(el: Element | null, delay = 0) {
      if (!el) return;
      const wasHidden = (el as HTMLElement).hidden;
      (el as HTMLElement).hidden = false;
      if (wasHidden && !reduced) {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.45, delay, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
        );
      }
    }

    function factor(n: number) {
      return Math.round(n * 100) / 100;
    }

    /* --------------------------- Step 01: post --------------------------- */
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (stage >= 1) return;
      const amt = parseFloat(amountInput.value);
      if (!Number.isFinite(amt) || amt <= 0 || amt > 999999) {
        setStatus('Enter an amount between $0.01 and $999,999.00. Nothing was posted.', 'refused');
        amountInput.focus();
        return;
      }
      const cents = factor(amt);
      const memo = memoInput.value.trim() || 'Vendor bill BILL-0318 · Pacific Paper Co.';
      const [acct = 'Office supplies', code = '6100'] = (accountSel.value || 'Office supplies|6100').split('|');
      origCents = cents;
      origInfo = { acct, code };
      origIdBase = `JE-${nextNo++}`;

      if (origId) origId.textContent = `${origIdBase} · 2026-12-06`;
      if (origMemo) origMemo.textContent = memo;
      if (origAcct) origAcct.textContent = acct;
      if (origAmtEl) origAmtEl.textContent = money(cents);
      if (origAmt2El) origAmt2El.textContent = money(cents);

      if (emptyEl) emptyEl.hidden = true;
      showGroup(origGroup);
      stage = 1;

      accountSel.disabled = true;
      memoInput.disabled = true;
      amountInput.disabled = true;
      postBtn.disabled = true;
      if (postHint) postHint.textContent = `${origIdBase} posted and balanced. Continue to step 02, close the period at step 03, or reset the lab.`;
      reverseBtn.disabled = false;
      closeBtn.disabled = false;
      closeBtn.removeAttribute('aria-disabled');

      if (totalsEl) totalsEl.textContent = `Dr ${money(cents)} · Cr ${money(cents)}`;
      updateBal(cents, true);
      setProv(
        origIdBase,
        `canon_${origIdBase.toLowerCase().replace('-', '_')} v1`,
        `journal.manual.v1 · run PR-${nextNo - 1}`,
        'idem_3a9f21c4',
        `canon_${origIdBase.toLowerCase().replace('-', '_')}:v1`,
      );
      appendAudit([
        'Posted ', { b: origIdBase }, ` · Dr ${acct} ${money(cents)} / Cr Accounts payable ${money(cents)}. Balanced.`,
      ]);
      setStatus(`Posted ${origIdBase}. Debits equal credits at ${money(cents)}. Nothing has been overwritten.`, 'ok');
      press(origGroup);
    }, { signal });

    /* ------------------ Step 02/03: reverse & repost ------------------- */
    reverseBtn.addEventListener('click', () => {
      if (stage !== 1) return;
      const amt = parseFloat(corrInput.value);
      if (!Number.isFinite(amt) || amt <= 0 || amt > 999999) {
        setStatus('Enter a corrected amount between $0.01 and $999,999.00. Nothing was appended.', 'refused');
        corrInput.focus();
        return;
      }
      const cents = factor(amt);
      const closed = periodClosed;
      const date = closed ? '2027-01-04' : '2026-12-18';
      const revBase = `REV-${nextNo++}`;
      const repBase = `RPT-${nextNo++}`;

      if (revId) revId.textContent = `${revBase} · ${date}`;
      if (revAcct) revAcct.textContent = origInfo.acct;
      if (revAmt) revAmt.textContent = `-${money(origCents)}`;
      if (revAmt2) revAmt2.textContent = money(origCents);

      if (repId) repId.textContent = `${repBase} · ${date}`;
      if (repAcct) repAcct.textContent = origInfo.acct;
      if (repAmt) repAmt.textContent = money(cents);
      if (repAmt2) repAmt2.textContent = money(cents);
      if (repMemo) {
        repMemo.textContent = closed
          ? `Posted forward on ${date}. Corrects ${origIdBase} with line-level provenance; Dec 2026 stays untouched.`
          : 'Reposts the corrected amount with line-level provenance.';
      }

      showGroup(revGroup);
      showGroup(repGroup, reduced ? 0 : 0.12);
      stage = 2;
      reverseBtn.disabled = true;

      const total = origCents + origCents + cents;
      if (totalsEl) totalsEl.textContent = `Dr ${money(total)} · Cr ${money(total)}`;
      updateBal(total, true);
      setProv(
        repBase,
        `canon_${repBase.toLowerCase().replace('-', '_')} v1`,
        `correction.repost.v1 · run PR-${nextNo - 1}`,
        'idem_4c0b7a21',
        origIdBase,
      );

      appendAudit([
        'Appended ', { b: revBase }, ` · reverses ${origIdBase} in full for ${money(origCents)}. The original stays.`,
      ]);
      appendAudit([
        'Appended ', { b: repBase },
        closed
          ? ` · forward repost at ${money(cents)} dated ${date}, linked to ${origIdBase}.`
          : ` · repost at ${money(cents)} linked to ${origIdBase}.`,
      ]);

      setStatus(
        closed
          ? `Appended ${revBase} and ${repBase} forward on ${date} at ${money(cents)}. December 2026 stays sealed; the new lines point back to ${origIdBase}.`
          : `Appended ${revBase} and ${repBase} for ${money(cents)}. ${origIdBase} stays exactly as posted, and debits and credits both total ${money(total)}.`,
        'ok',
      );
      press(repGroup);
    }, { signal });

    /* ------------------------ Step 03: close period ----------------------- */
    closeBtn.addEventListener('click', () => {
      if (periodClosed) return;
      if (stage < 1) {
        setStatus('Post an entry first, then close December 2026. Nothing was closed.', 'refused');
        postBtn.focus();
        return;
      }
      periodClosed = true;
      sheet.dataset.period = 'closed';
      if (periodEl) periodEl.textContent = 'Dec 2026 · closed';
      if (closeLabel) closeLabel.textContent = 'Dec 2026 closed';
      closeBtn.disabled = true;
      if (seal) {
        if (reduced) gsap.set(seal, { autoAlpha: 1, scale: 1 });
        else gsap.fromTo(seal, { autoAlpha: 0, scale: 1.7 }, { autoAlpha: 1, scale: 1, duration: 0.55, ease: 'back.out(1.7)' });
      }
      appendAudit([
        'Closed ', { b: 'Dec 2026' },
        '. Entries dated in December are read-only; new corrections must post forward in January 2027.',
      ]);
      setStatus('Closed Dec 2026. The period is sealed; any correction you run now posts forward in January 2027 and links back.', 'ok');
    }, { signal });

    /* ------------------------------- Reset ------------------------------- */
    function resetAll(animate: boolean) {
      stage = 0;
      periodClosed = false;
      nextNo = 9001;
      seq = 0;
      origCents = 0;
      origIdBase = 'JE-9001';
      origInfo = { acct: 'Office supplies', code: '6100' };

      form!.reset();
      corrEl.value = '945.00';
      accountSel!.disabled = false;
      memoInput!.disabled = false;
      amountInput!.disabled = false;
      postBtn!.disabled = false;
      reverseBtn!.disabled = true;
      closeBtn!.disabled = false;
      closeBtn!.setAttribute('aria-disabled', 'true');
      if (closeLabel) closeLabel.textContent = 'Close Dec 2026';
      if (postHint) postHint.textContent = initialHint;

      origGroup!.hidden = true;
      revGroup!.hidden = true;
      repGroup!.hidden = true;
      if (emptyEl) emptyEl.hidden = false;
      sheet!.dataset.period = 'open';
      if (periodEl) periodEl.textContent = 'Dec 2026 · open';

      if (seal) {
        if (reduced) gsap.set(seal, { autoAlpha: 0 });
        else gsap.to(seal, { autoAlpha: 0, scale: 0.9, duration: 0.2, overwrite: true });
      }

      updateBal(0, false);
      lastTotal = 0;
      if (totalsEl) totalsEl.textContent = 'Nothing posted';
      if (badge) badge.innerHTML = '<i aria-hidden="true"></i> Dr = Cr · balanced';
      clearProv();

      if (auditList) {
        auditList.innerHTML = '';
        const li = document.createElement('li');
        li.className = 'sb-audit__empty';
        li.textContent = 'Nothing has happened yet. Events append here and never disappear.';
        auditEl.appendChild(li);
      }
      if (auditCount) auditCount.textContent = '0 events';
      setStatus('Ready. Enter an amount and post the first entry.');
      if (animate) press(sheet);
    }

    resetBtn?.addEventListener('click', () => resetAll(true), { signal });

    resetAll(false);
    return () => ctrl.abort();
  });
}
