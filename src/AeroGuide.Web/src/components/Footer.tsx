import type { NavTab } from '../types';

interface FooterProps {
  onSelectTab: (tab: NavTab) => void;
}

export function Footer({ onSelectTab }: FooterProps) {
  return (
    <footer className="w-full bg-surface-container-low mt-10 py-6 border-t border-outline-variant/20">
      <div className="w-full px-4 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-on-surface-variant">
        <div className="flex items-center gap-2">
          <span className="font-display text-lg font-bold text-primary">AeroGuide</span>
          <span className="text-outline">|</span>
          <span>Real-Time Atmospheric Physics &amp; Health Telemetry</span>
        </div>
        <div className="flex flex-wrap items-center gap-5">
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
        <div className="text-outline text-[11px] font-semibold">
          © 2026 AeroGuide Environmental Dynamics. Micro-mesh data authenticated.
        </div>
      </div>
    </footer>
  );
}
