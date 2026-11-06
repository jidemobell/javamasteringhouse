import type { ComponentType } from 'react';
import type { Track } from '../types';

export interface DevNavItem {
  to: string;
  label: string;
  icon: ComponentType<{ size?: number | string }>;
}

/**
 * Production resolution target for the `#dev-tracks` alias (see vite.config.ts).
 *
 * Work-derived tracks live in src/tracks/dev/ and are gitignored, so a CI build has
 * neither the code nor the content. Resolving to empty lists here guarantees the
 * production bundle contains neither the track nor its name in the sidebar.
 */
export const devTracks: Track[] = [];
export const devNavItems: DevNavItem[] = [];
