import { A as AnalyticsConfig, a as AnalyticsClient } from './types-DdxKrXVM.js';
export { b as AnalyticsEventEnvelope, F as FirstAttribution, P as PageLeaveOptions, c as PageViewOptions, T as TrackOptions, V as VueRouteLike, d as VueRouterLike } from './types-DdxKrXVM.js';
export { MpaAutoTrackOptions, attachMpaAutoTrack } from './adapters/mpa.js';
export { VueRouterTrackOptions, attachVueRouter } from './adapters/vue-router.js';

declare function createAnalytics(config: AnalyticsConfig): AnalyticsClient;

declare const UTM_KEYS: readonly ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
type UtmParams = Partial<Record<(typeof UTM_KEYS)[number], string>>;
declare function sanitizePath(raw?: string | null): string;
declare function extractUtmParams(search?: string): UtmParams;
declare function extractReferrerHost(referrer?: string, currentHost?: string): string | undefined;
declare function normalizeRouteTemplate(raw?: string): string | undefined;
declare function sanitizeProps(props?: Record<string, unknown>): Record<string, unknown> | undefined;

export { AnalyticsClient, AnalyticsConfig, createAnalytics, extractReferrerHost, extractUtmParams, normalizeRouteTemplate, sanitizePath, sanitizeProps };
