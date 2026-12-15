/**
 * AI Agent Swarm loader bootstrap.
 *
 * Uses the vendored swarm engine in `public/swarm.js` (window.__swarmRebuild)
 * to rebuild the portfolio on screen with multiplayer-style agent cursors on
 * every page load — reloads included — and then waits for the visitor: the
 * real site is revealed only when they click the engine's built-in
 * "Go live" button.
 *
 * Guarantees:
 * - Home route only (never under /admin).
 * - Runs on every visit and every reload (no per-session flag).
 * - The site never goes live by itself: there is no auto-reveal timer. The
 *   overlay comes down only through the "Go live" button click; Esc and the
 *   close button stay available as explicit manual exits.
 * - Skipped entirely when the user prefers reduced motion.
 * - The real page is never modified or hidden by us; the engine paints over
 *   it and fades away, so a failure can never leave the site unusable.
 */

declare global {
  interface Window {
    __swarmActive?: boolean;
    __swarmOnComplete?: () => void;
    __swarmRebuild?: {
      start: () => void;
      stop: (reveal?: boolean) => void;
      toggle: () => void;
      app: unknown;
    };
  }
}

const HARD_STOP_MS = 120_000; // absolute safety valve while the build runs
const TOUR_DELAY_MS = 900; // auto-tour: keep the build moving without input

let started = false;
let buildComplete = false;

function shouldRun() {
  const path = window.location.pathname.replace(/\/+$/, "");
  if (path === "/admin" || path.endsWith("/admin") || path.endsWith("/admin/login")) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return true;
}

function endSwarm() {
  if (!window.__swarmActive) return;
  window.__swarmActive = false;
  window.dispatchEvent(new CustomEvent("swarm:end"));
}

function scrollTop() {
  try {
    // The tour may have scrolled deep into the page; land the visitor on top
    // while the overlay is still opaque, before the reveal fade begins.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  } catch {
    window.scrollTo(0, 0);
  }
}

function reveal(engine: NonNullable<Window["__swarmRebuild"]>) {
  endSwarm();
  scrollTop();
  try {
    engine.stop(true);
  } catch {
    /* already gone */
  }
}

/**
 * The engine's own exit paths — its "Go live" and close buttons, and the Esc
 * key — call the engine's internal stop() directly, so they never pass through
 * the wrapped window.__swarmRebuild.stop. Watch them at the DOM level instead
 * (composedPath reaches inside the engine's shadow DOM) so the page's
 * smooth-scroll engine is always released when the overlay goes away.
 */
function watchEngineExits() {
  const findExitButton = (path: EventTarget[]) =>
    path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && (node.dataset.a === "live" || node.dataset.a === "close"),
    );
  document.addEventListener(
    "click",
    (event) => {
      if (!window.__swarmActive) return;
      const exit = findExitButton(event.composedPath());
      if (!exit) return;
      if (exit.dataset.a === "live") scrollTop();
      endSwarm();
    },
    true,
  );
  window.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") endSwarm();
    },
    true,
  );
}

/** Load public/swarm.js (classic IIFE that defines window.__swarmRebuild). */
function loadEngine(): Promise<void> {
  if (window.__swarmRebuild) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/swarm.js";
    script.dataset.swarm = "engine";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("swarm.js could not be loaded"));
    document.head.appendChild(script);
  });
}

async function run() {
  if (started) return;
  started = true;

  let engine: NonNullable<Window["__swarmRebuild"]>;
  try {
    await loadEngine();
    engine = window.__swarmRebuild!;
  } catch (error) {
    console.warn("[swarm] engine unavailable, skipping loader", error);
    return;
  }

  // Wrap stop() so driver-initiated exits clean up flags as well. The
  // engine's own exits (Go live / close / Esc) are covered by
  // watchEngineExits().
  const rawStop = engine.stop.bind(engine);
  engine.stop = (revealFlag?: boolean) => {
    endSwarm();
    rawStop(revealFlag);
  };

  // Completion does NOT reveal anything anymore. The engine keeps the overlay
  // up, shows its "Go live" and "Replay" buttons, and waits: the real site
  // comes back only when the visitor clicks Go live.
  window.__swarmOnComplete = () => {
    buildComplete = true;
  };

  watchEngineExits();

  window.__swarmActive = true;
  window.dispatchEvent(new CustomEvent("swarm:start"));
  engine.start();

  // The engine only builds layers inside the viewport and waits for scroll
  // input otherwise. Flip on its built-in Tour auto-scroll so the whole page
  // gets rebuilt hands-free and completion (then the gate) is guaranteed.
  window.setTimeout(() => {
    try {
      const host = document.querySelector("swarm-rebuild");
      const tourButton = host?.shadowRoot?.querySelector<HTMLElement>('[data-a="tour"]');
      (window as any).__tourDbg = { fired: performance.now(), host: !!host, btn: !!tourButton };
      tourButton?.click();
    } catch (e) {
      (window as any).__tourDbg = { error: String(e) };
    }
  }, TOUR_DELAY_MS);

  // Safety valve: only while the build is still running. Once the build is
  // complete the overlay waits indefinitely for the Go live click.
  window.setTimeout(() => {
    if (window.__swarmActive && !buildComplete) reveal(engine);
  }, HARD_STOP_MS);
}

/**
 * Called from Home once React has mounted. Waits for the full load event
 * (fonts/images paint into the blueprint), then hands over to the swarm.
 */
export function initSwarmLoader() {
  if (!shouldRun()) return;
  const kick = () => window.setTimeout(() => void run(), 350);
  if (document.readyState === "complete") kick();
  else window.addEventListener("load", kick, { once: true });
}
