import { useEffect, useState } from 'react';
import type {
  CityDirectoryItem,
  HealthRecommendationsResponse,
  IaqOverviewResponse,
  NavTab,
  StationTelemetry,
} from '../types';

interface LiveAqiPageProps {
  directory: CityDirectoryItem[];
  station: StationTelemetry;
  iaq: IaqOverviewResponse | null;
  recommendations: HealthRecommendationsResponse | null;
  onSelectStation: (stationId: string) => void;
  onNavigate: (tab: NavTab) => void;
}

export function LiveAqiPage({
  directory,
  station,
  iaq,
  recommendations,
  onSelectStation,
  onNavigate,
}: LiveAqiPageProps) {
  const [selectedHourIdx, setSelectedHourIdx] = useState<number>(0);

  useEffect(() => {
    setSelectedHourIdx(0);
  }, [station.id]);

  const currentCity = directory.find((c) => c.id === station.cityId) ?? directory[0];
  const currentZone =
    currentCity?.zones.find((z) => z.id === station.zoneId) ?? currentCity?.zones[0];

  const aqiClamped = Math.min(300, Math.max(0, station.aqi));
  const arcLength = 251.2;
  const dashOffset = arcLength * (1 - aqiClamped / 300);
  const needleAngle = -90 + (aqiClamped / 300) * 180;

  const isSevere = station.aqi >= 150;
  const isModerate = station.aqi >= 80 && station.aqi < 150;
  const statusColorClass = isSevere
    ? 'text-error'
    : isModerate
      ? 'text-warning'
      : 'text-primary';
  const dotBgClass = isSevere ? 'bg-error' : isModerate ? 'bg-warning' : 'bg-primary';
  const badgeClasses = isSevere
    ? 'bg-error-container text-on-error-container'
    : isModerate
      ? 'bg-warning-container text-on-warning-container'
      : 'bg-primary/10 text-primary';

  const selectedForecast = station.hourlyForecast[selectedHourIdx] ?? station.hourlyForecast[0];
  const primaryCard = recommendations?.cards[0];

  return (
    <div className="relative w-full overflow-hidden px-4 lg:px-8 py-5 flex flex-col gap-6">
      {/* Atmospheric Micro-glow Canvas */}
      <div className="absolute -top-32 right-12 w-96 h-96 bg-primary-fixed/30 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-80 -left-20 w-80 h-80 bg-secondary-fixed/20 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Section 1: City -> Zone -> Station Disaggregation Ribbon & Provenance */}
      <section className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-surface-container-lowest p-4 rounded-xl shadow-[0_2px_12px_-2px_rgba(8,47,73,0.06)]">
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <div className="relative inline-flex items-center">
            <span className="material-symbols-outlined text-[18px] text-primary absolute left-3 pointer-events-none">
              location_city
            </span>
            <select
              aria-label="City Select"
              value={currentCity?.id ?? ''}
              onChange={(e) => {
                const city = directory.find((c) => c.id === e.target.value);
                const firstStation = city?.zones[0]?.stations[0];
                if (firstStation) onSelectStation(firstStation.id);
              }}
              className="appearance-none bg-surface-container-low text-primary font-bold text-xs pl-9 pr-8 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
            >
              {directory.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined text-primary pointer-events-none absolute right-2 text-[16px]">
              expand_more
            </span>
          </div>

          <span className="text-outline-variant text-xs">/</span>

          <div className="relative inline-flex items-center">
            <select
              aria-label="City Zone"
              value={currentZone?.id ?? ''}
              onChange={(e) => {
                const zone = currentCity?.zones.find((z) => z.id === e.target.value);
                const firstStation = zone?.stations[0];
                if (firstStation) onSelectStation(firstStation.id);
              }}
              className="appearance-none bg-surface-container-low text-on-surface hover:bg-surface-container text-xs font-medium pl-3 pr-8 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
            >
              {currentCity?.zones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined text-outline pointer-events-none absolute right-2 text-[16px]">
              expand_more
            </span>
          </div>

          <span className="text-outline-variant text-xs">/</span>

          <div className="relative inline-flex items-center">
            <select
              aria-label="Micro-station select"
              value={station.id}
              onChange={(e) => onSelectStation(e.target.value)}
              className="appearance-none bg-primary/10 text-primary text-xs font-semibold pl-3 pr-8 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
            >
              {currentZone?.stations.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} ({st.distanceKm} km)
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined text-primary pointer-events-none absolute right-2 text-[16px]">
              expand_more
            </span>
          </div>
        </div>

        {/* Sensor Provenance, Confidence & Freshness */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-between lg:justify-end text-on-surface-variant text-xs">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full ${dotBgClass} opacity-75`}
              />
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${dotBgClass}`} />
            </span>
            <span className="font-medium text-on-surface">
              {station.provenance.updatedAgoLabel} (Live Sync)
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-surface-container-low px-2.5 py-1 rounded-md">
            <span className="material-symbols-outlined text-[16px] text-primary">verified</span>
            <span>
              Source: <strong className="text-on-surface">{station.provenance.dataSource}</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-surface-container-low px-2.5 py-1 rounded-md">
            <span className="material-symbols-outlined text-[16px] text-secondary">tune</span>
            <span>
              Calibration:{' '}
              <strong className="text-on-surface tnum">
                {station.provenance.calibrationConfidence}% Confidence
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* Section 2: Core Disaggregated AQI Hero & 6-Pollutant Array */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column: Primary Gauge & 24h Trajectory (7 Cols) */}
        <div className="xl:col-span-7 flex flex-col gap-4">
          <div className="bg-surface-container-lowest p-6 rounded-xl shadow-[0_4px_24px_rgba(8,47,73,0.06)] flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className={`${badgeClasses} px-2.5 py-0.5 rounded-full text-[11px] tracking-wide uppercase font-bold`}
                  >
                    Ambient Atmospheric Telemetry
                  </span>
                  <span className="text-outline text-[11px] font-semibold">
                    Station #{station.provenance.stationCode}
                  </span>
                </div>
                <h2 className="font-display text-2xl lg:text-3xl font-bold text-on-surface tracking-tight">
                  {station.name} — {station.cityName}
                </h2>
                <p className="text-sm text-on-surface-variant mt-0.5">
                  {station.zoneCategory} · Multi-channel laser particulate scatter
                </p>
              </div>
              <div className="p-2 rounded-full bg-surface-container-low text-primary">
                <span className="material-symbols-outlined text-[24px]">sensors</span>
              </div>
            </div>

            {/* Disaggregated AQI Score + SVG Gauge */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center py-2">
              <div className="md:col-span-6 flex flex-col items-start">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-[56px] leading-[60px] font-extrabold text-on-surface tracking-tight tnum">
                    {station.aqi}
                  </span>
                  <span className={`font-display text-xl font-bold uppercase ${statusColorClass}`}>
                    AQI
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`h-3 w-3 rounded-full ${dotBgClass}`} />
                  <span className={`font-display text-lg font-bold ${statusColorClass}`}>
                    {station.aqiCategory}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant mt-2 max-w-sm leading-relaxed">
                  {station.summaryAdvisories}
                </p>
              </div>

              <div className="md:col-span-6 flex flex-col items-center justify-center relative p-2">
                <svg className="w-full max-w-[260px] overflow-visible" viewBox="0 0 200 115">
                  <defs>
                    <linearGradient id="aqiGradient" x1="0%" x2="100%" y1="0%" y2="0%">
                      <stop offset="0%" stopColor="#059669" />
                      <stop offset="35%" stopColor="#0e7490" />
                      <stop offset="65%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#ba1a1a" />
                    </linearGradient>
                  </defs>
                  <path
                    className="text-surface-container-high"
                    d="M 20 100 A 80 80 0 0 1 180 100"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="16"
                  />
                  <path
                    d="M 20 100 A 80 80 0 0 1 180 100"
                    fill="none"
                    stroke="url(#aqiGradient)"
                    strokeDasharray={arcLength}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                    strokeWidth="16"
                  />
                  <g transform={`rotate(${needleAngle}, 100, 100)`}>
                    <polygon className="fill-on-surface" points="98,100 102,100 100,30" />
                    <circle className="fill-on-surface" cx="100" cy="100" r="7" />
                    <circle className="fill-surface-container-lowest" cx="100" cy="100" r="3" />
                  </g>
                </svg>
                <div className="flex justify-between w-full max-w-[260px] px-2 text-[11px] font-semibold text-outline mt-1 tnum">
                  <span>0 (Pure)</span>
                  <span>100 (Mod)</span>
                  <span className={`${statusColorClass} font-bold`}>{station.aqi}</span>
                  <span>300+ (Hazard)</span>
                </div>
              </div>
            </div>

            {/* Micro Met Data Strip */}
            <div className="grid grid-cols-3 gap-3 bg-surface-container-low/60 rounded-lg p-3.5 mt-3">
              <div className="flex flex-col">
                <span className="text-[11px] font-semibold text-outline flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">air</span> Wind Speed
                </span>
                <span className="text-sm font-bold text-on-surface tnum mt-0.5">
                  {station.meteorology.windSpeedKmh} km/h{' '}
                  <span className="text-outline font-normal">
                    {station.meteorology.windDirection}
                  </span>
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-semibold text-outline flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">water_drop</span> Rel
                  Humidity
                </span>
                <span className="text-sm font-bold text-on-surface tnum mt-0.5">
                  {station.meteorology.humidityPercent}%{' '}
                  <span className="text-outline font-normal">
                    {station.meteorology.humidityNote}
                  </span>
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-semibold text-outline flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">thermostat</span> Boundary
                  Height
                </span>
                <span className="text-sm font-bold text-on-surface tnum mt-0.5">
                  {station.meteorology.boundaryHeightMeters} m{' '}
                  <span className="text-outline font-normal">
                    {station.meteorology.boundaryNote}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* 24-Hour Atmospheric Trajectory */}
          <div className="bg-surface-container-lowest p-5 lg:p-6 rounded-xl shadow-[0_2px_12px_rgba(8,47,73,0.05)]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-on-surface">
                  24-Hour Atmospheric Trajectory
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Click any interval to inspect dispersion forecast &amp; micro-dips
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full text-[11px] font-semibold">
                <span className="material-symbols-outlined text-[16px]">eco</span>
                Optimal Window: {station.optimalWindowLabel}
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 pb-1">
              {station.hourlyForecast.map((pt, idx) => {
                const isSelected = idx === selectedHourIdx;
                const barColor =
                  pt.predictedAqi > 150
                    ? 'bg-error'
                    : pt.predictedAqi > 100
                      ? 'bg-warning'
                      : pt.isOptimalWindow
                        ? 'bg-secondary-fixed'
                        : 'bg-primary';
                return (
                  <button
                    key={pt.timeLabel}
                    type="button"
                    onClick={() => setSelectedHourIdx(idx)}
                    className={`flex flex-col items-center p-2 rounded-lg transition-all cursor-pointer ${
                      pt.isOptimalWindow
                        ? 'bg-primary-container text-on-primary ring-2 ring-primary shadow-sm'
                        : isSelected
                          ? 'bg-surface-container-high ring-2 ring-secondary text-on-surface'
                          : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                    }`}
                  >
                    <span
                      className={`text-[11px] font-semibold ${
                        pt.isOptimalWindow ? 'text-on-primary' : 'text-outline'
                      }`}
                    >
                      {pt.phaseLabel}
                    </span>
                    <span className="text-sm font-bold my-1 tnum">{pt.predictedAqi}</span>
                    <span className={`h-1.5 w-6 rounded-full ${barColor}`} />
                    <span
                      className={`text-[11px] mt-1 font-medium tnum ${
                        pt.isOptimalWindow ? 'text-on-primary' : 'text-outline'
                      }`}
                    >
                      {pt.timeLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedForecast && (
              <div className="mt-3 p-3 rounded-lg bg-surface-container-low flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-primary tnum">
                    {selectedForecast.timeLabel} ({selectedForecast.phaseLabel})
                  </span>
                  <span className="text-on-surface-variant">
                    Forecast PM2.5:{' '}
                    <strong className="text-on-surface tnum">
                      {selectedForecast.predictedPm25} µg/m³
                    </strong>
                  </span>
                </div>
                <div className="text-on-surface-variant">
                  Wind: <strong className="text-on-surface tnum">{selectedForecast.windSpeedKmh} km/h</strong> ·{' '}
                  Band: <strong className="text-primary">{selectedForecast.band}</strong>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: All 6 Disaggregated Pollutants Grid (5 Cols) */}
        <div className="xl:col-span-5">
          <div className="bg-surface-container-lowest p-6 rounded-xl shadow-[0_4px_24px_rgba(8,47,73,0.06)] flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-display text-lg font-bold text-on-surface">
                  Chemical &amp; Particulate Array
                </h3>
                <span className="text-[11px] bg-surface-container-high px-2.5 py-1 rounded text-on-surface-variant font-mono font-semibold">
                  6 Sensors Active
                </span>
              </div>
              <p className="text-xs text-on-surface-variant mb-4">
                Real-time disaggregation identifying dominant toxic agents.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
              {station.pollutants.map((p) => {
                const isErr = p.severity === 'error';
                const isWarn = p.severity === 'warning';
                const cardBg = p.isKeyDriver && isErr
                  ? 'bg-error-container/20 shadow-sm'
                  : 'bg-surface-container-low';
                const barFill = isErr
                  ? 'bg-error'
                  : isWarn
                    ? 'bg-warning'
                    : p.severity === 'secondary'
                      ? 'bg-secondary'
                      : 'bg-primary-container';
                const badgeStyle = isErr
                  ? 'bg-error text-on-error'
                  : isWarn
                    ? 'bg-warning-container text-on-warning-container'
                    : 'bg-primary/10 text-primary';

                return (
                  <div
                    key={p.code}
                    className={`p-3.5 rounded-lg flex flex-col justify-between ${cardBg}`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-xs font-bold ${
                          isErr ? 'text-error' : 'text-on-surface'
                        }`}
                      >
                        {p.name}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase shrink-0 ${badgeStyle}`}
                      >
                        {p.status}
                      </span>
                    </div>

                    <div className="my-2">
                      <div className="flex items-baseline gap-1">
                        <span
                          className={`font-display text-2xl font-bold tnum ${
                            isErr ? 'text-error' : 'text-on-surface'
                          }`}
                        >
                          {p.value}
                        </span>
                        <span className="text-[11px] text-on-surface-variant">{p.unit}</span>
                      </div>
                      <div className="h-1.5 w-full bg-surface-container-highest rounded-full mt-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barFill}`}
                          style={{ width: `${p.percentOfMax}%` }}
                        />
                      </div>
                    </div>

                    <p
                      className={`text-[11px] leading-snug ${
                        isErr ? 'text-on-error-container' : 'text-on-surface-variant'
                      }`}
                    >
                      {p.sourceAttribution}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Indoor Air Snapshot Preview */}
      {iaq && (
        <section className="bg-surface-container-lowest rounded-xl p-6 shadow-[0_4px_24px_rgba(8,47,73,0.06)]">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  home_iot_device
                </span>
                <span className="text-[11px] uppercase tracking-wider text-primary font-bold">
                  Component 3 · Indoor Air Quality Index (IAQ)
                </span>
              </div>
              <h3 className="font-display text-xl lg:text-2xl font-bold text-on-surface">
                How Good Is Your Indoor Air Right Now?
              </h3>
              <p className="text-sm text-on-surface-variant">
                Real-time algorithmic delta between outdoor pollution intrusion and active HEPA air
                scrubbing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('indoor-air-and-iaq-index')}
              className="flex items-center gap-2 bg-secondary-fixed/60 hover:bg-secondary-fixed px-4 py-2 rounded-full text-xs font-semibold text-on-secondary-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-secondary text-[18px]">
                verified_user
              </span>
              Safe Haven Active · {iaq.purificationDeltaPercent}% Cleaner Indoors →
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 bg-surface-container-low p-5 rounded-xl">
              <span className="text-[11px] font-bold text-outline uppercase tracking-wider">
                Atmospheric Differential
              </span>
              <div className="grid grid-cols-2 gap-4 my-4 text-center">
                <div className="p-3 bg-surface-container-lowest rounded-lg shadow-sm">
                  <span className="text-[11px] text-outline block">Exterior Ambient</span>
                  <span className={`font-display text-3xl font-extrabold tnum ${statusColorClass}`}>
                    {iaq.outdoorAqi}
                  </span>
                  <span className={`text-[11px] font-semibold block ${statusColorClass}`}>
                    {station.aqiCategory}
                  </span>
                  <span className="text-xs text-on-surface-variant mt-1 block tnum">
                    ~{iaq.outdoorPm25} µg/m³ PM2.5
                  </span>
                </div>
                <div className="p-3 bg-primary/10 rounded-lg shadow-sm">
                  <span className="text-[11px] text-primary font-semibold block">
                    Indoor Living Space
                  </span>
                  <span className="font-display text-3xl font-extrabold text-primary tnum">
                    {iaq.indoorIaqScore}
                  </span>
                  <span className="text-[11px] font-bold text-primary block">
                    {iaq.indoorCategory}
                  </span>
                  <span className="text-xs text-on-surface-variant mt-1 block tnum">
                    ~{iaq.indoorPm25} µg/m³ PM2.5
                  </span>
                </div>
              </div>
              <div
                className={`p-3 rounded-lg flex items-start gap-2.5 ${
                  iaq.windowsShouldStayClosed
                    ? 'bg-error-container/40 text-on-error-container'
                    : 'bg-primary/10 text-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5">
                  {iaq.windowsShouldStayClosed ? 'lock' : 'window'}
                </span>
                <div className="text-xs">
                  <div className="font-bold">{iaq.currentWindowDirective}</div>
                  <div className="text-on-surface-variant mt-0.5">
                    Next optimal air exchange window: <strong>{iaq.nextSafeWindow}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick AI What/How/Why Preview */}
            {primaryCard && (
              <div className="lg:col-span-7 flex flex-col gap-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-surface-container-low p-4 rounded-xl">
                  <div className="bg-surface-container-lowest p-3.5 rounded-lg shadow-sm">
                    <div className="flex items-center gap-1.5 text-primary text-xs font-bold uppercase mb-1">
                      <span className="material-symbols-outlined text-[18px]">flag</span>
                      What To Do
                    </div>
                    <p className="text-xs font-bold text-on-surface leading-relaxed">
                      {primaryCard.whatDirective}
                    </p>
                  </div>
                  <div className="bg-surface-container-lowest p-3.5 rounded-lg shadow-sm">
                    <div className="flex items-center gap-1.5 text-secondary text-xs font-bold uppercase mb-1">
                      <span className="material-symbols-outlined text-[18px]">check_circle</span>
                      How To Do It
                    </div>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {primaryCard.howSteps[0]}
                    </p>
                  </div>
                  <div className="bg-surface-container-lowest p-3.5 rounded-lg shadow-sm">
                    <div className="flex items-center gap-1.5 text-tertiary text-xs font-bold uppercase mb-1">
                      <span className="material-symbols-outlined text-[18px]">science</span>
                      Why (Data)
                    </div>
                    <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-4">
                      {primaryCard.whyJustification}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('sustainable-commute-and-routines')}
                      className="inline-flex items-center gap-1.5 bg-primary-container text-on-primary text-xs font-semibold px-4 py-2 rounded-full shadow-sm hover:opacity-90 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        directions_subway
                      </span>
                      Optimize Commute Route
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('indoor-air-and-iaq-index')}
                      className="inline-flex items-center gap-1.5 bg-surface-container-high text-on-surface text-xs font-semibold px-4 py-2 rounded-full hover:bg-surface-container-highest cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">checklist</span>
                      Smart IAQ Estimator
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('ai-health-recommendations')}
                    className="inline-flex items-center gap-1 text-primary text-xs font-bold hover:underline cursor-pointer"
                  >
                    Open Full Health Protocol
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Section 4: Ward Context & Local Green Shield Snapshot */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-[0_2px_8px_rgba(8,47,73,0.04)] flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-secondary text-[22px]">apartment</span>
          </div>
          <div>
            <span className="text-[11px] font-semibold text-outline uppercase tracking-wider">
              Ward Micro-Profile
            </span>
            <h4 className="font-display text-base font-bold text-on-surface">
              {station.wardContext.zoneType}
            </h4>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {station.wardContext.description}
            </p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-[0_2px_8px_rgba(8,47,73,0.04)] flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-primary text-[22px]">forest</span>
          </div>
          <div>
            <span className="text-[11px] font-semibold text-outline uppercase tracking-wider">
              Neighborhood Action
            </span>
            <h4 className="font-display text-base font-bold text-on-surface">
              {station.wardContext.greenInterventionTitle}
            </h4>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {station.wardContext.greenInterventionImpact}
            </p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-[0_2px_8px_rgba(8,47,73,0.04)] flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-on-surface-variant text-[22px]">
              radar
            </span>
          </div>
          <div>
            <span className="text-[11px] font-semibold text-outline uppercase tracking-wider">
              Telemetry Mesh Sync
            </span>
            <h4 className="font-display text-base font-bold text-on-surface">
              {station.wardContext.microNodesOnline} Micro-Nodes Online
            </h4>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {station.wardContext.meshStatus}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
