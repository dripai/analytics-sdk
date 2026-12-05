import {
  attachMpaAutoTrack
} from "./chunk-LT7FLRJV.js";
import {
  attachVueRouter
} from "./chunk-EMVJT25Y.js";
import {
  extractReferrerHost,
  extractUtmParams,
  generateUuid,
  normalizeRouteTemplate,
  sanitizePath,
  sanitizeProps
} from "./chunk-TBZ5JKQG.js";

// src/identity.ts
var VISITOR_KEY = "drip_vid";
var SESSION_KEY = "drip_sid";
var SESSION_TS_KEY = "drip_sid_ts";
var FIRST_ATTR_KEY = "drip_first_attr";
var DEFAULT_SESSION_TIMEOUT_MS = 30 * 60 * 1e3;
function safeGet(storage, key) {
  try {
    return storage ? storage.getItem(key) : null;
  } catch {
    return null;
  }
}
function safeSet(storage, key, val) {
  try {
    storage?.setItem(key, val);
  } catch {
  }
}
var IdentityManager = class {
  constructor(sessionTimeoutMs = DEFAULT_SESSION_TIMEOUT_MS) {
    this.memVisitorId = null;
    this.memSessionId = null;
    this.memSessionTs = 0;
    this.memFirstAttr = null;
    this.sessionTimeoutMs = sessionTimeoutMs;
  }
  getVisitorId() {
    const ls = typeof window !== "undefined" ? window.localStorage : void 0;
    const stored = safeGet(ls, VISITOR_KEY);
    if (stored) {
      this.memVisitorId = stored;
      return stored;
    }
    if (!this.memVisitorId) {
      this.memVisitorId = generateUuid();
    }
    safeSet(ls, VISITOR_KEY, this.memVisitorId);
    return this.memVisitorId;
  }
  getOrRefreshSessionId(nowMs = Date.now()) {
    const ss = typeof window !== "undefined" ? window.sessionStorage : void 0;
    const storedSid = safeGet(ss, SESSION_KEY) ?? this.memSessionId;
    const storedTsRaw = safeGet(ss, SESSION_TS_KEY);
    const storedTs = storedTsRaw ? Number(storedTsRaw) : this.memSessionTs;
    const expired = !storedSid || !Number.isFinite(storedTs) || nowMs - storedTs > this.sessionTimeoutMs;
    const sid = expired ? generateUuid() : storedSid;
    this.memSessionId = sid;
    this.memSessionTs = nowMs;
    safeSet(ss, SESSION_KEY, sid);
    safeSet(ss, SESSION_TS_KEY, String(nowMs));
    return sid;
  }
  getOrInitFirstAttribution(input) {
    const ls = typeof window !== "undefined" ? window.localStorage : void 0;
    const raw = safeGet(ls, FIRST_ATTR_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          this.memFirstAttr = parsed;
          return parsed;
        }
      } catch {
      }
    }
    if (this.memFirstAttr) {
      return this.memFirstAttr;
    }
    const attr = {
      landing_path: sanitizePath(input.landingPath)
    };
    if (input.utm.utm_source) attr.utm_source = input.utm.utm_source;
    if (input.utm.utm_medium) attr.utm_medium = input.utm.utm_medium;
    if (input.utm.utm_campaign) attr.utm_campaign = input.utm.utm_campaign;
    if (input.referrerHost) attr.referrer_host = input.referrerHost;
    this.memFirstAttr = attr;
    safeSet(ls, FIRST_ATTR_KEY, JSON.stringify(attr));
    return attr;
  }
};

// src/transport.ts
var EventTransport = class {
  constructor(opts) {
    this.queue = [];
    this.identityToken = null;
    this.timer = null;
    this.endpoint = opts.endpoint;
    this.siteId = opts.siteId;
    this.batchSize = Math.min(20, Math.max(1, opts.batchSize ?? 10));
    this.flushIntervalMs = Math.max(200, opts.flushIntervalMs ?? 3e3);
  }
  setIdentityToken(token) {
    const trimmed = typeof token === "string" ? token.trim() : "";
    this.identityToken = trimmed || null;
  }
  enqueue(event) {
    this.queue.push(event);
    this.ensureTimer();
    if (this.queue.length >= this.batchSize) {
      void this.flush();
    }
  }
  async flush() {
    if (this.queue.length === 0) return;
    while (this.queue.length > 0) {
      const batch = this.queue.splice(0, 20);
      await this.sendBatch(batch);
    }
  }
  destroy() {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
  ensureTimer() {
    if (this.timer !== null) return;
    this.timer = setInterval(() => {
      void this.flush();
    }, this.flushIntervalMs);
    if (typeof this.timer === "object" && this.timer && "unref" in this.timer) {
      this.timer.unref();
    }
  }
  async sendBatch(events) {
    if (events.length === 0 || typeof fetch !== "function") return;
    const headers = {
      "Content-Type": "application/json",
      "X-Site-Id": this.siteId
    };
    if (this.identityToken) {
      headers["X-Analytics-Identity"] = this.identityToken;
    }
    try {
      await fetch(this.endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify({ events }),
        keepalive: true,
        credentials: "omit"
      });
    } catch {
    }
  }
};

