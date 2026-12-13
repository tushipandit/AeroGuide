import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api, PRESET_LOCATIONS } from './api';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { CommuteRoutinesPage } from './pages/CommuteRoutinesPage';
import { CommunityActionPage } from './pages/CommunityActionPage';
import { HealthRecommendationsPage } from './pages/HealthRecommendationsPage';
import { IndoorIaqPage } from './pages/IndoorIaqPage';
import { LiveAqiPage } from './pages/LiveAqiPage';
import type {
  CityDirectoryItem,
  CommuteOverviewResponse,
  CommunityOverviewResponse,
  HealthProfileOption,
  HealthRecommendationsResponse,
  IaqOverviewResponse,
  NavTab,
  StationTelemetry,
} from './types';

type ThemeMode = 'light' | 'dark' | 'system';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('live-aqi-and-diagnostics');
  const [directory, setDirectory] = useState<CityDirectoryItem[]>([]);
  const [profiles, setProfiles] = useState<HealthProfileOption[]>([]);
  const [stationId, setStationId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('aeroguide-selected-location');
      return saved ? (JSON.parse(saved) as { id?: string }).id ?? PRESET_LOCATIONS[0].id : PRESET_LOCATIONS[0].id;
    } catch {
      return PRESET_LOCATIONS[0].id;
    }
  });
  const [locationReady, setLocationReady] = useState(false);
  const [profileId, setProfileId] = useState<string>('family-sensitive');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const storedTheme = localStorage.getItem('aeroguide-theme');
    return storedTheme === 'dark' || storedTheme === 'system' ? storedTheme : 'light';
  });

  const [station, setStation] = useState<StationTelemetry | null>(null);
  const [iaq, setIaq] = useState<IaqOverviewResponse | null>(null);
  const [recommendations, setRecommendations] = useState<HealthRecommendationsResponse | null>(null);
  const [commute, setCommute] = useState<CommuteOverviewResponse | null>(null);
  const [community, setCommunity] = useState<CommunityOverviewResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationMatches, setLocationMatches] = useState<Array<{
    id: string; name: string; latitude: number; longitude: number; admin1?: string; country?: string;
  }>>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    localStorage.setItem('aeroguide-theme', theme);
    const applyTheme = () => {
      const resolvedTheme = theme === 'system'
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
        : theme;
      document.documentElement.dataset.theme = resolvedTheme;
    };
    applyTheme();
    if (theme !== 'system') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', applyTheme);
    return () => mediaQuery.removeEventListener('change', applyTheme);
  }, [theme]);

  useEffect(() => {
    Promise.all([api.getLocations(), api.getProfiles()])
      .then(([locs, profs]) => {
        setDirectory(locs);
        setProfiles(profs);
        const saved = localStorage.getItem('aeroguide-selected-location');
        const selected = saved ? JSON.parse(saved) as { id?: string } : PRESET_LOCATIONS[0];
        const selectedId = selected.id ?? PRESET_LOCATIONS[0].id;
        if (!saved) void api.selectLocation(PRESET_LOCATIONS[0]);
        setStationId(selectedId);
        setLocationReady(true);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load directory'));
  }, []);

  const selectLocation = async (location: (typeof locationMatches)[number]) => {
    await api.selectLocation(location);
    setStationId(location.id);
    setLocationMatches([]);
  };

  const selectPresetStation = async (stationIdToSelect: string) => {
    const preset = PRESET_LOCATIONS.find((location) => location.id === stationIdToSelect);
    if (preset) await api.selectLocation(preset);
    setStationId(stationIdToSelect);
  };

  const searchLocations = async (event: FormEvent) => {
    event.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      setLocationMatches(await api.searchLocations(searchQuery));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Location search failed');
    } finally {
      setSearching(false);
    }
  };

  const loadStationData = useCallback(async (stId: string, profId: string) => {
    try {
      setError(null);
      const [st, iaqRes, recRes, comRes, commRes] = await Promise.all([
        api.getStation(stId),
        api.getIaq(stId),
        api.getRecommendations(stId, profId),
        api.getCommute(stId),
        api.getCommunity(stId),
      ]);
      setStation(st);
      setIaq(iaqRes);
      setRecommendations(recRes);
      setCommute(comRes);
      setCommunity(commRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch atmospheric telemetry');
    }
  }, []);

  useEffect(() => {
    if (!locationReady) return;
    void loadStationData(stationId, profileId);
  }, [stationId, profileId, loadStationData, locationReady]);

  const refreshIaq = useCallback(async () => {
    const res = await api.getIaq(stationId);
    setIaq(res);
  }, [stationId]);

  const activeProfileName =
    profiles.find((p) => p.id === profileId)?.name ?? 'Sensitive / Family Profile';

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        station={station}
        directory={directory}
        onSelectStation={(selectedId) => void selectPresetStation(selectedId)}
        onSelectLocation={(location) => void selectLocation(location)}
        activeProfileName={activeProfileName}
        theme={theme}
        onThemeChange={setTheme}
      />

      <main className="w-full pt-14 md:pt-28 flex-1">
        {error && (
          <div className="mx-4 lg:mx-8 mt-4 p-4 rounded-xl bg-error-container text-on-error-container text-sm font-medium flex items-center justify-between">
            <span>Telemetry connection notice: {error}</span>
            <button
              type="button"
              onClick={() => loadStationData(stationId, profileId)}
              className="px-3 py-1 rounded-lg bg-error text-on-error text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {!station ? (
          <section className="max-w-3xl mx-auto px-3 sm:px-4 py-8 sm:py-16">
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-4 sm:p-6 lg:p-10 shadow-sm">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary mb-3">
                <span className="material-symbols-outlined text-[18px]">my_location</span>
                Location required
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">Choose a location to begin</h1>
              <p className="mt-3 text-sm text-on-surface-variant max-w-xl">
                AeroGuide uses browser-accessible atmospheric model data. Select a place or allow geolocation explicitly; no location is assumed.
              </p>
              <form onSubmit={searchLocations} className="mt-5 sm:mt-6 flex flex-col sm:flex-row gap-2">
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search city or postal area"
                  className="flex-1 min-w-0 rounded-xl border border-outline-variant bg-surface px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
                <button type="submit" disabled={searching} className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-on-primary disabled:opacity-60">
                  {searching ? 'Searching...' : 'Search'}
                </button>
              </form>
              {locationMatches.length > 0 && (
                <div className="mt-3 grid gap-2">
                  {locationMatches.map((location) => (
                    <button
                      key={location.id}
                      type="button"
                      onClick={() => void selectLocation(location)}
                      className="flex items-center justify-between rounded-xl bg-surface-container-low px-4 py-3 text-left text-sm hover:bg-surface-container"
                    >
                      <span>
                        <strong>{location.name}</strong>
                        {location.admin1 || location.country ? `, ${[location.admin1, location.country].filter(Boolean).join(', ')}` : ''}
                      </span>
                      <span className="material-symbols-outlined text-primary">chevron_right</span>
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  if (!navigator.geolocation) {
                    setError('Geolocation is not supported by this browser.');
                    return;
                  }
                  navigator.geolocation.getCurrentPosition(
                    (position) => void selectLocation({
                      id: `${position.coords.latitude.toFixed(4)},${position.coords.longitude.toFixed(4)}`,
                      name: 'Current location',
                      latitude: position.coords.latitude,
                      longitude: position.coords.longitude,
                      country: 'Browser geolocation',
                    }),
                    () => setError('Location permission was not granted.')
                  );
                }}
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary"
              >
                <span className="material-symbols-outlined text-[18px]">my_location</span>
                Use my current location
              </button>
            </div>
          </section>
        ) : (
          <>
            {activeTab === 'live-aqi-and-diagnostics' && (
              <LiveAqiPage
                directory={directory}
                station={station}
                iaq={iaq}
                recommendations={recommendations}
                onSelectStation={setStationId}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'indoor-air-and-iaq-index' && iaq && (
              <IndoorIaqPage stationId={station.id} iaq={iaq} onRefreshIaq={refreshIaq} />
            )}

            {activeTab === 'ai-health-recommendations' && recommendations && (
              <HealthRecommendationsPage
                stationId={station.id}
                profiles={profiles}
                selectedProfileId={profileId}
                onSelectProfile={setProfileId}
                recommendations={recommendations}
              />
            )}

            {activeTab === 'sustainable-commute-and-routines' && commute && (
              <CommuteRoutinesPage
                station={station}
                commute={commute}
                onUpdateCommute={setCommute}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'community-action' && community && (
              <CommunityActionPage
                stationId={station.id}
                community={community}
                onUpdateCommunity={setCommunity}
              />
            )}
          </>
        )}
      </main>

      <Footer activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  );
}
export default App;
