import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import type {
  CityDirectoryItem,
  NavTab,
  StationSummary,
  StationTelemetry,
} from '../types';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  station: StationTelemetry | null;
  directory: CityDirectoryItem[];
  onSelectStation: (stationId: string) => void;
  activeProfileName: string;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'live-aqi-and-diagnostics', label: 'Live AQI & Diagnostics' },
  { id: 'indoor-air-and-iaq-index', label: 'Indoor Air & IAQ Index' },
  { id: 'ai-health-recommendations', label: 'AI Health Recommendations' },
  { id: 'sustainable-commute-and-routines', label: 'Sustainable Commute & Routines' },
  { id: 'community-action', label: 'Community Action' },
];

export function Header({
  activeTab,
  onSelectTab,
  station,
  directory,
  onSelectStation,
  activeProfileName,
}: HeaderProps) {
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<StationSummary[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (!showSearch) return;
    let cancelled = false;
    api.searchStations(searchText).then((res) => {
      if (!cancelled) setSearchResults(res);
    }).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [searchText, showSearch]);

  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(8,47,73,0.06)]">
      <div className="h-20 w-full px-4 lg:px-8 flex items-center justify-between gap-3">
        {/* Left: Brand + Live Sync + Location Pill */}
        <div className="flex items-center gap-3 lg:gap-4 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab('live-aqi-and-diagnostics')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-sm">
              <svg viewBox="0 0 32 32" className="w-5 h-5 text-white" fill="none">
                <path
                  d="M6 19C6 13.477 10.477 9 16 9C21.523 9 26 13.477 26 19"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M9.5 22.5H22.5M12 26H20"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle cx="16" cy="17" r="2.5" fill="currentColor" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-display text-lg lg:text-xl font-bold tracking-tight text-primary leading-none">
                AeroGuide
              </span>
              <span className="text-[11px] font-semibold text-outline mt-0.5">
                Atmospheric Intelligence
              </span>
            </div>
          </button>

          {station && (
            <div className="hidden 2xl:flex items-center gap-1.5 bg-surface-container-low px-3 py-1 rounded-full text-on-surface-variant">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              <span className="text-[11px] font-semibold">
                {station.provenance.dataSource} live sync
              </span>
            </div>
          )}

          {/* Location Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowLocationMenu((v) => !v);
                setShowAlerts(false);
              }}
              className="hidden sm:flex items-center gap-1.5 bg-surface-container-lowest px-3 py-1.5 rounded-full text-on-surface shadow-[0_1px_4px_rgba(8,47,73,0.06)] hover:bg-surface-container-low transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-primary text-[18px]">
                location_on
              </span>
              <span className="text-xs font-semibold truncate max-w-[180px]">
                {station ? `${station.cityName} — ${station.name}` : 'Loading station...'}
              </span>
              {station && (
                <span className="text-[11px] text-outline hidden md:inline">
                  ({station.distanceKm} km)
                </span>
              )}
              <span className="material-symbols-outlined text-outline text-[16px]">
                expand_more
              </span>
            </button>

            {showLocationMenu && (
              <div className="absolute left-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-xl bg-surface-container-lowest shadow-xl border border-outline-variant/30 p-3 z-50">
                <div className="text-[11px] font-bold uppercase tracking-wider text-outline mb-2 px-1">
                  Hyper-Local Station Directory
                </div>
                {directory.map((city) => (
                  <div key={city.id} className="mb-3 last:mb-0">
                    <div className="text-xs font-bold text-primary px-1 mb-1">
                      {city.name} <span className="text-outline font-normal">({city.region})</span>
                    </div>
                    {city.zones.map((zone) => (
                      <div key={zone.id} className="ml-1 mb-1.5">
                        <div className="text-[11px] text-on-surface-variant font-medium px-1">
                          {zone.name}
                        </div>
                        <div className="space-y-1 mt-1">
                          {zone.stations.map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => {
                                onSelectStation(st.id);
                                setShowLocationMenu(false);
                              }}
                              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                                station?.id === st.id
                                  ? 'bg-primary-container text-on-primary font-semibold'
                                  : 'hover:bg-surface-container-low text-on-surface'
                              }`}
                            >
                              <span className="truncate pr-2">{st.name}</span>
                              <span className="tnum font-bold shrink-0">AQI {st.aqi}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center: Desktop Nav Pills */}
        <nav className="hidden xl:flex items-center gap-1 bg-surface-container-low/80 p-1.5 rounded-full">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`text-xs px-3.5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-primary-container text-on-primary font-semibold shadow-[0_2px_6px_rgba(14,116,144,0.25)]'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-medium'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Search + Notifications + Profile */}
        <div className="flex items-center gap-2 shrink-0">
          <div ref={searchRef} className="relative hidden md:block">
            <div className="flex items-center bg-surface-container-lowest px-3 py-1.5 rounded-full shadow-[0_1px_4px_rgba(8,47,73,0.05)] focus-within:ring-2 focus-within:ring-primary-container">
              <span className="material-symbols-outlined text-outline text-[19px] mr-1.5">
                search
              </span>
              <input
                value={searchText}
                onFocus={() => setShowSearch(true)}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setShowSearch(true);
                }}
                placeholder="Search sensor, city, PM2.5..."
                className="bg-transparent text-xs text-on-surface placeholder:text-outline focus:outline-none w-36 lg:w-44"
              />
            </div>

            {showSearch && searchResults.length > 0 && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl bg-surface-container-lowest shadow-xl border border-outline-variant/30 p-2 z-50">
                <div className="text-[11px] font-bold uppercase text-outline px-2 py-1">
                  Matching Telemetry Nodes
                </div>
                {searchResults.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onSelectStation(s.id);
                      setShowSearch(false);
                      setSearchText('');
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-surface-container-low text-left text-xs cursor-pointer"
                  >
                    <span className="truncate font-medium text-on-surface pr-2">{s.name}</span>
                    <span
                      className={`tnum px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        s.aqi > 150
                          ? 'bg-error-container text-on-error-container'
                          : s.aqi > 80
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-primary/10 text-primary'
                      }`}
                    >
                      AQI {s.aqi}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-label="AQI alerts"
              onClick={() => {
                setShowAlerts((v) => !v);
                setShowLocationMenu(false);
              }}
              className="relative p-2 rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">notifications</span>
              <span
                className={`absolute top-1.5 right-1.5 h-2 w-2 rounded-full ${
                  (station?.aqi ?? 0) > 150 ? 'bg-error' : 'bg-primary'
                }`}
              />
            </button>

            {showAlerts && station && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl bg-surface-container-lowest shadow-xl border border-outline-variant/30 p-3.5 z-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-on-surface">Live Exposure Alerts</span>
                  <span className="text-[11px] text-primary font-semibold">
                    {station.provenance.stationCode}
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-surface-container-low">
                    <div className="font-semibold text-on-surface">
                      {station.name}: AQI {station.aqi} ({station.aqiCategory})
                    </div>
                    <p className="text-on-surface-variant mt-0.5">
                      Optimal outdoor/ventilation window: <strong>{station.optimalWindowLabel}</strong>.
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-surface-container-low">
                    <div className="font-semibold text-primary">Active Health Profile</div>
                    <p className="text-on-surface-variant mt-0.5">{activeProfileName}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectTab('ai-health-recommendations')}
            title={`Active Profile: ${activeProfileName}`}
            className="w-8 h-8 rounded-full bg-primary-container text-on-primary text-xs font-bold flex items-center justify-center shadow-sm cursor-pointer"
          >
            MK
          </button>

          <button
            type="button"
            aria-label="Toggle navigation"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="xl:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Navigation Bar */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-outline-variant/25 bg-surface-container-lowest px-4 py-3 flex flex-wrap gap-2">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`text-xs px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                  active
                    ? 'bg-primary-container text-on-primary font-semibold'
                    : 'bg-surface-container-low text-on-surface-variant'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
