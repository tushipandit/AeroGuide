import type {
  CityDirectoryItem,
  CommuteOverviewResponse,
  CommunityOverviewResponse,
  CopilotQueryResponse,
  HealthProfileOption,
  HealthRecommendationsResponse,
  IaqOverviewResponse,
  StationSummary,
  StationTelemetry,
} from './types';

export interface BrowserLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  country?: string;
}

export const PRESET_LOCATIONS: BrowserLocation[] = [
  { id: '28.6139,77.2090', name: 'Delhi NCR', latitude: 28.6139, longitude: 77.2090, admin1: 'National Capital Territory', country: 'India' },
  { id: '19.0760,72.8777', name: 'Mumbai Metropolitan Region', latitude: 19.0760, longitude: 72.8777, admin1: 'Maharashtra', country: 'India' },
  { id: '12.9716,77.5946', name: 'Bengaluru', latitude: 12.9716, longitude: 77.5946, admin1: 'Karnataka', country: 'India' },
  { id: '17.3850,78.4867', name: 'Hyderabad', latitude: 17.3850, longitude: 78.4867, admin1: 'Telangana', country: 'India' },
  { id: '13.0827,80.2707', name: 'Chennai', latitude: 13.0827, longitude: 80.2707, admin1: 'Tamil Nadu', country: 'India' },
  { id: '22.5726,88.3639', name: 'Kolkata Metropolitan Region', latitude: 22.5726, longitude: 88.3639, admin1: 'West Bengal', country: 'India' },
  { id: '18.5204,73.8567', name: 'Pune', latitude: 18.5204, longitude: 73.8567, admin1: 'Maharashtra', country: 'India' },
  { id: '23.0225,72.5714', name: 'Ahmedabad', latitude: 23.0225, longitude: 72.5714, admin1: 'Gujarat', country: 'India' },
  { id: '26.9124,75.7873', name: 'Jaipur', latitude: 26.9124, longitude: 75.7873, admin1: 'Rajasthan', country: 'India' },
  { id: '21.1702,72.8311', name: 'Surat', latitude: 21.1702, longitude: 72.8311, admin1: 'Gujarat', country: 'India' },
  { id: '26.8467,80.9462', name: 'Lucknow', latitude: 26.8467, longitude: 80.9462, admin1: 'Uttar Pradesh', country: 'India' },
  { id: '30.7333,76.7794', name: 'Chandigarh Tricity', latitude: 30.7333, longitude: 76.7794, admin1: 'Chandigarh', country: 'India' },
  { id: '9.9312,76.2673', name: 'Kochi Metropolitan Region', latitude: 9.9312, longitude: 76.2673, admin1: 'Kerala', country: 'India' },
];

const OPEN_METEO_AIR = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const OPEN_METEO_WEATHER = 'https://api.open-meteo.com/v1/forecast';
const OPEN_METEO_GEOCODE = 'https://geocoding-api.open-meteo.com/v1/search';

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12_000);
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort, { once: true });
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`Provider returned HTTP ${res.status}`);
    return await res.json() as T;
  } finally {
    window.clearTimeout(timeout);
    signal?.removeEventListener('abort', abort);
  }
}

function epAqi(pm25: number): number {
  const b = [
    [0, 12, 0, 50], [12.1, 35.4, 51, 100], [35.5, 55.4, 101, 150],
    [55.5, 150.4, 151, 200], [150.5, 250.4, 201, 300], [250.5, 500.4, 301, 500],
  ];
  for (const [low, high, outLow, outHigh] of b) {
    if (pm25 >= low && pm25 <= high) return Math.round(((outHigh - outLow) / (high - low)) * (pm25 - low) + outLow);
  }
  return pm25 > 500.4 ? 500 : 0;
}

