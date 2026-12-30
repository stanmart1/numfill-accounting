// Astro adapter (ClientRouter). Call start(setup) once from the layout's <script>.
import { cancelLeave, cleanup, enter, leave, syncFlags, boot } from './index';

let navigating = false;
let navToken = 0;

export function start(setup?: () => void) {
  document.addEventListener('astro:before-preparation', (e) => {
    navigating = true;
    const token = ++navToken;
    const ev = e as Event & { loader: () => Promise<unknown>; signal?: AbortSignal };
    const load = ev.loader;
    ev.loader = async () => {
      let aborted = false;
      const onAbort = () => {
        aborted = true;
        if (token === navToken) navigating = false;
        void cancelLeave();
      };
      ev.signal?.addEventListener('abort', onAbort, { once: true });
      try {
        // An abort should also resolve the leave wait so this loader does not hang.
        const leaving = leave();
        await Promise.all([leaving, load()]);
      } finally {
        ev.signal?.removeEventListener('abort', onAbort);
      }
      if (aborted) return;
    };
  });
  document.addEventListener('astro:before-swap', () => cleanup());
  document.addEventListener('astro:after-swap', () => {
    syncFlags();
    document.getElementById('loader')?.remove();
  });
  document.addEventListener('astro:page-load', () => {
    if (!navigating) return void boot(setup);
    navigating = false;
    void enter({ hash: location.hash });
  });
  void boot(setup);
}
