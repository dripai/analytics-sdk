import {
  normalizeRouteTemplate,
  sanitizePath
} from "./chunk-TBZ5JKQG.js";

// src/adapters/vue-router.ts
function extractRouteTemplate(to, basePath = "") {
  const lastMatched = to.matched && to.matched.length > 0 ? to.matched[to.matched.length - 1] : void 0;
  const raw = lastMatched?.path || to.path;
  const normalized = normalizeRouteTemplate(raw) ?? sanitizePath(to.path);
  if (basePath && !normalized.startsWith(basePath)) {
    return normalizeRouteTemplate(`${basePath.replace(/\/$/, "")}${normalized}`) ?? normalized;
  }
  return normalized;
}
function attachVueRouter(client, router, options = {}) {
  const basePath = options.basePath ?? "";
  let activeRoute = null;
  let maxScrollPct = 0;
  const updateScroll = () => {
    if (typeof document === "undefined" || typeof window === "undefined") return;
    const docEl = document.documentElement;
    const range = Math.max(0, docEl.scrollHeight - window.innerHeight);
    if (range <= 0) {
      maxScrollPct = Math.max(maxScrollPct, 100);
      return;
    }
    const pct = Math.min(100, Math.max(0, Math.round(window.scrollY / range * 100)));
    if (pct > maxScrollPct) maxScrollPct = pct;
  };
  const emitActiveLeave = () => {
    if (!activeRoute) return;
    updateScroll();
    client.trackPageLeave({
      routeTemplate: activeRoute.routeTemplate,
      path: activeRoute.path,
      durationMs: Date.now() - activeRoute.enteredAt,
      maxScrollPct
    });
    activeRoute = null;
  };
  const removeAfterEach = router.afterEach((to) => {
    emitActiveLeave();
    const path = sanitizePath(basePath ? `${basePath.replace(/\/$/, "")}${to.path}` : to.path);
    const routeTemplate = extractRouteTemplate(to, basePath);
    const titleKey = typeof to.meta?.titleKey === "string" ? to.meta.titleKey : void 0;
    maxScrollPct = 0;
    activeRoute = { routeTemplate, path, enteredAt: Date.now() };
    client.trackPageView({ routeTemplate, path, titleKey });
  });
  const onVisibilityChange = () => {
    if (typeof document !== "undefined" && document.visibilityState === "hidden") {
      emitActiveLeave();
      void client.flush();
    }
  };
  const onPageHide = () => {
    emitActiveLeave();
    void client.flush();
  };
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    window.addEventListener("scroll", updateScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);
  }
  return () => {
    removeAfterEach();
    if (typeof window !== "undefined" && typeof document !== "undefined") {
      window.removeEventListener("scroll", updateScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
    }
  };
}

export {
  attachVueRouter
};
