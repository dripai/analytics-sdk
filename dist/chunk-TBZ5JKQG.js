// src/sanitize.ts
var UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term"
];
var MAX_PROPS_BYTES = 2048;
function truncateStr(val, maxLen) {
  if (!val) return void 0;
  const trimmed = val.trim();
  if (!trimmed) return void 0;
  return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
}
function sanitizePath(raw) {
  if (!raw) return "/";
  let p = raw.trim();
  if (!p) return "/";
  const qIdx = p.indexOf("?");
  if (qIdx !== -1) p = p.slice(0, qIdx);
  const hIdx = p.indexOf("#");
  if (hIdx !== -1) p = p.slice(0, hIdx);
  if (!p.startsWith("/")) {
    try {
      const u = new URL(p, "http://local.invalid");
      p = u.pathname || "/";
    } catch {
      p = "/" + p;
    }
  }
  return p.length > 255 ? p.slice(0, 255) : p;
}
function extractUtmParams(search) {
  const out = {};
  if (!search) return out;
  try {
    const params = new URLSearchParams(search.startsWith("?") ? search : `?${search}`);
    for (const key of UTM_KEYS) {
      const val = truncateStr(params.get(key), 64);
      if (val) out[key] = val;
    }
  } catch {
  }
  return out;
}
function extractReferrerHost(referrer, currentHost) {
  if (!referrer) return void 0;
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (!host || currentHost && host === currentHost.toLowerCase()) {
      return void 0;
    }
    return truncateStr(host, 128);
  } catch {
    return void 0;
  }
}
function normalizeRouteTemplate(raw) {
  const cleaned = truncateStr(raw, 128);
  if (!cleaned) return void 0;
  const normalized = cleaned.replace(/:([A-Za-z0-9_]+)(\([^)]*\))?[?*+]?/g, "{$1}");
  return truncateStr(normalized, 128);
}
function sanitizeProps(props) {
  if (!props || typeof props !== "object") return void 0;
  try {
    const json = JSON.stringify(props);
    if (!json || json === "{}") return void 0;
    const byteLen = typeof TextEncoder !== "undefined" ? new TextEncoder().encode(json).length : json.length;
    if (byteLen > MAX_PROPS_BYTES) return void 0;
    return JSON.parse(json);
  } catch {
    return void 0;
  }
}
function generateUuid() {
  const c = typeof crypto !== "undefined" ? crypto : void 0;
  if (c?.randomUUID) {
    return c.randomUUID();
  }
  if (c?.getRandomValues) {
    const b = new Uint8Array(16);
    c.getRandomValues(b);
    b[6] = b[6] & 15 | 64;
    b[8] = b[8] & 63 | 128;
    const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (ch) => {
    const r = Math.random() * 16 | 0;
    const v = ch === "x" ? r : r & 3 | 8;
    return v.toString(16);
  });
}

export {
  sanitizePath,
  extractUtmParams,
  extractReferrerHost,
  normalizeRouteTemplate,
  sanitizeProps,
  generateUuid
};
