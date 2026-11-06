import { Layers, Sparkles, Compass } from 'lucide-react';
import type { Track } from '../../types';
import type { DevNavItem } from '../empty';
import { nexusTrack } from '../nexus';
import { forgeTrack } from '../forge';
import { miniasmTrack } from '../miniasm';

/**
 * Dev-only tracks and their nav entries. `#dev-tracks` resolves here during
 * `npm run dev` and to src/tracks/empty.ts in a production build, so nothing in
 * this file — including the track's name — reaches the shipped bundle.
 *
 * src/tracks/nexus/ is gitignored: it exists only on this machine.
 */
export const devTracks: Track[] = [nexusTrack, forgeTrack, miniasmTrack];

export const devNavItems: DevNavItem[] = [
  { to: '/track/nexus', label: 'Nexus (phased)', icon: Layers },
  { to: '/track/forge', label: 'Forge (AI tools)', icon: Sparkles },
  { to: '/track/meridian', label: 'Meridian (project)', icon: Compass },
];
