// Client entry: wire every page's widgets. Safe to call once from the layout script.
import { initGlobals } from './ui';
import { initDocs, initInvoiceDesk, initLedger, initPosting } from './home-a';
import {
  initCorrection,
  initExtension,
  initInstance,
  initLock,
  initReports,
} from './home-b';
import { initSandbox } from './sandbox';

let started = false;

export function initApp() {
  if (started || typeof document === 'undefined') return;
  started = true;
  initGlobals();
  initDocs();
  initInvoiceDesk();
  initPosting();
  initLedger();
  initCorrection();
  initLock();
  initReports();
  initInstance();
  initExtension();
  initSandbox();
}
