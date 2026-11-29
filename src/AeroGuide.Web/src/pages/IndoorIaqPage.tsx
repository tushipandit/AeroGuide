import { useEffect, useState } from 'react';
import { api } from '../api';
import type { IaqEstimateResponse, IaqOverviewResponse } from '../types';

interface IndoorIaqPageProps {
  stationId: string;
  iaq: IaqOverviewResponse;
  onRefreshIaq: () => Promise<void>;
}

export function IndoorIaqPage({ stationId, iaq, onRefreshIaq }: IndoorIaqPageProps) {
  const [roomAreaSqFt, setRoomAreaSqFt] = useState(320);
  const [windowStatus, setWindowStatus] = useState<'sealed' | 'cracked' | 'open'>('sealed');
  const [ventilationType, setVentilationType] = useState<'closed_hvac' | 'natural' | 'exhaust_only'>('closed_hvac');
  const [purifierSpeed, setPurifierSpeed] = useState<'off' | 'low' | 'auto_high' | 'turbo'>('auto_high');
  const [cookingActive, setCookingActive] = useState(false);
  const [incenseOrCandle, setIncenseOrCandle] = useState(false);
  const [estimate, setEstimate] = useState<IaqEstimateResponse | null>(null);

  const [showAddRoom, setShowAddRoom] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomPm25, setNewRoomPm25] = useState(22);
  const [newRoomCo2, setNewRoomCo2] = useState(560);
  const [showDiyModal, setShowDiyModal] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .estimateIaq({
        stationId,
        roomAreaSqFt,
        windowStatus,
        ventilationType,
        purifierSpeed,
        cookingActive,
        incenseOrCandle,
      })
      .then((res) => {
        if (!cancelled) setEstimate(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [stationId, roomAreaSqFt, windowStatus, ventilationType, purifierSpeed, cookingActive, incenseOrCandle]);

  const handleToggleRoom = async (roomId: string) => {
    await api.toggleRoomDevice(roomId);
    await onRefreshIaq();
  };

  const handleToggleChecklist = async (itemId: string) => {
    await api.toggleIaqChecklist(itemId);
    await onRefreshIaq();
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    await api.addRoom({
      name: newRoomName,
      icon: 'desk',
      pm25: newRoomPm25,
      co2Ppm: newRoomCo2,
    });
    setNewRoomName('');
    setShowAddRoom(false);
    await onRefreshIaq();
  };

  const completedCount = iaq.checklist.filter((c) => c.completed).length;
  const activeIaqScore = estimate?.estimatedIaqScore ?? iaq.indoorIaqScore;
  const activeDelta = estimate?.purificationDeltaPercent ?? iaq.purificationDeltaPercent;

  // SVG dial arc calculation
  const maxDash = 350;
  const fillFraction = Math.min(0.95, Math.max(0.08, activeIaqScore / 260));
  const dashOffset = maxDash * (1 - fillFraction);

  return (
    <div className="flex flex-col w-full">
      {/* Top Ambient Status Ribbon */}
      <div className="w-full px-4 lg:px-8 py-2.5 bg-surface-container-low/70 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
          </span>
          <span className="text-primary font-bold tracking-wide uppercase">IAQ Sentinel Active</span>
          <span className="text-outline-variant">•</span>
          <span className="text-on-surface-variant">
            Synced with {iaq.stationName} · {iaq.rooms.length} Rooms Monitored
          </span>
        </div>
        <div className="text-outline">
          Calibration: <strong className="text-on-surface">99.4% Confidence</strong> (Matter / Thread)
        </div>
      </div>

      <div className="w-full px-4 lg:px-8 py-6 flex flex-col gap-8">
        {/* SECTION 1: MASTER IAQ DIAL & INTERACTIVE SMART ESTIMATOR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Master Dial Card (7 Cols) */}
          <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl shadow-md p-6 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-secondary-container/15 blur-3xl pointer-events-none" />
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-outline font-semibold">
                    Atmospheric Telemetry · Real-Time
                  </span>
                  <h2 className="font-display text-2xl lg:text-3xl font-bold text-on-surface mt-0.5">
                    Indoor Air Quality Index (IAQ)
                  </h2>
                </div>
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                  Smart Estimation &amp; IoT Live
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center my-4">
                {/* Circular Dual Ring Meter */}
                <div className="sm:col-span-5 flex flex-col items-center justify-center">
                  <div className="relative w-44 h-44 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 160 160">
                      <circle
                        className="text-surface-container-highest"
                        cx="80"
                        cy="80"
                        fill="none"
                        r="66"
                        stroke="currentColor"
                        strokeWidth="12"
                      />
                      <circle
                        className={
                          activeIaqScore > 120
                            ? 'text-error'
                            : activeIaqScore > 75
                              ? 'text-warning'
                              : 'text-primary-container'
                        }
                        cx="80"
                        cy="80"
                        fill="none"
                        r="66"
                        stroke="currentColor"
                        strokeDasharray={maxDash}
                        strokeDashoffset={dashOffset}
                        strokeLinecap="round"
                        strokeWidth="12"
                      />
                      <circle
                        className="text-error/40"
                        cx="80"
                        cy="80"
                        fill="none"
                        r="50"
                        stroke="currentColor"
                        strokeDasharray="6 6"
                        strokeWidth="4"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-[11px] uppercase text-outline font-semibold">
                        IAQ Index
                      </span>
                      <span className="font-display text-[48px] font-extrabold text-on-surface leading-none tnum">
                        {activeIaqScore}
                      </span>
                      <span className="text-xs font-semibold text-primary-container mt-1">
                        {estimate?.category ?? iaq.indoorCategory}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 text-[11px] text-on-surface-variant">
                    <span className="w-2.5 h-2.5 rounded-full bg-primary-container" />
                    0–50 Healthy Band · Outer vs Outdoor
                  </div>
                </div>

                {/* Outdoor Comparison + Purification Delta */}
                <div className="sm:col-span-7 flex flex-col gap-3">
                  <div className="bg-surface-container-low rounded-lg p-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-on-surface-variant font-medium">
                        Outdoor Station AQI
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-semibold">
                        Ambient Baseline
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-2xl font-bold text-error tnum">
                        {iaq.outdoorAqi}
                      </span>
                      <span className="text-xs text-outline tnum">
                        PM2.5: {iaq.outdoorPm25} µg/m³ · {iaq.stationName}
                      </span>
                    </div>
                    <div className="w-full bg-surface-container-highest h-2 rounded-full overflow-hidden mt-2">
                      <div
                        className="bg-error h-full rounded-full"
                        style={{ width: `${Math.min(100, Math.round(iaq.outdoorAqi / 2.5))}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-secondary-fixed/35 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[20px]">shield</span>
                      </div>
                      <div>
                        <span className="text-[11px] text-secondary uppercase font-bold block">
                          Purification Delta
                        </span>
                        <p className="text-sm font-bold text-on-surface tnum">
                          {activeDelta >= 0 ? `+${activeDelta}% Cleaner Indoors` : `${activeDelta}% Elevated Indoors`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] text-outline block">Est. PM2.5</span>
                      <p className="text-sm text-primary font-bold tnum">
                        {estimate?.estimatedIndoorPm25 ?? iaq.indoorPm25} µg/m³
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {estimate && (
              <div className="mt-2 pt-3 border-t border-outline-variant/20 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div className="bg-surface-container-low p-2.5 rounded-lg">
                  <span className="text-[10px] font-bold uppercase text-primary block">What</span>
                  <span className="text-on-surface font-medium">{estimate.whatDirective}</span>
                </div>
                <div className="bg-surface-container-low p-2.5 rounded-lg">
                  <span className="text-[10px] font-bold uppercase text-secondary block">How</span>
                  <span className="text-on-surface-variant">{estimate.howGuidance}</span>
                </div>
                <div className="bg-surface-container-low p-2.5 rounded-lg">
                  <span className="text-[10px] font-bold uppercase text-tertiary block">Why</span>
                  <span className="text-on-surface-variant">{estimate.whyScience}</span>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Smart IAQ Estimation Model Simulator (5 Cols) */}
          <div className="lg:col-span-5 bg-surface-container-lowest rounded-xl shadow-md p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-primary text-[20px]">tune</span>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Smart IAQ Estimation Model
                </span>
              </div>
              <p className="text-xs text-on-surface-variant mb-4">
                No smart sensor in a room? Model your indoor air dynamically using outdoor AQI,
                fenestration, ventilation, and indoor activities.
              </p>

              <div className="space-y-3.5 text-xs">
                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span>Room Area</span>
                    <span className="text-primary tnum">{roomAreaSqFt} sq.ft</span>
                  </div>
                  <input
                    type="range"
                    min={120}
                    max={800}
                    step={20}
                    value={roomAreaSqFt}
                    onChange={(e) => setRoomAreaSqFt(Number(e.target.value))}
                    className="w-full accent-primary cursor-pointer"
                  />
                </div>

                <div>
                  <span className="font-semibold block mb-1.5">Window Status</span>
                  <div className="grid grid-cols-3 gap-1.5 bg-surface-container-low p-1 rounded-lg">
                    {(
                      [
                        ['sealed', 'Sealed'],
                        ['cracked', 'Cracked'],
                        ['open', 'Wide Open'],
                      ] as const
                    ).map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setWindowStatus(val)}
                        className={`py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
                          windowStatus === val
                            ? 'bg-primary text-on-primary shadow-sm'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="font-semibold block mb-1.5">HEPA Purifier Speed</span>
                  <div className="grid grid-cols-4 gap-1.5 bg-surface-container-low p-1 rounded-lg">
                    {(
                      [
                        ['off', 'Off'],
                        ['low', 'Low'],
                        ['auto_high', 'Auto-High'],
                        ['turbo', 'Turbo'],
                      ] as const
                    ).map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setPurifierSpeed(val)}
                        className={`py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
                          purifierSpeed === val
                            ? 'bg-primary-container text-on-primary shadow-sm'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="font-semibold block mb-1.5">Ventilation Mode</span>
                  <select
                    value={ventilationType}
                    onChange={(e) =>
                      setVentilationType(e.target.value as 'closed_hvac' | 'natural' | 'exhaust_only')
                    }
                    className="w-full bg-surface-container-low rounded-lg px-3 py-2 text-on-surface font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="closed_hvac">Closed-Loop Recirculating HVAC</option>
                    <option value="exhaust_only">Kitchen / Bath Exhaust Venting</option>
                    <option value="natural">Passive Natural Draft</option>
                  </select>
                </div>

                <div className="pt-1 space-y-2">
                  <span className="font-semibold block">Active Indoor Sources</span>
                  <label className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low cursor-pointer">
                    <span>High-Heat Cooking / Frying</span>
                    <input
                      type="checkbox"
                      checked={cookingActive}
                      onChange={(e) => setCookingActive(e.target.checked)}
                      className="h-4 w-4 accent-primary cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low cursor-pointer">
                    <span>Incense / Scented Candles</span>
                    <input
                      type="checkbox"
                      checked={incenseOrCandle}
                      onChange={(e) => setIncenseOrCandle(e.target.checked)}
                      className="h-4 w-4 accent-error cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: 24-HOUR SMART VENTILATION WINDOWS */}
        <div className="bg-surface-container-lowest rounded-xl shadow-md p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div>
              <div className="flex items-center gap-1.5 text-primary text-xs font-bold uppercase tracking-wider">
                <span className="material-symbols-outlined text-[18px]">air</span>
                Cross-Ventilation Strategy
              </div>
              <h3 className="font-display text-xl lg:text-2xl font-bold text-on-surface mt-1">
                24-Hour Smart Ventilation Windows
              </h3>
              <p className="text-xs text-on-surface-variant">
                Comparing hourly thermal gradients, wind vectors, and outdoor particulate dispersal.
              </p>
            </div>
            <div className="flex items-center gap-3 bg-surface-container-low px-4 py-2.5 rounded-xl shrink-0">
              <span className="material-symbols-outlined text-primary text-[26px]">
                {iaq.windowsShouldStayClosed ? 'sensor_window' : 'window'}
              </span>
              <div>
                <span className="text-[11px] text-outline uppercase block font-semibold">
                  Current Directive
                </span>
                <span
                  className={`text-sm font-bold ${
                    iaq.windowsShouldStayClosed ? 'text-error' : 'text-primary'
                  }`}
                >
                  {iaq.currentWindowDirective}
                </span>
              </div>
            </div>
          </div>

          <div className="w-full overflow-x-auto pb-2">
            <div className="min-w-[700px] flex flex-col gap-2">
              <div className="w-full h-12 rounded-xl overflow-hidden flex shadow-inner">
                {iaq.ventilationSegments.map((seg) => {
                  const segClass =
                    seg.severity === 'primary'
                      ? 'bg-primary-container text-on-primary font-bold'
                      : seg.severity === 'error'
                        ? 'bg-error-container/75 text-on-error-container font-semibold'
                        : seg.severity === 'warning'
                          ? 'bg-warning-container text-on-warning-container font-semibold'
                          : seg.severity === 'tertiary'
                            ? 'bg-tertiary-container/30 text-tertiary font-semibold'
                            : 'bg-secondary-container/40 text-on-secondary-container font-semibold';
                  return (
                    <div
                      key={seg.timeRange}
                      title={seg.tooltipDetail}
                      className={`h-full flex items-center justify-center px-2 text-xs text-center ${segClass}`}
                      style={{ width: `${seg.widthPercent}%` }}
                    >
                      <span className="truncate">{seg.label}</span>
                    </div>
                  );
                })}
              </div>
              <div className="w-full flex justify-between text-[11px] font-semibold text-outline px-1 tnum">
                <span>00:00</span>
                <span>03:00</span>
                <span className="text-primary font-bold">06:00 AM (Clean Dip)</span>
                <span>09:00</span>
                <span>12:00 PM</span>
                <span>15:00</span>
                <span className="text-error font-semibold">18:00 (Traffic Peak)</span>
                <span>21:00</span>
                <span>23:59</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
            {iaq.ventilationCards.map((card) => {
              const borderClass =
                card.severity === 'primary'
                  ? 'border-primary'
                  : card.severity === 'error'
                    ? 'border-error'
                    : 'border-tertiary';
              const badgeClass =
                card.severity === 'primary'
                  ? 'bg-primary/10 text-primary'
                  : card.severity === 'error'
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-tertiary-fixed text-on-tertiary-fixed';
              return (
                <div
                  key={card.title}
                  className={`bg-surface-container-low rounded-xl p-4 border-l-4 ${borderClass}`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold uppercase text-on-surface-variant">
                      {card.timeRange}
                    </span>
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${badgeClass}`}>
                      {card.badge}
                    </span>
                  </div>
                  <h4 className="font-display text-base font-bold text-on-surface mb-1">
                    {card.title}
                  </h4>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {card.description}
                  </p>
                  <div className="mt-2.5 text-xs font-semibold text-primary flex items-center gap-1">
                    <span className="material-symbols-outlined text-[15px]">schedule</span>
                    {card.footerNote}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION 3: ROOM-BY-ROOM TELEMETRY & ACTUATORS */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] text-outline uppercase tracking-wider font-semibold">
                Sub-Zonal Micro-Sensors
              </span>
              <h3 className="font-display text-xl lg:text-2xl font-bold text-on-surface">
                Room-by-Room Telemetry &amp; Actuators
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowAddRoom(true)}
              className="bg-primary text-on-primary hover:bg-primary-container px-4 py-2 rounded-full text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">add_circle</span>
              Add Room Node
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {iaq.rooms.map((room) => {
              const isErr = room.severity === 'error';
              const isWarn = room.severity === 'warning';
              const accentText = isErr ? 'text-error' : isWarn ? 'text-warning' : 'text-primary';
              const badgeCls = isErr
                ? 'bg-error-container text-on-error-container'
                : isWarn
                  ? 'bg-warning-container text-on-warning-container'
                  : 'bg-primary/10 text-primary';
              const barCls = isErr ? 'bg-error' : isWarn ? 'bg-warning' : 'bg-primary';
              return (
                <div
                  key={room.id}
                  className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col justify-between relative overflow-hidden"
                >
                  {isErr && <div className="absolute top-0 right-0 w-1.5 h-full bg-error" />}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className={`material-symbols-outlined text-[20px] ${accentText}`}>
                          {room.icon}
                        </span>
                        <span className="text-sm font-bold text-on-surface">{room.name}</span>
                      </div>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${badgeCls}`}>
                        {room.status}
                      </span>
                    </div>

                    <div
                      className={`my-2 rounded-lg p-3 ${
                        isErr ? 'bg-error-container/20' : 'bg-surface-container-low'
                      }`}
                    >
                      <div className="flex justify-between items-baseline">
                        <span className="text-[11px] text-outline font-medium">
                          PM2.5 Micro-Reading
                        </span>
                        <span className={`font-display text-2xl font-bold tnum ${accentText}`}>
                          {room.pm25}{' '}
                          <span className="text-[11px] font-normal text-outline">µg/m³</span>
                        </span>
                      </div>
                      <div className="w-full bg-surface-container-highest h-1.5 rounded-full overflow-hidden mt-1.5">
                        <div
                          className={`h-full rounded-full ${barCls}`}
                          style={{ width: `${Math.min(100, Math.round(room.pm25))}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1 text-xs text-on-surface-variant mt-2">
                      <div className="flex justify-between">
                        <span>CO2 / VOC</span>
                        <span className="font-semibold text-on-surface tnum">
                          {room.co2Ppm} ppm · {room.vocPpm} ppm
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Temp / RH</span>
                        <span className="font-semibold text-on-surface tnum">
                          {room.tempC}°C · {room.humidityPercent}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`mt-4 pt-3 -mx-4 -mb-4 px-4 py-3 flex items-center justify-between ${
                      isErr ? 'bg-error-container/30' : 'bg-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-on-surface">
                      <span className={`material-symbols-outlined text-[18px] ${accentText}`}>
                        mode_fan
                      </span>
                      {room.deviceLabel}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleRoom(room.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold shadow-sm transition-colors cursor-pointer ${
                        room.deviceActive
                          ? 'bg-primary text-on-primary hover:bg-primary-container'
                          : isErr
                            ? 'bg-error text-on-error hover:opacity-90'
                            : 'bg-surface-container-lowest text-primary hover:bg-surface-container'
                      }`}
                    >
                      {room.deviceActive ? `${room.modeLabel} · Toggle` : 'Engage'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION 4: MITIGATION CHECKLIST & HARDWARE TELEMETRY */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-6 shadow-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-[11px] text-outline uppercase tracking-wider font-semibold">
                    Evidence-Based Hygiene
                  </span>
                  <h3 className="font-display text-xl font-bold text-on-surface">
                    IAQ Mitigation &amp; Maintenance Protocol
                  </h3>
                </div>
                <span className="text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full tnum">
                  {completedCount} of {iaq.checklist.length} Complete
                </span>
              </div>

              <div className="space-y-2.5 mt-4">
                {iaq.checklist.map((item) => (
                  <label
                    key={item.id}
                    className="flex items-start gap-3 p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => handleToggleChecklist(item.id)}
                      className="mt-1 h-4 w-4 accent-primary cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            item.completed
                              ? 'line-through text-outline'
                              : 'text-on-surface'
                          }`}
                        >
                          {item.title}
                        </span>
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded font-semibold shrink-0 ${
                            item.severity === 'error'
                              ? 'bg-error-container text-on-error-container'
                              : 'bg-primary/10 text-primary'
                          }`}
                        >
                          {item.impactTag}
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant mt-0.5">{item.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">
                    filter_alt
                  </span>
                  <span className="text-sm font-bold text-on-surface">Purifier Filter Health</span>
                </div>
                <span className="bg-secondary-fixed text-on-secondary-fixed text-[11px] px-2.5 py-0.5 rounded-full font-semibold">
                  HEPA H13
                </span>
              </div>
              <div className="flex items-center justify-between my-2">
                <div>
                  <span className="font-display text-3xl font-bold text-on-surface tnum">
                    {iaq.filterRemainingPercent}%
                  </span>
                  <span className="text-xs text-outline block">Remaining Filter Capacity</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-primary tnum">
                    {iaq.filterDaysRemaining} Days
                  </span>
                  <span className="text-xs text-outline block">Estimated Replacement</span>
                </div>
              </div>
              <div className="w-full bg-surface-container-highest h-2.5 rounded-full overflow-hidden my-2">
                <div
                  className="bg-primary h-full rounded-full"
                  style={{ width: `${iaq.filterRemainingPercent}%` }}
                />
              </div>
              <p className="text-xs text-on-surface-variant mt-2">
                Carbon granule adsorption saturation is at 31%. Microfiber pleat pressure drop is
                nominal.
              </p>
            </div>

            <div className="bg-surface-container-low rounded-xl p-5 shadow-sm flex flex-col justify-between flex-1">
              <div>
                <span className="bg-secondary-container text-on-secondary-container text-[11px] px-2.5 py-0.5 rounded-full uppercase font-bold tracking-wide">
                  Emergency Protocol
                </span>
                <h4 className="font-display text-lg font-bold text-on-surface mt-2">
                  Corsi-Rosenthal Box-Fan Guide
                </h4>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                  Need rapid high-CADR purification on a budget? Build a DIY MERV-13 cube filter
                  around a 20-inch box fan delivering ~600 CFM CADR at 1/10th commercial cost.
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-outline flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px] text-primary">timer</span>
                  15 min build · 600 CFM
                </span>
                <button
                  type="button"
                  onClick={() => setShowDiyModal(true)}
                  className="bg-primary-container text-on-primary hover:bg-primary px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                >
                  View Blueprints
                  <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Room Modal */}
      {showAddRoom && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateRoom}
            className="w-full max-w-md rounded-xl bg-surface-container-lowest shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-display text-lg font-bold text-on-surface">Add Room IAQ Node</h4>
              <button
                type="button"
                onClick={() => setShowAddRoom(false)}
                className="p-1 rounded-full text-outline hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Room Name</label>
                <input
                  required
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="e.g. Home Office / Nursery"
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Baseline PM2.5 (µg/m³)</label>
                  <input
                    type="number"
                    min={4}
                    max={250}
                    value={newRoomPm25}
                    onChange={(e) => setNewRoomPm25(Number(e.target.value))}
                    className="w-full rounded-lg border border-outline-variant px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">CO2 (ppm)</label>
                  <input
                    type="number"
                    min={380}
                    max={2500}
                    value={newRoomCo2}
                    onChange={(e) => setNewRoomCo2(Number(e.target.value))}
                    className="w-full rounded-lg border border-outline-variant px-3 py-2"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddRoom(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer"
              >
                Create Room Node
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DIY Corsi-Rosenthal Blueprint Modal */}
      {showDiyModal && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl bg-surface-container-lowest shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-lg font-bold text-on-surface">
                Corsi-Rosenthal MERV-13 DIY Blueprint
              </h4>
              <button
                type="button"
                onClick={() => setShowDiyModal(false)}
                className="p-1 rounded-full text-outline hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <ol className="list-decimal pl-5 space-y-2 text-xs text-on-surface-variant leading-relaxed">
              <li>
                <strong>Materials:</strong> Four 20×20×2 MERV-13 pleated furnace filters, one 20-inch
                box fan (UL-listed), duct tape, and cardboard base.
              </li>
              <li>
                <strong>Assembly:</strong> Tape the 4 filters into a hollow cube with airflow arrows
                pointing <em>inward</em>. Seal the bottom with cardboard.
              </li>
              <li>
                <strong>Fan Mount:</strong> Tape the box fan face-up on top blowing clean air
                upward, sealing corners and adding a cardboard shroud over blade corners.
              </li>
              <li>
                <strong>Performance:</strong> Delivers 550–650 CFM clean air delivery rate (CADR),
                capturing &gt;85% of PM2.5 particulates in a 400 sq.ft room within 20 minutes.
              </li>
            </ol>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowDiyModal(false)}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
