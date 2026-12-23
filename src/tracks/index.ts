import type { Track } from '../types';
import { devTracks } from '#dev-tracks';
import { fluxTrack } from './flux';
import { sentinelTrack } from './sentinel';
import { guitarlabTrack } from './guitarlab';
import { beaconTrack } from './beacon';
import { hermanTrack } from './herman';
import { calibreTrack } from './calibre';
import { drydockTrack } from './drydock';
import { wardenTrack } from './warden';
import { signalTrack } from './signal';
import { relayTrack } from './relay';

// Public tracks. Everything here is safe to ship.
const publicTracks: Track[] = [
  fluxTrack,
  sentinelTrack,
  guitarlabTrack,
  beaconTrack,
  wardenTrack,
  hermanTrack,
  calibreTrack,
  drydockTrack,
  signalTrack,
  relayTrack,
];

// Dev-only tracks come through an alias that resolves to an empty list in production.
export const tracks: Track[] = [...publicTracks, ...devTracks];

export const tracksById: Record<string, Track> = Object.fromEntries(
  tracks.map((t) => [t.id, t]),
);

export { devNavItems } from '#dev-tracks';
