export interface PollutantReading {
  code: string;
  name: string;
  subtitle: string;
  value: number;
  unit: string;
  whoLimit: number;
  status: string;
  severity: 'primary' | 'secondary' | 'warning' | 'error';
  percentOfMax: number;
  sourceAttribution: string;
  isKeyDriver: boolean;
}

export interface HourlyForecastPoint {
  timeLabel: string;
  phaseLabel: string;
  predictedAqi: number;
  predictedPm25: number;
  windSpeedKmh: number;
  isOptimalWindow: boolean;
  band: string;
}

export interface MeteorologySnapshot {
  windSpeedKmh: number;
  windDirection: string;
  humidityPercent: number;
  humidityNote: string;
  boundaryHeightMeters: number;
  boundaryNote: string;
  temperatureC: number;
}

export interface StationProvenance {
  dataSource: string;
  stationCode: string;
  stationName: string;
  distanceKm: number;
  updatedAgoLabel: string;
  timestampUtc: string;
  calibrationConfidence: number;
  syncStatus: string;
}

export interface WardContextProfile {
  zoneType: string;
  description: string;
  canopyCoverPercent: number;
  greenInterventionTitle: string;
  greenInterventionImpact: string;
  microNodesOnline: number;
  meshStatus: string;
}

export interface StationTelemetry {
  id: string;
  cityId: string;
  cityName: string;
  zoneId: string;
  zoneName: string;
  zoneCategory: string;
  name: string;
  distanceKm: number;
  aqi: number;
  aqiCategory: string;
  aqiSeverity: string;
  summaryAdvisories: string;
  optimalWindowLabel: string;
  provenance: StationProvenance;
  meteorology: MeteorologySnapshot;
  pollutants: PollutantReading[];
  hourlyForecast: HourlyForecastPoint[];
  wardContext: WardContextProfile;
}

export interface StationSummary {
  id: string;
  name: string;
  distanceKm: number;
  aqi: number;
  aqiSeverity: string;
}

export interface ZoneOption {
  id: string;
  name: string;
  category: string;
  stations: StationSummary[];
}

export interface CityDirectoryItem {
  id: string;
  name: string;
  region: string;
  zones: ZoneOption[];
}

export interface HealthProfileOption {
  id: string;
  name: string;
  subtitle: string;
  summaryDescription: string;
  sensitivityMultiplier: number;
}

export interface WhatHowWhyCard {
  id: string;
  pollutantTag: string;
  subtitle: string;
  badgeValue: string;
  severity: string;
  icon: string;
  whatDirective: string;
  calloutLabel: string;
  calloutValue: string;
  calloutIcon: string;
  howSteps: string[];
  whyJustification: string;
  evidenceCitation: string;
}

export interface HealthRecommendationsResponse {
  activeProfile: HealthProfileOption;
  station: StationSummary;
  inhalationRiskScore: number;
  riskHeadline: string;
  riskNarrative: string;
  peakPm25: number;
  whoMultiple: number;
  cards: WhatHowWhyCard[];
  clinicalSummaryNote: string;
}

export interface CopilotQueryResponse {
  title: string;
  directAnswer: string;
  recommendedAction: string;
  scientificRationale: string;
  confidencePercent: number;
  sourceContext: string;
}

export interface VentilationWindowSegment {
  timeRange: string;
  label: string;
  status: string;
  severity: string;
  widthPercent: number;
  tooltipDetail: string;
}

export interface VentilationPhaseCard {
  timeRange: string;
  badge: string;
  title: string;
  description: string;
  footerNote: string;
  severity: string;
}

export interface RoomNode {
  id: string;
  name: string;
  icon: string;
  pm25: number;
  co2Ppm: number;
  vocPpm: number;
  tempC: number;
  humidityPercent: number;
  status: string;
  severity: string;
  deviceLabel: string;
  deviceActive: boolean;
  modeLabel: string;
  acousticDb: number;
}

export interface IaqChecklistItem {
  id: string;
  title: string;
  impactTag: string;
  severity: string;
  description: string;
  completed: boolean;
}

export interface IaqOverviewResponse {
  stationId: string;
  stationName: string;
  outdoorAqi: number;
  outdoorPm25: number;
  indoorIaqScore: number;
  indoorPm25: number;
  indoorCategory: string;
  purificationDeltaPercent: number;
  currentWindowDirective: string;
  windowsShouldStayClosed: boolean;
  nextSafeWindow: string;
  baselineRoomSummary: string;
  ventilationSegments: VentilationWindowSegment[];
  ventilationCards: VentilationPhaseCard[];
  rooms: RoomNode[];
  checklist: IaqChecklistItem[];
  filterRemainingPercent: number;
  filterDaysRemaining: number;
}

export interface IaqEstimateResponse {
  estimatedIaqScore: number;
  estimatedIndoorPm25: number;
  category: string;
  severity: string;
  purificationDeltaPercent: number;
  whatDirective: string;
  howGuidance: string;
  whyScience: string;
}

export interface CommuteRouteOption {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  badgeText: string;
  recommended: boolean;
  severity: string;
  routeAqi: number;
  exposureComparison: string;
  whatDiagnostic: string;
  howProtocol: string;
  whyJustification: string;
  travelMinutes: number;
  emissionsKg: number;
  metricLabel: string;
  metricValue: string;
  locked: boolean;
}

export interface GreenHabitItem {
  id: string;
  title: string;
  impactBadge: string;
  justification: string;
  co2SavedKg: number;
  noxSavedG: number;
  completed: boolean;
}

export interface CommuteOverviewResponse {
  departureWindow: string;
  origin: string;
  destination: string;
  totalCo2AvoidedKg: number;
  totalNoxSparedG: number;
  dirtyAirBypassedMin: number;
  routineStreakDays: number;
  monthlyCo2Kg: number;
  tierProgressPercent: number;
  errandsBundled: boolean;
  routes: CommuteRouteOption[];
  habits: GreenHabitItem[];
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  role: string;
  co2AvoidedKg: number;
  initials: string;
  isCurrentUser: boolean;
}

export interface CommunityIncident {
  id: string;
  category: string;
  wardName: string;
  description: string;
  reportedAgo: string;
  status: string;
  severity: string;
}

export interface WardComparisonItem {
  wardName: string;
  zoneType: string;
  aqi: number;
  pm25: number;
  canopyPercent: number;
  activeResidents: number;
  weeklyCo2SavedKg: number;
}

export interface CommunityOverviewResponse {
  wardCollectiveName: string;
  collectiveCo2SavedKg: number;
  collectiveGoalKg: number;
  activeParticipants: number;
  activeChallengeTitle: string;
  activeChallengeSummary: string;
  challengeJoined: boolean;
  leaderboard: LeaderboardEntry[];
  wardComparisons: WardComparisonItem[];
  incidents: CommunityIncident[];
}

export type NavTab =
  | 'live-aqi-and-diagnostics'
  | 'indoor-air-and-iaq-index'
  | 'ai-health-recommendations'
  | 'sustainable-commute-and-routines'
  | 'community-action';