// src/client.ts
function getViewport() {
  if (typeof window === "undefined") return void 0;
  const w = window.innerWidth;
  const h = window.innerHeight;
  return w > 0 && h > 0 ? `${w}x${h}` : void 0;
}
function createAnalytics(config) {
  const identity = new IdentityManager(config.sessionTimeoutMs);
  const transport = new EventTransport({
    endpoint: config.endpoint ?? "/_t/collect",
    siteId: config.siteId,
    batchSize: config.batchSize,
    flushIntervalMs: config.flushIntervalMs
  });
  const loc = typeof window !== "undefined" ? window.location : void 0;
  const doc = typeof document !== "undefined" ? document : void 0;
  const initialUtm = extractUtmParams(loc?.search);
  const initialReferrer = extractReferrerHost(doc?.referrer, loc?.hostname);
  const firstAttribution = identity.getOrInitFirstAttribution({
    utm: initialUtm,
    referrerHost: initialReferrer,
    landingPath: loc?.pathname ?? "/"
  });
  const track = (eventName, options = {}) => {
    try {
      const curLoc = typeof window !== "undefined" ? window.location : void 0;
      const curDoc = typeof document !== "undefined" ? document : void 0;
      const utm = extractUtmParams(curLoc?.search);
      const refHost = extractReferrerHost(curDoc?.referrer, curLoc?.hostname);
      const path = sanitizePath(options.path ?? curLoc?.pathname ?? "/");
      const routeTemplate = normalizeRouteTemplate(options.routeTemplate ?? path);
      const envelope = {
        event_id: generateUuid(),
        event_name: eventName,
        occurred_at: (/* @__PURE__ */ new Date()).toISOString(),
        app: config.app,
        visitor_id: identity.getVisitorId(),
        session_id: identity.getOrRefreshSessionId(),
        route_template: routeTemplate,
        path,
        referrer_host: refHost,
        utm_source: utm.utm_source,
        utm_medium: utm.utm_medium,
        utm_campaign: utm.utm_campaign,
        utm_content: utm.utm_content,
        utm_term: utm.utm_term,
        viewport: getViewport(),
        duration_ms: options.durationMs ?? null,
        first_attribution: firstAttribution,
        props: sanitizeProps(options.props)
      };
      transport.enqueue(envelope);
    } catch {
    }
  };
  return {
    track,
    trackPageView(options = {}) {
      track("page_view", {
        routeTemplate: options.routeTemplate,
        path: options.path,
        props: options.titleKey ? { title_key: options.titleKey } : void 0
      });
    },
    trackPageLeave(options) {
      const durationMs = Math.max(0, Math.round(options.durationMs));
      const props = typeof options.maxScrollPct === "number" ? { max_scroll_pct: Math.min(100, Math.max(0, Math.round(options.maxScrollPct))) } : void 0;
      track("page_leave", {
        routeTemplate: options.routeTemplate,
        path: options.path,
        durationMs,
        props
      });
    },
    trackCtaClick(trackId, targetPath) {
      if (!trackId) return;
      track("cta_click", {
        props: {
          track_id: trackId.slice(0, 64),
          ...targetPath ? { target_path: sanitizePath(targetPath) } : {}
        }
      });
    },
    setIdentityToken(token) {
      transport.setIdentityToken(token);
    },
    getVisitorId() {
      return identity.getVisitorId();
    },
    flush() {
      return transport.flush();
    },
    destroy() {
      transport.destroy();
    }
  };
}
export {
  attachMpaAutoTrack,
  attachVueRouter,
  createAnalytics,
  extractReferrerHost,
  extractUtmParams,
  normalizeRouteTemplate,
  sanitizePath,
  sanitizeProps
};
