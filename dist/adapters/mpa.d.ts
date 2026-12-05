import { a as AnalyticsClient } from '../types-DdxKrXVM.js';

interface MpaAutoTrackOptions {
    routeTemplate?: string;
    titleKey?: string;
}
declare function attachMpaAutoTrack(client: AnalyticsClient, options?: MpaAutoTrackOptions): () => void;

export { type MpaAutoTrackOptions, attachMpaAutoTrack };
