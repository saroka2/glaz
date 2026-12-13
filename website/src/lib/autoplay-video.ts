/**
 * Ambient (background) video helpers.
 * Mobile browsers often block autoplay and show a native center Play control —
 * keep videos muted/inline, hide that UI, and retry play after the first gesture.
 */

export function prepareAmbientVideo(el: HTMLVideoElement) {
  el.muted = true;
  el.defaultMuted = true;
  el.volume = 0;
  el.controls = false;
  el.playsInline = true;
  el.setAttribute("muted", "");
  el.setAttribute("playsinline", "");
  el.setAttribute("webkit-playsinline", "");
  el.removeAttribute("controls");
  el.disablePictureInPicture = true;
  if ("disableRemotePlayback" in el) {
    (el as HTMLVideoElement & { disableRemotePlayback: boolean }).disableRemotePlayback =
      true;
  }
}

/** Wait until the element can start playback (or timeout). */
export function whenVideoCanPlay(
  el: HTMLVideoElement,
  timeoutMs = 12000,
): Promise<boolean> {
  if (el.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    let done = false;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      el.removeEventListener("canplay", onReady);
      el.removeEventListener("loadeddata", onReady);
      el.removeEventListener("error", onFail);
      window.clearTimeout(timer);
      resolve(ok);
    };
    const onReady = () => finish(true);
    const onFail = () => finish(false);
    const timer = window.setTimeout(() => finish(el.readyState >= 2), timeoutMs);
    el.addEventListener("canplay", onReady, { once: true });
    el.addEventListener("loadeddata", onReady, { once: true });
    el.addEventListener("error", onFail, { once: true });
    // Kick decode if src is set but idle.
    if (el.networkState === HTMLMediaElement.NETWORK_IDLE && el.readyState < 2) {
      try {
        el.load();
      } catch {
        /* ignore */
      }
    }
  });
}

/**
 * Muted autoplay that waits for buffer and retries on stall / gesture.
 * Returns cleanup.
 */
export async function playAmbientWhenReady(
  el: HTMLVideoElement,
): Promise<boolean> {
  prepareAmbientVideo(el);
  const ready = await whenVideoCanPlay(el);
  if (!ready) return false;
  try {
    await el.play();
    return true;
  } catch {
    return false;
  }
}

type BindOptions = {
  /** Return false to skip play (e.g. section out of view). Default: always ok. */
  when?: () => boolean;
  loop?: boolean;
};

/**
 * Keeps an ambient video playing when allowed. Returns cleanup.
 */
export function bindAmbientAutoplay(
  el: HTMLVideoElement,
  options: BindOptions = {},
) {
  prepareAmbientVideo(el);
  if (options.loop !== false) el.loop = true;

  let cancelled = false;

  const allowed = () => {
    if (cancelled) return false;
    if (document.visibilityState !== "visible") return false;
    if (options.when && !options.when()) return false;
    return true;
  };

  const tryPlay = () => {
    if (!allowed()) return;
    prepareAmbientVideo(el);
    const run = () => {
      if (!allowed()) return;
      void el.play().catch(() => undefined);
    };
    if (el.readyState >= 2) run();
    else el.addEventListener("loadeddata", run, { once: true });
  };

  const onReady = () => tryPlay();
  el.addEventListener("loadeddata", onReady);
  el.addEventListener("canplay", onReady);

  const onVis = () => {
    if (document.visibilityState === "visible") tryPlay();
  };
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("pageshow", tryPlay);

  const unlockEvents = ["pointerdown", "touchstart", "keydown", "click"] as const;
  for (const evt of unlockEvents) {
    window.addEventListener(evt, tryPlay, { passive: true });
  }

  tryPlay();

  return {
    tryPlay,
    dispose: () => {
      cancelled = true;
      el.removeEventListener("loadeddata", onReady);
      el.removeEventListener("canplay", onReady);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pageshow", tryPlay);
      for (const evt of unlockEvents) {
        window.removeEventListener(evt, tryPlay);
      }
    },
  };
}
