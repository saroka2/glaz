/**
 * Critical-path boot gate for SiteIntro.
 * Waits only for first-screen assets — not gallery / below-fold media.
 */

export const HERO_MEDIA_READY_EVENT = "hero-media-ready";

const INTRO_IMAGES = [
  "/images/brand/logo-iris-transparent.png",
  "/images/brand/logo-lockup.png?v=4",
] as const;

const FONT_TIMEOUT_MS = 1500;
const HERO_TIMEOUT_MS = 5000;

type BootWindow = Window & {
  __heroMediaReady?: boolean;
};

function bootWindow(): BootWindow {
  return window as BootWindow;
}

/** Mark + broadcast — safe to call more than once. */
export function signalHeroMediaReady() {
  if (typeof window === "undefined") return;
  const w = bootWindow();
  if (w.__heroMediaReady) return;
  w.__heroMediaReady = true;
  window.dispatchEvent(new CustomEvent(HERO_MEDIA_READY_EVENT));
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | void> {
  return new Promise((resolve) => {
    let done = false;
    const finish = (value?: T) => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      resolve(value);
    };
    const timer = window.setTimeout(() => finish(), ms);
    promise.then(
      (v) => finish(v),
      () => finish(),
    );
  });
}

function loadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    const done = () => resolve();
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().then(done, done);
      } else {
        done();
      }
    };
    img.onerror = done;
    img.src = src;
  });
}

function waitForFonts(): Promise<void> {
  if (!document.fonts?.ready) return Promise.resolve();
  return withTimeout(document.fonts.ready.then(() => undefined), FONT_TIMEOUT_MS).then(
    () => undefined,
  );
}

function waitForHeroMedia(): Promise<void> {
  if (bootWindow().__heroMediaReady) return Promise.resolve();

  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      window.removeEventListener(HERO_MEDIA_READY_EVENT, onReady);
      resolve();
    };
    const onReady = () => finish();
    const timer = window.setTimeout(finish, HERO_TIMEOUT_MS);
    window.addEventListener(HERO_MEDIA_READY_EVENT, onReady);
  });
}

/** Resolves when critical first-screen assets are ready (or individually timed out). */
export async function waitForBootReady(): Promise<void> {
  await Promise.allSettled([
    waitForFonts(),
    Promise.all(INTRO_IMAGES.map((src) => loadImage(src))),
    waitForHeroMedia(),
  ]);
}