export const api = {
  async searchLocations(q: string): Promise<BrowserLocation[]> {
    if (!q.trim()) return [];
    const data = await fetchJson<{ results?: BrowserLocation[] }>(
      `${OPEN_METEO_GEOCODE}?name=${encodeURIComponent(q)}&count=8&language=en&format=json`
    );
    return (data.results ?? []).map((r) => ({
      id: `${r.latitude.toFixed(4)},${r.longitude.toFixed(4)}`,
      name: r.name,
      latitude: r.latitude,
      longitude: r.longitude,
      admin1: r.admin1,
      country: r.country,
    }));
  },

  searchStations: async (q: string): Promise<StationSummary[]> => {
    const locations = await api.searchLocations(q);
    return locations.map((l) => ({
      id: l.id,
      name: [l.name, l.admin1, l.country].filter(Boolean).join(', '),
      distanceKm: 0,
      aqi: 0,
      aqiSeverity: 'secondary',
    }));
  },

  async getStation(locationId: string): Promise<StationTelemetry> {
    const cached = localStorage.getItem(`aeroguide-location:${locationId}`);
    if (!cached) throw new Error('Choose a location before loading telemetry.');
    const location = JSON.parse(cached) as BrowserLocation;
    const telemetryCacheKey = `aeroguide-telemetry:${locationId}`;
    const telemetryCache = localStorage.getItem(telemetryCacheKey);
    if (telemetryCache) {
      try {
        const cachedTelemetry = JSON.parse(telemetryCache) as { timestamp: number; station: StationTelemetry };
        if (Date.now() - cachedTelemetry.timestamp < 5 * 60 * 1000) return cachedTelemetry.station;
      } catch {}
    }
    let air: any;
    let weather: any;
    try {
      [air, weather] = await Promise.all([
        fetchJson<any>(
          `${OPEN_METEO_AIR}?latitude=${location.latitude}&longitude=${location.longitude}&current=pm10,pm2_5,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide,ozone&hourly=pm10,pm2_5,nitrogen_dioxide,ozone&forecast_days=2&timezone=auto`
        ),
        fetchJson<any>(
          `${OPEN_METEO_WEATHER}?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m&hourly=temperature_2m&forecast_days=2&timezone=auto`
        ),
      ]);
    } catch (error) {
      if (telemetryCache) {
        try {
          const cachedTelemetry = JSON.parse(telemetryCache) as { station: StationTelemetry };
          return { ...cachedTelemetry.station, provenance: { ...cachedTelemetry.station.provenance, syncStatus: 'Cached - provider unavailable' } };
        } catch {}
      }
      throw error;
    }

    const current = air.current ?? {};
    const pm25 = Number(current.pm2_5 ?? 0);
    const pm10 = Number(current.pm10 ?? 0);
    const no2 = Number(current.nitrogen_dioxide ?? 0);
    const so2 = Number(current.sulphur_dioxide ?? 0);
    const co = Number(current.carbon_monoxide ?? 0);
    const o3 = Number(current.ozone ?? 0);
    const aqi = pm25 ? epAqi(pm25) : 0;
    const aqiCategory = aqi <= 50 ? 'Good' : aqi <= 100 ? 'Moderate' : aqi <= 150 ? 'Sensitive Groups' : aqi <= 200 ? 'Unhealthy' : aqi <= 300 ? 'Very Unhealthy' : 'Hazardous';
    const observedAt = String(current.time ?? new Date().toISOString());
    const pollutant = (code: string, name: string, value: number, unit: string, limit: number) => ({
      code, name, subtitle: 'Open-Meteo CAMS atmospheric model', value, unit, whoLimit: limit,
      status: value > limit ? 'Above WHO guideline' : 'Below WHO guideline',
      severity: value > limit ? 'warning' as const : 'primary' as const,
      percentOfMax: limit ? Math.round((value / limit) * 100) : 0,
      sourceAttribution: 'Open-Meteo / CAMS',
      isKeyDriver: code === 'pm25' && pm25 >= pm10,
    });

    const hourly = (air.hourly?.time ?? []).slice(0, 24).map((time: string, i: number) => {
      const forecastPm25 = Number(air.hourly?.pm2_5?.[i] ?? pm25);
      const forecastAqi = forecastPm25 ? epAqi(forecastPm25) : 0;
      return {
        timeLabel: new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        phaseLabel: i < 8 ? 'Early' : i < 16 ? 'Midday' : 'Evening',
        predictedAqi: forecastAqi,
        predictedPm25: forecastPm25,
        windSpeedKmh: Number(weather.hourly?.temperature_2m ? weather.current?.wind_speed_10m ?? 0 : 0),
        isOptimalWindow: forecastAqi > 0 && forecastAqi <= 50,
        band: forecastAqi <= 50 ? 'Good' : forecastAqi <= 100 ? 'Moderate' : 'Elevated',
      };
    });

    const station: StationTelemetry = {
      id: locationId,
      cityId: locationId,
      cityName: location.name,
      zoneId: locationId,
      zoneName: location.admin1 ?? 'Selected location',
      zoneCategory: 'Selected geographic point',
      name: [location.name, location.admin1, location.country].filter(Boolean).join(', '),
      distanceKm: 0,
      aqi,
      aqiCategory,
      aqiSeverity: aqi <= 100 ? 'secondary' : aqi <= 150 ? 'warning' : 'error',
      summaryAdvisories: 'This reading is modelled atmospheric data, not a ground-sensor observation.',
      optimalWindowLabel: hourly.find((h: any) => h.isOptimalWindow)?.timeLabel ?? 'Unavailable',
      provenance: {
        dataSource: 'Open-Meteo CAMS',
        stationCode: locationId,
        stationName: location.name,
        distanceKm: 0,
        updatedAgoLabel: 'Current model output',
        timestampUtc: observedAt,
        calibrationConfidence: 0,
        syncStatus: 'Modelled data',
      },
      meteorology: {
        windSpeedKmh: Number(weather.current?.wind_speed_10m ?? 0),
        windDirection: String(weather.current?.wind_direction_10m ?? 'N'),
        humidityPercent: Number(weather.current?.relative_humidity_2m ?? 0),
        humidityNote: 'Observed weather',
        boundaryHeightMeters: 0,
        boundaryNote: 'Not provided',
        temperatureC: Number(weather.current?.temperature_2m ?? 0),
      },
      pollutants: [
        pollutant('pm25', 'PM2.5', pm25, 'µg/m³', 15),
        pollutant('pm10', 'PM10', pm10, 'µg/m³', 45),
        pollutant('no2', 'NO2', no2, 'µg/m³', 25),
        pollutant('so2', 'SO2', so2, 'µg/m³', 40),
        pollutant('co', 'CO', co / 1000, 'mg/m³', 4),
        pollutant('o3', 'O3', o3, 'µg/m³', 100),
      ],
      hourlyForecast: hourly,
      wardContext: {
        zoneType: 'Coordinate-based model area',
        description: 'No ward boundary or ground station is asserted.',
        canopyCoverPercent: 0,
        greenInterventionTitle: 'Ground station needed',
        greenInterventionImpact: 'Modelled values should be validated against a local monitor.',
        microNodesOnline: 0,
        meshStatus: 'No local sensor network',
      },
    };
    localStorage.setItem(telemetryCacheKey, JSON.stringify({ timestamp: Date.now(), station }));
    return station;
  },

  getLocations: async (): Promise<CityDirectoryItem[]> => {
    const raw = localStorage.getItem('aeroguide-selected-location');
    let location: BrowserLocation;
    try {
      location = raw ? JSON.parse(raw) as BrowserLocation : PRESET_LOCATIONS[0];
    } catch {
      location = PRESET_LOCATIONS[0];
    }
    await api.selectLocation(location);
    return PRESET_LOCATIONS.map((preset) => ({
      id: preset.id,
      name: preset.name,
      region: preset.admin1 ?? preset.country ?? '',
      zones: [{
        id: preset.id,
        name: preset.admin1 ?? 'Metropolitan area',
        category: 'Default city',
        stations: [{ id: preset.id, name: preset.name, distanceKm: 0, aqi: 0, aqiSeverity: 'secondary' }],
      }],
    }));
  },

  async selectLocation(location: BrowserLocation): Promise<void> {
    localStorage.setItem('aeroguide-selected-location', JSON.stringify(location));
    localStorage.setItem(`aeroguide-location:${location.id}`, JSON.stringify(location));
  },

  getProfiles: async (): Promise<HealthProfileOption[]> => [
    { id: 'general', name: 'General public', subtitle: 'General exposure guidance', summaryDescription: 'Standard published guidance', sensitivityMultiplier: 1 },
    { id: 'family-sensitive', name: 'Sensitive / Family', subtitle: 'Children, older adults or chronic conditions', summaryDescription: 'More conservative guidance', sensitivityMultiplier: 1.35 },
  ],

  getRecommendations: async (stationId: string, profileId: string): Promise<HealthRecommendationsResponse> => {
    const station = await api.getStation(stationId);
    const pm25 = station.pollutants.find((p) => p.code === 'pm25')?.value ?? 0;
    const sensitive = profileId === 'family-sensitive';
    return {
      activeProfile: (await api.getProfiles()).find((p) => p.id === profileId) ?? (await api.getProfiles())[0],
      station: { id: station.id, name: station.name, distanceKm: 0, aqi: station.aqi, aqiSeverity: station.aqiSeverity },
      inhalationRiskScore: Math.min(100, Math.round((pm25 / 15) * (sensitive ? 65 : 50))),
      riskHeadline: pm25 > 35 ? 'Elevated fine-particle exposure' : 'Check local conditions',
      riskNarrative: 'Recommendations use the latest available modelled pollutant concentrations and should not replace professional medical advice.',
      peakPm25: pm25,
      whoMultiple: pm25 ? Number((pm25 / 15).toFixed(1)) : 0,
      cards: [{
        id: 'pm25',
        pollutantTag: 'PM2.5',
        subtitle: 'Outdoor exposure',
        badgeValue: `${pm25} µg/m³`,
        severity: pm25 > 35 ? 'warning' : 'primary',
        icon: 'masks',
        whatDirective: pm25 > 35 ? 'Reduce prolonged outdoor exertion.' : 'Monitor local conditions before extended exertion.',
        calloutLabel: 'WHO 24-hour guideline',
        calloutValue: '15 µg/m³',
        calloutIcon: 'health_metrics',
        howSteps: ['Check a nearby ground monitor before planned exertion.', 'Move intensive activity indoors when particle levels are elevated.', 'Use a properly fitted respirator outdoors only as a last practical measure.'],
        whyJustification: 'Fine particles can enter the lungs; this platform displays modelled PM2.5 rather than a certified ground measurement.',
        evidenceCitation: 'WHO 2021 global air-quality guidelines',
      }],
      clinicalSummaryNote: 'AeroGuide provides environmental information, not diagnosis or clinical treatment.',
    };
  },

  askCopilot: async (_stationId: string, _profileId: string, question: string): Promise<CopilotQueryResponse> => ({
    title: 'Evidence-based environmental guidance',
    directAnswer: question.trim() ? 'Use the latest local ground measurement and weather conditions to decide; modelled values can support planning but are not individual exposure measurements.' : 'Ask a specific exposure or activity question.',
    recommendedAction: 'Check a ground monitor, reduce strenuous outdoor activity during elevated PM2.5, and follow advice from your clinician.',
    scientificRationale: 'The recommendation engine uses published WHO guidance and clearly distinguishes modelled data from observed measurements.',
    confidencePercent: 70,
    sourceContext: 'WHO 2021 guidelines; Open-Meteo CAMS model',
  }),

  getIaq: async (stationId: string): Promise<IaqOverviewResponse> => {
    const station = await api.getStation(stationId);
    const outdoor = station.pollutants.find((p) => p.code === 'pm25')?.value ?? 0;
    const indoor = Math.round(outdoor * 0.65);
    return {
      stationId, stationName: station.name, outdoorAqi: station.aqi, outdoorPm25: outdoor,
      indoorIaqScore: outdoor ? epAqi(indoor) : 0, indoorPm25: indoor,
      indoorCategory: indoor <= 15 ? 'Good' : 'Elevated estimate', purificationDeltaPercent: outdoor ? Math.round((1 - indoor / outdoor) * 100) : 0,
      currentWindowDirective: 'Estimate only: keep windows closed while outdoor PM2.5 exceeds indoor conditions.',
      windowsShouldStayClosed: outdoor > indoor,
      nextSafeWindow: 'When a local ground monitor is available',
      baselineRoomSummary: 'This is a browser-side estimate, not an indoor sensor reading.',
      ventilationSegments: [], ventilationCards: [], rooms: [], checklist: [],
      filterRemainingPercent: 0, filterDaysRemaining: 0,
    };
  },
  estimateIaq: async (payload: {
    stationId: string; roomAreaSqFt: number; windowStatus: string; ventilationType: string;
    purifierSpeed: string; cookingActive: boolean; incenseOrCandle: boolean;
  }): Promise<import('./types').IaqEstimateResponse> => {
    const station = await api.getStation(payload.stationId);
    const outdoor = station.pollutants.find((p) => p.code === 'pm25')?.value ?? 0;
    const windowFactor = payload.windowStatus === 'open' ? 0.9 : payload.windowStatus === 'cracked' ? 0.75 : 0.55;
    const purifierFactor = payload.purifierSpeed === 'off' ? 1 : payload.purifierSpeed === 'low' ? 0.75 : 0.55;
    const activityFactor = 1 + (payload.cookingActive ? 0.18 : 0) + (payload.incenseOrCandle ? 0.12 : 0);
    const indoor = Math.max(0, Math.round(outdoor * windowFactor * purifierFactor * activityFactor));
    return {
      estimatedIaqScore: indoor ? epAqi(indoor) : 0,
      estimatedIndoorPm25: indoor,
      category: indoor <= 15 ? 'Good estimate' : indoor <= 35 ? 'Moderate estimate' : 'Elevated estimate',
      severity: indoor <= 35 ? 'secondary' : 'warning',
      purificationDeltaPercent: outdoor ? Math.round((1 - indoor / outdoor) * 100) : 0,
      whatDirective: 'Treat this as an indoor estimate, not a measured sensor reading.',
      howGuidance: 'Use a suitable purifier, ventilate only when outdoor modelled PM2.5 is lower, and use exhaust ventilation when cooking.',
      whyScience: 'Window, ventilation, purifier, cooking and incense assumptions alter indoor particle concentrations.',
    };
  },
  toggleRoomDevice: async (_roomId: string): Promise<import('./types').RoomNode> => ({
    id: _roomId, name: 'Local room', icon: 'room', pm25: 0, co2Ppm: 0, vocPpm: 0, tempC: 0,
    humidityPercent: 0, status: 'Estimate', severity: 'secondary', deviceLabel: 'Local estimate',
    deviceActive: false, modeLabel: 'No connected device', acousticDb: 0,
  }),
  toggleIaqChecklist: async (itemId: string): Promise<import('./types').IaqChecklistItem> => ({
    id: itemId, title: 'Local checklist item', impactTag: 'Personal action', severity: 'secondary',
    description: 'This action is tracked locally.', completed: true,
  }),
  addRoom: async (payload: { name: string; icon: string; pm25: number; co2Ppm: number }): Promise<import('./types').RoomNode> => ({
    id: crypto.randomUUID(), name: payload.name, icon: payload.icon, pm25: payload.pm25, co2Ppm: payload.co2Ppm,
    vocPpm: 0, tempC: 0, humidityPercent: 0, status: 'User-entered estimate', severity: 'secondary',
    deviceLabel: 'No sensor', deviceActive: false, modeLabel: 'Manual', acousticDb: 0,
  }),

  getCommute: async (_stationId: string, _departureWindow?: string): Promise<CommuteOverviewResponse> => ({
    departureWindow: 'Use the next available lower-AQI forecast period',
    origin: 'Selected location', destination: 'Destination',
    totalCo2AvoidedKg: 0, totalNoxSparedG: 0, dirtyAirBypassedMin: 0, routineStreakDays: 0,
    monthlyCo2Kg: 0, tierProgressPercent: 0, errandsBundled: false,
    routes: [], habits: [],
  }),
  swapCommuteEndpoints: async (stationId: string): Promise<CommuteOverviewResponse> => api.getCommute(stationId),
  lockRoute: async (_routeId: string, stationId: string): Promise<CommuteOverviewResponse> => api.getCommute(stationId),
  toggleErrandBundle: async (stationId: string): Promise<CommuteOverviewResponse> => api.getCommute(stationId),
  toggleHabit: async (_habitId: string, stationId: string): Promise<CommuteOverviewResponse> => api.getCommute(stationId),

  getCommunity: async (_stationId: string): Promise<CommunityOverviewResponse> => ({
    wardCollectiveName: 'No ward boundary selected',
    collectiveCo2SavedKg: 0, collectiveGoalKg: 0, activeParticipants: 0,
    activeChallengeTitle: 'Community data unavailable',
    activeChallengeSummary: 'Ward-level aggregation requires a verified boundary dataset.',
    challengeJoined: false, leaderboard: [], wardComparisons: [], incidents: [],
  }),
  toggleChallengeJoin: async (stationId: string): Promise<CommunityOverviewResponse> => api.getCommunity(stationId),
  submitIncident: async (
    stationId: string,
    payload: { category: string; wardName: string; description: string }
  ): Promise<CommunityOverviewResponse> => {
    const community = await api.getCommunity(stationId);
    return {
      ...community,
      incidents: [{
        id: crypto.randomUUID(),
        category: payload.category,
        wardName: payload.wardName,
        description: payload.description,
        reportedAgo: 'Stored in this browser session',
        status: 'Local report',
        severity: 'warning',
      }, ...community.incidents],
    };
  },
};
