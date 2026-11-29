import type {
  CityDirectoryItem,
  CommuteOverviewResponse,
  CommunityOverviewResponse,
  CopilotQueryResponse,
  HealthProfileOption,
  HealthRecommendationsResponse,
  IaqChecklistItem,
  IaqEstimateResponse,
  IaqOverviewResponse,
  RoomNode,
  StationSummary,
  StationTelemetry,
} from './types';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getLocations: () => request<CityDirectoryItem[]>('/api/locations'),
  searchStations: (q: string) =>
    request<StationSummary[]>(`/api/telemetry/search?q=${encodeURIComponent(q)}`),
  getStation: (stationId: string) =>
    request<StationTelemetry>(`/api/telemetry/station/${encodeURIComponent(stationId)}`),

  getProfiles: () => request<HealthProfileOption[]>('/api/profiles'),
  getRecommendations: (stationId: string, profileId: string) =>
    request<HealthRecommendationsResponse>(
      `/api/recommendations?stationId=${encodeURIComponent(stationId)}&profileId=${encodeURIComponent(profileId)}`
    ),
  askCopilot: (stationId: string, profileId: string, question: string) =>
    request<CopilotQueryResponse>('/api/copilot/ask', {
      method: 'POST',
      body: JSON.stringify({ stationId, profileId, question }),
    }),

  getIaq: (stationId: string) =>
    request<IaqOverviewResponse>(`/api/iaq?stationId=${encodeURIComponent(stationId)}`),
  estimateIaq: (payload: {
    stationId: string;
    roomAreaSqFt: number;
    windowStatus: string;
    ventilationType: string;
    purifierSpeed: string;
    cookingActive: boolean;
    incenseOrCandle: boolean;
  }) =>
    request<IaqEstimateResponse>('/api/iaq/estimate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  toggleRoomDevice: (roomId: string) =>
    request<RoomNode>(`/api/iaq/rooms/${encodeURIComponent(roomId)}/toggle`, { method: 'POST' }),
  addRoom: (payload: { name: string; icon: string; pm25: number; co2Ppm: number }) =>
    request<RoomNode>('/api/iaq/rooms', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  toggleIaqChecklist: (itemId: string) =>
    request<IaqChecklistItem>(`/api/iaq/checklist/${encodeURIComponent(itemId)}/toggle`, {
      method: 'POST',
    }),

  getCommute: (stationId: string, departureWindow?: string) => {
    const params = new URLSearchParams({ stationId });
    if (departureWindow) params.set('departureWindow', departureWindow);
    return request<CommuteOverviewResponse>(`/api/commute?${params.toString()}`);
  },
  toggleHabit: (habitId: string, stationId: string) =>
    request<CommuteOverviewResponse>(
      `/api/commute/habits/${encodeURIComponent(habitId)}/toggle?stationId=${encodeURIComponent(stationId)}`,
      { method: 'POST' }
    ),
  lockRoute: (routeId: string, stationId: string) =>
    request<CommuteOverviewResponse>(
      `/api/commute/routes/${encodeURIComponent(routeId)}/lock?stationId=${encodeURIComponent(stationId)}`,
      { method: 'POST' }
    ),
  toggleErrandBundle: (stationId: string) =>
    request<CommuteOverviewResponse>(
      `/api/commute/bundle/toggle?stationId=${encodeURIComponent(stationId)}`,
      { method: 'POST' }
    ),
  swapCommuteEndpoints: (stationId: string) =>
    request<CommuteOverviewResponse>(
      `/api/commute/swap?stationId=${encodeURIComponent(stationId)}`,
      { method: 'POST' }
    ),

  getCommunity: (stationId: string) =>
    request<CommunityOverviewResponse>(`/api/community?stationId=${encodeURIComponent(stationId)}`),
  toggleChallengeJoin: (stationId: string) =>
    request<CommunityOverviewResponse>(
      `/api/community/challenge/toggle?stationId=${encodeURIComponent(stationId)}`,
      { method: 'POST' }
    ),
  submitIncident: (
    stationId: string,
    payload: { category: string; wardName: string; description: string }
  ) =>
    request<CommunityOverviewResponse>(
      `/api/community/incidents?stationId=${encodeURIComponent(stationId)}`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
};
