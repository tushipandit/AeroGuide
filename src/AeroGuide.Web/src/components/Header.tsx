import { useEffect, useRef, useState } from 'react';
import { api, PRESET_LOCATIONS } from '../api';
import type { BrowserLocation } from '../api';
import type {
  CityDirectoryItem,
  NavTab,
  StationTelemetry,
} from '../types';

type ThemeMode = 'light' | 'dark' | 'system';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  station: StationTelemetry | null;
  directory: CityDirectoryItem[];
  onSelectStation: (stationId: string) => void;
  onSelectLocation: (location: BrowserLocation) => void;
  activeProfileName: string;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'live-aqi-and-diagnostics', label: 'Overview' },
  { id: 'indoor-air-and-iaq-index', label: 'Indoor air' },
  { id: 'ai-health-recommendations', label: 'Health' },
  { id: 'sustainable-commute-and-routines', label: 'Commute' },
  { id: 'community-action', label: 'Community' },
];

export function Header({
  activeTab,
  onSelectTab,
  station,
  directory,
  onSelectStation,
  onSelectLocation,
  activeProfileName,
  theme,
  onThemeChange,
}: HeaderProps) {
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<BrowserLocation[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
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
    api.searchLocations(searchText).then((res) => {
      if (!cancelled) setSearchResults(res);
    }).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [searchText, showSearch]);

  const requestCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Location access is not supported by this browser. Choose a city below.');
      return;
    }
    setLocationError(null);
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = Number(position.coords.latitude.toFixed(4));
        const longitude = Number(position.coords.longitude.toFixed(4));
        onSelectLocation({
          id: `${latitude},${longitude}`,
          name: 'Current location',
          latitude,
          longitude,
          country: 'GPS location',
        });
        setLocating(false);
        setShowLocationMenu(false);
      },
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? 'Location permission is off. Allow it in browser settings or choose a city below.'
          : error.code === error.TIMEOUT
            ? 'Could not get a location fix in time. Choose a city below.'
            : 'Current location is unavailable. Choose a city below.';
        setLocationError(message);
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 12_000, maximumAge: 60_000 }
    );
  };

  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(8,47,73,0.06)]">
      <div className="h-14 sm:h-16 w-full px-3 sm:px-4 lg:px-8 flex items-center justify-between gap-2">
        {/* Left: Brand + Live Sync + Location Pill */}
        <div className="flex items-center gap-3 lg:gap-4 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab('live-aqi-and-diagnostics')}
            className="flex items-center gap-2 text-left cursor-pointer"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-sm">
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
              <span className="font-display text-base sm:text-lg lg:text-xl font-bold tracking-tight text-primary leading-none">
                AeroGuide
              </span>
              <span className="hidden sm:block text-[11px] font-semibold text-outline mt-0.5">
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
              className="flex items-center gap-1 bg-surface-container-lowest px-2 sm:px-3 py-1.5 rounded-full text-on-surface shadow-[0_1px_4px_rgba(8,47,73,0.06)] hover:bg-surface-container-low transition-colors cursor-pointer"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0 text-primary" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <span className="text-xs font-semibold truncate max-w-[82px] sm:max-w-[180px]">
                {station ? `${station.cityName} — ${station.name}` : 'Location'}
              </span>
              {station && (
                <span className="text-[11px] text-outline hidden md:inline">
                  ({station.distanceKm} km)
                </span>
              )}
              <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-outline" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="m5 7.5 5 5 5-5" />
              </svg>
            </button>

            {showLocationMenu && (
              <div className="fixed top-14 left-3 right-3 max-h-[70vh] overflow-y-auto rounded-xl bg-surface-container-lowest shadow-xl border border-outline-variant/30 p-3 z-50 sm:absolute sm:top-auto sm:left-0 sm:right-auto sm:mt-2 sm:w-80">
                <div className="text-[11px] font-bold uppercase tracking-wider text-outline mb-2 px-1">
                  Choose your location
                </div>
                <button
                  type="button"
                  onClick={requestCurrentLocation}
                  disabled={locating}
                  className="w-full flex items-center gap-3 rounded-xl bg-primary/10 px-3 py-2.5 text-left text-sm font-bold text-primary disabled:opacity-60"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="12" r="7" />
                    <circle cx="12" cy="12" r="2" />
                    <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                  </svg>
                  {locating ? 'Finding your location…' : 'Use current location'}
                </button>
                {locationError && (
                  <p role="status" className="mt-2 rounded-lg bg-warning-container px-3 py-2 text-xs leading-relaxed text-on-warning-container">
                    {locationError}
                  </p>
                )}
                <div className="mt-3 mb-2 px-1 text-[10px] font-bold uppercase tracking-wider text-outline">
                  Major cities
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
                              onClick={async () => {
                                const preset = PRESET_LOCATIONS.find((location) => location.id === st.id);
                                if (preset) await api.selectLocation(preset);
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
                              <span className="tnum font-bold shrink-0 text-[10px]">Select</span>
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
        {/* Right: Search + Notifications + Profile */}
        <div className="flex items-center gap-2 shrink-0">
          <div ref={searchRef} className="relative hidden lg:block">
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
                    onClick={async () => {
                      await api.selectLocation(s);
                      onSelectStation(s.id);
                      setShowSearch(false);
                      setSearchText('');
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-surface-container-low text-left text-xs cursor-pointer"
                  >
                    <span className="truncate font-medium text-on-surface pr-2">{s.name}</span>
                    <span className="tnum px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary">
                      Model
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <label className="sr-only" htmlFor="theme-mode">Color theme</label>
          <select
            id="theme-mode"
            aria-label="Color theme"
            value={theme}
            onChange={(event) => onThemeChange(event.target.value as ThemeMode)}
            className="h-9 min-h-9 w-[76px] sm:w-[94px] shrink-0 rounded-lg border border-outline-variant/70 bg-surface-container-lowest px-2 text-[11px] sm:text-xs font-semibold text-on-surface outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </select>

          <div className="relative hidden sm:block">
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
            className="hidden md:flex w-8 h-8 rounded-full bg-primary-container text-on-primary text-xs font-bold items-center justify-center shadow-sm cursor-pointer"
          >
            MK
          </button>

        </div>
      </div>

      <nav aria-label="Main navigation" className="hidden md:flex h-12 items-center gap-1 overflow-x-auto border-t border-outline-variant/30 bg-surface-container-lowest px-3 sm:px-5 lg:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`min-h-8 min-w-0 flex-1 text-center text-[11px] lg:text-xs px-2 py-1.5 rounded-full transition-all cursor-pointer ${
                  active
                    ? 'bg-primary-container text-on-primary font-semibold'
                    : 'bg-surface-container-low text-on-surface-variant'
                }`}
              >
                {item.label}
              </button>
            );
          })}
      </nav>
    </header>
  );
}
