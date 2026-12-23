import { Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/cn';
import { BookOpen, Home, BookMarked, Zap, Shield, Activity, Gauge, Container, FlaskConical, BarChart3, Radio, Brain, Network } from 'lucide-react';
import { ProgressIO } from './ProgressIO';
import { tracksById, devNavItems } from '../tracks';

const items = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/how-to-use', label: 'How to use', icon: BookMarked },
  { to: '/track/flux', label: 'Flux (reactive)', icon: Zap },
  { to: '/track/sentinel', label: 'Sentinel (security)', icon: Shield },
  { to: '/track/guitarlab', label: 'GuitarLab (OSS Java)', icon: Gauge },
  { to: '/track/beacon', label: 'Beacon (SRE)', icon: Activity },
  { to: '/track/warden', label: 'Warden (estate poll)', icon: Radio },
  { to: '/track/drydock', label: 'Drydock (K8s delivery)', icon: Container },
  { to: '/track/herman', label: 'Herman (spec harness)', icon: FlaskConical },
  { to: '/track/calibre', label: 'Calibre (analytics)', icon: BarChart3 },
  { to: '/track/signal', label: 'Signal (problem → agent)', icon: Brain },
  { to: '/track/relay', label: 'Relay (agent ↔ agent, MCP)', icon: Network },
  { to: '/concepts', label: 'Concepts', icon: BookOpen },
];

// A track link only appears if the track is present in this build. Dev-only tracks
// resolve to nothing in production, so their nav entry disappears with them.
const trackIdFrom = (to: string) => to.match(/^\/track\/([^/]+)$/)?.[1];

// Dev-only track links sit directly after Home and How to use.
const allItems = [...items.slice(0, 2), ...devNavItems, ...items.slice(2)];

const visibleItems = allItems.filter(({ to }) => {
  const id = trackIdFrom(to);
  return !id || Boolean(tracksById[id]);
});

export function Sidebar() {
  const { pathname } = useLocation();
  return (
    <aside className="w-60 shrink-0 border-r border-ink-800 bg-ink-900 p-4 flex flex-col gap-1 overflow-y-auto">
      <div className="px-2 py-3 mb-2">
        <div className="text-lg font-semibold text-slate-100">Learning Lab</div>
        <div className="text-xs text-slate-500">Engineering, mid → advanced</div>
      </div>
      {visibleItems.map(({ to, label, icon: Icon }) => {
        const active =
          to === '/' ? pathname === '/' : pathname.startsWith(to);
        return (
          <Link
            key={to}
            to={to}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-md text-sm',
              active
                ? 'bg-ink-800 text-accent'
                : 'text-slate-400 hover:bg-ink-800 hover:text-slate-200'
            )}
          >
            <Icon size={16} />
            {label}
          </Link>
        );
      })}
      <div className="mt-auto pt-4 border-t border-ink-800 flex flex-col gap-3">
        <ProgressIO />
        <div className="text-[11px] text-slate-500 px-2">
          Sources: <code className="text-slate-400">general-knowlegde/</code>{' '}
          and <code className="text-slate-400">mini-asm/projectcore/</code>
        </div>
      </div>
    </aside>
  );
}
