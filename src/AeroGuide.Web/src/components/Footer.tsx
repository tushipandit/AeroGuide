import type { NavTab } from '../types';

interface FooterProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const MOBILE_ITEMS: { id: NavTab; icon: 'live' | 'home' | 'health' | 'route' | 'community'; label: string }[] = [
  { id: 'live-aqi-and-diagnostics', icon: 'live', label: 'Live' },
  { id: 'indoor-air-and-iaq-index', icon: 'home', label: 'Indoor' },
  { id: 'ai-health-recommendations', icon: 'health', label: 'Health' },
  { id: 'sustainable-commute-and-routines', icon: 'route', label: 'Routes' },
  { id: 'community-action', icon: 'community', label: 'Community' },
];

function NavIcon({ name, active }: { name: 'live' | 'home' | 'health' | 'route' | 'community'; active: boolean }) {
  const color = active ? 'currentColor' : 'currentColor';
  if (name === 'live') return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[21px] w-[21px]" fill="none" stroke={color} strokeWidth="1.8"><path d="M4 14a8 8 0 0 1 16 0M7 14a5 5 0 0 1 10 0M10 14a2 2 0 0 1 4 0"/><circle cx="12" cy="18" r="1.5" fill="currentColor" stroke="none"/></svg>;
  if (name === 'home') return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[21px] w-[21px]" fill="none" stroke={color} strokeWidth="1.8"><path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5M9 20v-6h6v6"/></svg>;
  if (name === 'health') return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[21px] w-[21px]" fill="none" stroke={color} strokeWidth="1.8"><path d="M12 21s-7-4.35-7-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7 3.5C19 16.65 12 21 12 21Z"/><path d="M12 9v7M8.5 12.5h7"/></svg>;
  if (name === 'route') return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[21px] w-[21px]" fill="none" stroke={color} strokeWidth="1.8"><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.5 18h5l-2-6h4l2 6M10.5 12l2-5h4"/></svg>;
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[21px] w-[21px]" fill="none" stroke={color} strokeWidth="1.8"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2"/><path d="M3.5 20v-2a5.5 5.5 0 0 1 11 0v2M14 14.5a4 4 0 0 1 6.5 3V20"/></svg>;
}

export function Footer({ activeTab, onSelectTab }: FooterProps) {
  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-outline-variant/25 bg-surface-container-lowest/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 px-1 py-1.5">
          {MOBILE_ITEMS.map((item) => {
            const active = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`min-h-12 flex flex-col items-center justify-center rounded-lg gap-0.5 ${
                  active ? 'text-primary bg-primary/8' : 'text-on-surface-variant'
                }`}
              >
                <NavIcon name={item.icon} active={active} />
                <span className="text-[9px] font-bold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <footer className="hidden md:block w-full bg-surface-container-low mt-6 py-3 border-t border-outline-variant/20 pb-[env(safe-area-inset-bottom)]">
        <div className="w-full px-6 lg:px-8 flex items-center justify-between gap-4 text-xs text-on-surface-variant">
        <div className="flex items-center gap-2">
          <span className="font-display text-base font-bold text-primary">AeroGuide</span>
          <span className="text-outline">|</span>
          <span>Real-Time Atmospheric Physics &amp; Health Telemetry</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onSelectTab('live-aqi-and-diagnostics')}
            className="hover:text-on-surface font-semibold transition-colors cursor-pointer"
          >
            Air Quality Index
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('indoor-air-and-iaq-index')}
            className="hover:text-on-surface font-semibold transition-colors cursor-pointer"
          >
            IAQ Sensor Network
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('ai-health-recommendations')}
            className="hover:text-on-surface font-semibold transition-colors cursor-pointer"
          >
            Medical Guidelines
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('sustainable-commute-and-routines')}
            className="hover:text-on-surface font-semibold transition-colors cursor-pointer"
          >
            Clean Routes
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('community-action')}
            className="hover:text-on-surface font-semibold transition-colors cursor-pointer"
          >
            Community Action
          </button>
        </div>
        <div className="text-outline text-[10px] font-semibold">
          © 2026 AeroGuide Environmental Dynamics. Micro-mesh data authenticated.
        </div>
        </div>
      </footer>
    </>
  );
}
