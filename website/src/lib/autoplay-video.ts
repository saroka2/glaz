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
