interface AnalyticsConfig {
    siteId: string;
    app: string;
    endpoint?: string;
    batchSize?: number;
    flushIntervalMs?: number;
    sessionTimeoutMs?: number;
}
interface FirstAttribution {
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    referrer_host?: string;
    landing_path?: string;
}
interface AnalyticsEventEnvelope {
    event_id: string;
    event_name: string;
    occurred_at: string;
    app: string;
    visitor_id: string;
    session_id: string;
    route_template?: string;
    path?: string;
    referrer_host?: string;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    utm_content?: string;
    utm_term?: string;
    viewport?: string;
    duration_ms?: number | null;
    first_attribution?: FirstAttribution;
    props?: Record<string, unknown>;
}
interface TrackOptions {
    routeTemplate?: string;
    path?: string;
    durationMs?: number | null;
    props?: Record<string, unknown>;
}
interface PageViewOptions {
    routeTemplate?: string;
    path?: string;
    titleKey?: string;
}
interface PageLeaveOptions {
    routeTemplate?: string;
    path?: string;
    durationMs: number;
    maxScrollPct?: number;
}
interface AnalyticsClient {
    track(eventName: string, options?: TrackOptions): void;
    trackPageView(options?: PageViewOptions): void;
    trackPageLeave(options: PageLeaveOptions): void;
    trackCtaClick(trackId: string, targetPath?: string): void;
    setIdentityToken(token: string | null | undefined): void;
    getVisitorId(): string;
    flush(): Promise<void>;
    destroy(): void;
}
interface VueRouteLike {
    path: string;
    matched?: ReadonlyArray<{
        path?: string;
    }>;
    meta?: Record<string, unknown>;
}
interface VueRouterLike {
    afterEach(guard: (to: VueRouteLike, from?: VueRouteLike) => unknown): () => void;
}

export type { AnalyticsConfig as A, FirstAttribution as F, PageLeaveOptions as P, TrackOptions as T, VueRouteLike as V, AnalyticsClient as a, AnalyticsEventEnvelope as b, PageViewOptions as c, VueRouterLike as d };
