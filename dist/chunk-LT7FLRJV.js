import {
  sanitizePath
} from "./chunk-TBZ5JKQG.js";

// src/adapters/mpa.ts
function attachMpaAutoTrack(client, options = {}) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return () => {
    };
  }
  const metaRoute = document.querySelector('meta[name="analytics-route-template"]')?.getAttribute("content");
  const routeTemplate = options.routeTemplate || metaRoute || sanitizePath(window.location.pathname);
  const path = sanitizePath(window.location.pathname);
  let enteredAt = Date.now();
  let maxScrollPct = 0;
  let leaveSent = false;
  const updateScroll = () => {
    const docEl = document.documentElement;
    const scrollRange = Math.max(0, docEl.scrollHeight - window.innerHeight);
    if (scrollRange <= 0) {
      maxScrollPct = Math.max(maxScrollPct, 100);
      return;
    }
    const pct = Math.min(100, Math.max(0, Math.round(window.scrollY / scrollRange * 100)));
    if (pct > maxScrollPct) maxScrollPct = pct;
  };
  const emitLeave = () => {
    if (leaveSent) return;
    leaveSent = true;
    updateScroll();
    client.trackPageLeave({
      routeTemplate,
      path,
      durationMs: Date.now() - enteredAt,
      maxScrollPct
    });
    void client.flush();
  };
  const onVisibilityChange = () => {
    if (document.visibilityState === "hidden") {
      emitLeave();
    } else if (document.visibilityState === "visible") {
      leaveSent = false;
      enteredAt = Date.now();
    }
  };
  const onPageHide = () => {
    emitLeave();
  };
  const onClick = (ev) => {
    const target = ev.target;
    const trackedEl = target?.closest?.("[data-track]");
    if (!trackedEl) return;
    const trackId = trackedEl.getAttribute("data-track")?.trim();
    if (!trackId) return;
    const explicitTarget = trackedEl.getAttribute("data-track-target");
    const anchorHref = trackedEl.closest("a")?.getAttribute("href");
    const targetPath = explicitTarget ?? anchorHref ?? void 0;
    client.trackCtaClick(trackId, targetPath);
  };
  client.trackPageView({ routeTemplate, path, titleKey: options.titleKey });
  window.addEventListener("scroll", updateScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("pagehide", onPageHide);
  document.addEventListener("click", onClick, true);
  return () => {
    window.removeEventListener("scroll", updateScroll);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("pagehide", onPageHide);
    document.removeEventListener("click", onClick, true);
  };
}

export {
  attachMpaAutoTrack
};
