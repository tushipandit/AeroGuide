import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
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

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('live-aqi-and-diagnostics');
  const [directory, setDirectory] = useState<CityDirectoryItem[]>([]);
  const [profiles, setProfiles] = useState<HealthProfileOption[]>([]);
  const [stationId, setStationId] = useState<string>('dl-sector12');
  const [profileId, setProfileId] = useState<string>('family-sensitive');

  const [station, setStation] = useState<StationTelemetry | null>(null);
  const [iaq, setIaq] = useState<IaqOverviewResponse | null>(null);
  const [recommendations, setRecommendations] = useState<HealthRecommendationsResponse | null>(null);
  const [commute, setCommute] = useState<CommuteOverviewResponse | null>(null);
  const [community, setCommunity] = useState<CommunityOverviewResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.getLocations(), api.getProfiles()])
      .then(([locs, profs]) => {
        setDirectory(locs);
        setProfiles(profs);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load directory'));
  }, []);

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
    void loadStationData(stationId, profileId);
  }, [stationId, profileId, loadStationData]);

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
        onSelectStation={setStationId}
        activeProfileName={activeProfileName}
      />

      <main className="w-full pt-20 flex-1">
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
          <div className="p-10 flex items-center justify-center text-sm text-outline gap-2">
            <span className="material-symbols-outlined animate-spin text-primary">sync</span>
            Syncing AeroGuide atmospheric telemetry...
          </div>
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

      <Footer onSelectTab={setActiveTab} />
    </div>
  );
}
export default App;
