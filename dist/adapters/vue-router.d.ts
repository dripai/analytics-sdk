import { a as AnalyticsClient, d as VueRouterLike } from '../types-DdxKrXVM.js';

interface VueRouterTrackOptions {
    basePath?: string;
}
declare function attachVueRouter(client: AnalyticsClient, router: VueRouterLike, options?: VueRouterTrackOptions): () => void;

export { type VueRouterTrackOptions, attachVueRouter };
