import { api } from '../api';
import type { CommuteOverviewResponse, NavTab, StationTelemetry } from '../types';

interface CommuteRoutinesPageProps {
  station: StationTelemetry;
  commute: CommuteOverviewResponse;
  onUpdateCommute: (updated: CommuteOverviewResponse) => void;
  onNavigate: (tab: NavTab) => void;
}

export function CommuteRoutinesPage({
  station,
  commute,
  onUpdateCommute,
  onNavigate,
}: CommuteRoutinesPageProps) {
  const handleWindowChange = async (windowKey: string) => {
    const res = await api.getCommute(station.id, windowKey);
    onUpdateCommute(res);
  };

  const handleSwap = async () => {
    const res = await api.swapCommuteEndpoints(station.id);
    onUpdateCommute(res);
  };

  const handleLockRoute = async (routeId: string) => {
    const res = await api.lockRoute(routeId, station.id);
    onUpdateCommute(res);
  };

  const handleToggleBundle = async () => {
    const res = await api.toggleErrandBundle(station.id);
    onUpdateCommute(res);
  };

  const handleToggleHabit = async (habitId: string) => {
    const res = await api.toggleHabit(habitId, station.id);
    onUpdateCommute(res);
  };

  const completedHabits = commute.habits.filter((h) => h.completed).length;

  return (
    <div className="flex flex-col w-full">
      {/* Breadcrumb Sub-bar */}
      <section className="w-full px-4 lg:px-8 pt-4 pb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-on-surface-variant">
          <button
            type="button"
            onClick={() => onNavigate('live-aqi-and-diagnostics')}
            className="hover:text-primary font-medium cursor-pointer"
          >
            AeroGuide Hub
          </button>
          <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
          <span className="text-on-surface font-semibold">Sustainable Commute &amp; Routines</span>
          <span className="bg-primary-fixed/60 text-on-primary-fixed-variant px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ml-1">
            Component 4
          </span>
        </div>
        <div className="flex items-center gap-2 text-on-surface-variant">
          <span className="inline-block w-2 h-2 rounded-full bg-secondary animate-pulse" />
          <span>
            Boundary Layer:{' '}
            <strong className="text-on-surface">
              {station.meteorology.boundaryHeightMeters} m ({station.meteorology.boundaryNote})
            </strong>
          </span>
          <span className="text-outline">|</span>
          <span>
            Active Target: <strong className="text-primary">PM2.5 &amp; NO₂ Containment</strong>
          </span>
        </div>
      </section>

      {/* Top Impact Metrics */}
      <section className="w-full px-4 lg:px-8 py-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Prevention Impact Hero (8 Cols) */}
          <div className="lg:col-span-8 bg-surface-container-low rounded-xl p-6 flex flex-col justify-between shadow-sm relative overflow-hidden">
            <div className="absolute -right-16 -top-16 w-56 h-56 bg-primary-container/10 rounded-full blur-3xl pointer-events-none" />
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[18px]">verified_user</span>
                  </span>
                  <span className="text-xs font-bold text-primary tracking-wide uppercase">
                    Today&apos;s Prevention &amp; Personal Exposure Impact
                  </span>
                </div>
                <span className="text-[11px] text-outline">
                  Synced with {station.name} Telemetry
                </span>
              </div>
              <p className="font-display text-2xl lg:text-3xl font-bold text-on-surface tracking-tight leading-tight mb-5">
                You spared your respiratory tract{' '}
                <span className="text-primary underline decoration-secondary-container decoration-4 underline-offset-4 tnum">
                  {commute.dirtyAirBypassedMin} mins of polluted air
                </span>{' '}
                while cutting city emissions.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-surface-container-lowest/90 rounded-lg p-3.5 flex flex-col shadow-sm">
                <div className="flex items-center justify-between text-outline text-[11px] font-bold mb-1">
                  <span>CO₂ AVOIDED</span>
                  <span className="material-symbols-outlined text-secondary text-[18px]">co2</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-4xl font-extrabold text-on-surface tnum">
                    {commute.totalCo2AvoidedKg}
                  </span>
                  <span className="text-xs text-primary font-bold">kg</span>
                </div>
                <span className="text-outline text-[11px] mt-1">
                  Equiv. to {(commute.totalCo2AvoidedKg * 4).toFixed(1)} km EV offset
                </span>
              </div>

              <div className="bg-surface-container-lowest/90 rounded-lg p-3.5 flex flex-col shadow-sm">
                <div className="flex items-center justify-between text-outline text-[11px] font-bold mb-1">
                  <span>NOₓ SPARED</span>
                  <span className="material-symbols-outlined text-tertiary text-[18px]">air</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-4xl font-extrabold text-primary-container tnum">
                    {commute.totalNoxSparedG}
                  </span>
                  <span className="text-xs text-primary font-bold">g</span>
                </div>
                <span className="text-outline text-[11px] mt-1">
                  Ground-level lung irritant stopped
                </span>
              </div>

              <div className="bg-surface-container-lowest/90 rounded-lg p-3.5 flex flex-col shadow-sm">
                <div className="flex items-center justify-between text-outline text-[11px] font-bold mb-1">
                  <span>DIRTY AIR BYPASSED</span>
                  <span className="material-symbols-outlined text-error text-[18px]">
                    timer_off
                  </span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-4xl font-extrabold text-primary tnum">
                    {commute.dirtyAirBypassedMin}
                  </span>
                  <span className="text-xs text-primary font-bold">min</span>
                </div>
                <span className="text-outline text-[11px] mt-1">
                  Bypassed arterial choke clusters
                </span>
              </div>
            </div>
          </div>

          {/* Sustainability Badge & Streak Card (4 Cols) */}
          <div className="lg:col-span-4 bg-gradient-to-br from-surface-container to-surface-container-high rounded-xl p-6 flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-on-surface-variant font-bold uppercase tracking-wider">
                Cumulative Status
              </span>
              <span className="bg-surface-container-lowest text-primary text-[11px] px-2.5 py-1 rounded-full shadow-sm font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">military_tech</span> Tier 2
              </span>
            </div>

            <div className="my-4 flex items-center gap-4">
              <div className="relative shrink-0 flex items-center justify-center">
                <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    className="text-surface-container-highest"
                    cx="50"
                    cy="50"
                    fill="none"
                    r="42"
                    stroke="currentColor"
                    strokeWidth="8"
                  />
                  <circle
                    className="text-primary-container"
                    cx="50"
                    cy="50"
                    fill="none"
                    r="42"
                    stroke="currentColor"
                    strokeDasharray="264"
                    strokeDashoffset={264 * (1 - commute.tierProgressPercent / 100)}
                    strokeLinecap="round"
                    strokeWidth="8"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="material-symbols-outlined text-primary text-[26px]">eco</span>
                  <span className="text-xs text-on-surface font-bold tnum">
                    {commute.tierProgressPercent}%
                  </span>
                </div>
              </div>
              <div>
                <h4 className="font-display text-lg font-bold text-on-surface">
                  Clean Air Champion
                </h4>
                <p className="text-xs text-on-surface-variant mt-1">
                  {commute.monthlyCo2Kg} kg CO₂ prevented this month. Only{' '}
                  {Math.max(1, 100 - commute.monthlyCo2Kg)} kg to Tier 1 Patron.
                </p>
              </div>
            </div>

            <div className="bg-surface-container-lowest/80 rounded-lg p-3 flex items-center justify-between">
              <div>
                <span className="text-outline text-[10px] font-bold block">
                  CURRENT ROUTINE STREAK
                </span>
                <span className="text-sm font-bold text-on-surface tnum">
                  {commute.routineStreakDays} Consecutive Days
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-secondary font-bold">
                +320 XP <span className="material-symbols-outlined text-[16px]">trending_up</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Smart Commute & Errand Optimizer */}
      <section className="w-full px-4 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-4 gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span className="text-[11px] uppercase tracking-wider text-primary font-bold">
                GenAI Commute Optimizer
              </span>
            </div>
            <h3 className="font-display text-2xl font-bold text-on-surface tracking-tight">
              Active Telemetry Route Intelligence
            </h3>
            <p className="text-xs text-on-surface-variant">
              Balancing particulate inhalation hazards, transit speed, and carbon footprint.
            </p>
          </div>

          <div className="flex items-center bg-surface-container-low p-1 rounded-full text-xs shadow-sm self-start md:self-auto">
            {(
              [
                ['morning', 'Morning Rush (08:30)'],
                ['evening', 'Evening Return (18:00)'],
                ['offpeak', 'Off-Peak Flex'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => handleWindowChange(key)}
                className={`px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                  commute.departureWindow === key
                    ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Origin / Destination Bar */}
        <div className="w-full bg-surface-container-lowest rounded-xl p-4 shadow-sm mb-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5 flex items-center gap-2.5 bg-surface-container-low px-3 py-2 rounded-lg">
              <span className="material-symbols-outlined text-primary text-[20px]">trip_origin</span>
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-[10px] font-bold text-outline">ORIGIN CORRIDOR</span>
                <span className="text-xs font-semibold text-on-surface truncate">
                  {commute.origin}
                </span>
              </div>
            </div>
            <div className="md:col-span-1 flex items-center justify-center">
              <button
                type="button"
                onClick={handleSwap}
                title="Invert Direction"
                className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">swap_horiz</span>
              </button>
            </div>
            <div className="md:col-span-6 flex items-center gap-2.5 bg-surface-container-low px-3 py-2 rounded-lg">
              <span className="material-symbols-outlined text-secondary text-[20px]">pin_drop</span>
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-[10px] font-bold text-outline">DESTINATION HUB</span>
                <span className="text-xs font-semibold text-on-surface truncate">
                  {commute.destination}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Way Comparative Route Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {commute.routes.map((route) => {
            const isErr = route.severity === 'error';
            const isPrimary = route.severity === 'primary';
            const badgeStyle = isPrimary
              ? 'bg-primary text-on-primary'
              : isErr
                ? 'bg-error-container text-on-error-container'
                : 'bg-surface-container-highest text-primary';

            return (
              <div
                key={route.id}
                className={`bg-surface-container-lowest rounded-xl p-5 flex flex-col justify-between relative overflow-hidden ${
                  route.locked ? 'ring-2 ring-primary shadow-md' : 'shadow-sm'
                }`}
              >
                <div className="absolute top-0 right-0">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] px-3 py-1 rounded-bl-xl font-bold tracking-wide ${badgeStyle}`}
                  >
                    {route.badgeText}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-2.5 mb-3 pr-24">
                    <span className="p-2 rounded-full bg-primary-fixed text-on-primary-fixed-variant">
                      <span className="material-symbols-outlined text-[20px]">{route.icon}</span>
                    </span>
                    <div>
                      <h4 className="font-display text-base font-bold text-on-surface">
                        {route.name}
                      </h4>
                      <span className="text-[11px] text-outline">{route.subtitle}</span>
                    </div>
                  </div>

                  <div className="bg-surface-container-low rounded-lg p-3 my-3 space-y-2.5">
                    <div>
                      <span className="text-[10px] text-outline uppercase font-bold block">
                        WHAT (Inhalation Diagnostic)
                      </span>
                      <div className="flex items-center justify-between mt-1">
                        <span
                          className={`font-display text-base font-bold tnum ${
                            isErr ? 'text-error' : isPrimary ? 'text-primary' : 'text-secondary'
                          }`}
                        >
                          {route.whatDiagnostic}
                        </span>
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                            isErr
                              ? 'bg-error-container text-on-error-container'
                              : 'bg-secondary-container text-on-secondary-container'
                          }`}
                        >
                          {route.exposureComparison}
                        </span>
                      </div>
                    </div>

                    <div className="bg-surface-container-lowest/70 rounded p-2.5">
                      <span className="text-[10px] text-outline uppercase font-bold block">
                        HOW (Execution)
                      </span>
                      <p className="text-xs text-on-surface mt-0.5 leading-relaxed">
                        {route.howProtocol}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] text-primary uppercase font-bold block">
                        WHY (Scientific Justification)
                      </span>
                      <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                        {route.whyJustification}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center py-2.5 bg-surface-container-high/40 rounded-lg">
                    <div>
                      <span className="text-outline text-[10px] font-bold block">TRAVEL TIME</span>
                      <span className="font-display text-base font-bold text-on-surface tnum">
                        {route.travelMinutes} <span className="text-[11px] font-normal">min</span>
                      </span>
                    </div>
                    <div>
                      <span className="text-outline text-[10px] font-bold block">EMISSIONS</span>
                      <span className="font-display text-base font-bold text-primary tnum">
                        {route.emissionsKg} <span className="text-[11px] font-normal">kg</span>
                      </span>
                    </div>
                    <div>
                      <span className="text-outline text-[10px] font-bold block">
                        {route.metricLabel}
                      </span>
                      <span className="font-display text-base font-bold text-secondary">
                        {route.metricValue}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleLockRoute(route.id)}
                  className={`w-full mt-4 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    route.locked
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  <span className="material-symbols-outlined text-[17px]">
                    {route.locked ? 'check_circle' : 'navigation'}
                  </span>
                  {route.locked ? 'Route Locked for Today' : 'Select & Lock Route'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Cold-Start Errand Batching Assistant */}
        <div className="mt-5 bg-gradient-to-r from-surface-container-low via-surface-container to-surface-container-low rounded-xl p-5 shadow-sm">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-primary-container text-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">alt_route</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-display text-base font-bold text-on-surface">
                    Cold-Start Errand Batching Assistant
                  </h4>
                  <span className="bg-primary text-on-primary text-[10px] px-2 py-0.5 rounded font-bold uppercase">
                    AI Suggestion
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant mt-1">
                  Vehicles emit over 60% of total trip pollutants during the first 5 minutes before
                  the catalytic converter warms to 300°C.
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] font-semibold">
                  <span className="bg-surface-container-lowest px-2.5 py-1 rounded-full">
                    1. Pharmacy Pickup
                  </span>
                  <span className="text-outline">→</span>
                  <span className="bg-surface-container-lowest px-2.5 py-1 rounded-full">
                    2. Organic Grocery Coop
                  </span>
                  <span className="text-outline">→</span>
                  <span className="bg-surface-container-lowest px-2.5 py-1 rounded-full">
                    3. Dry Clean Drop-off
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right hidden sm:block">
                <span className="font-display text-2xl font-extrabold text-primary tnum">38%</span>
                <span className="text-outline text-[11px] block">Cold-start emissions saved</span>
              </div>
              <button
                type="button"
                onClick={handleToggleBundle}
                className={`px-4 py-2.5 rounded-lg text-xs font-bold shadow-sm transition-all cursor-pointer ${
                  commute.errandsBundled
                    ? 'bg-secondary text-on-secondary'
                    : 'bg-primary text-on-primary hover:opacity-95'
                }`}
              >
                {commute.errandsBundled
                  ? 'Bundled into Single Circuit ✓'
                  : 'Bundle into Single Circuit (17:40)'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive SVG Corridor Micro-Climates Vector Overlay */}
      <section className="w-full px-4 lg:px-8 py-3">
        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h4 className="font-display text-base font-bold text-on-surface">
                Route Micro-Climates &amp; Particulate Vector Overlay
              </h4>
              <span className="text-xs text-on-surface-variant">
                Live telemetry along {commute.origin} → {commute.destination}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-primary-container" /> Subway Tunnel
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary-container" /> Green Corridor
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-error" /> Highway Choke Points
              </span>
            </div>
          </div>

          <div className="w-full rounded-xl bg-gradient-to-br from-surface-container-low via-surface-container to-primary-fixed/30 p-4 relative overflow-hidden">
            <svg viewBox="0 0 900 220" className="w-full h-48 lg:h-56">
              {/* Grid lines */}
              <g stroke="rgba(14,116,144,0.12)" strokeWidth="1">
                <line x1="0" y1="55" x2="900" y2="55" />
                <line x1="0" y1="110" x2="900" y2="110" />
                <line x1="0" y1="165" x2="900" y2="165" />
                <line x1="225" y1="0" x2="225" y2="220" />
                <line x1="450" y1="0" x2="450" y2="220" />
                <line x1="675" y1="0" x2="675" y2="220" />
              </g>
              {/* Route B Highway (Red) */}
              <path
                d="M 80 155 Q 320 195 520 150 T 820 120"
                fill="none"
                stroke="#ba1a1a"
                strokeWidth="5"
                strokeDasharray="8 6"
              />
              {/* Route C Greenway (Blue) */}
              <path
                d="M 80 140 Q 260 40 480 65 T 820 105"
                fill="none"
                stroke="#5bb8fe"
                strokeWidth="5"
              />
              {/* Route A Metro Tunnel (Deep Teal) */}
              <path
                d="M 80 148 L 450 112 L 820 112"
                fill="none"
                stroke="#0e7490"
                strokeWidth="6"
              />
              {/* Origin / Hub / Destination nodes */}
              <circle cx="80" cy="148" r="10" fill="#005a71" />
              <text x="80" y="182" textAnchor="middle" className="fill-on-surface text-[11px] font-bold">
                Origin Corridor
              </text>
              <circle cx="450" cy="112" r="9" fill="#006398" />
              <text x="450" y="96" textAnchor="middle" className="fill-primary text-[11px] font-bold">
                Subterranean AQI {commute.routes[0]?.routeAqi ?? 65}
              </text>
              <circle cx="520" cy="152" r="8" fill="#ba1a1a" />
              <text x="520" y="176" textAnchor="middle" className="fill-error text-[11px] font-bold">
                Flyover Choke (AQI {commute.routes[1]?.routeAqi ?? 210})
              </text>
              <circle cx="820" cy="112" r="10" fill="#006398" />
              <text x="820" y="144" textAnchor="middle" className="fill-on-surface text-[11px] font-bold">
                Destination Hub
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* Section 3: Daily Green Habit Checklist */}
      <section className="w-full px-4 lg:px-8 py-4 pb-8">
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">checklist</span>
                <h3 className="font-display text-xl font-bold text-on-surface">
                  Daily Green Habit Checklist
                </h3>
              </div>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Tailored to today&apos;s dominant pollutants at {station.name} (PM2.5{' '}
                {station.pollutants[0]?.value} µg/m³ &amp; NO₂ {station.pollutants[2]?.value} ppb)
              </p>
            </div>
            <span className="text-xs text-primary font-bold bg-primary-fixed/50 px-3 py-1 rounded-full tnum">
              {completedHabits} of {commute.habits.length} Complete
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {commute.habits.map((habit) => (
              <label
                key={habit.id}
                className={`p-3.5 rounded-lg flex items-start gap-3 cursor-pointer transition-colors ${
                  habit.completed
                    ? 'bg-surface-container-low'
                    : 'bg-surface-container-lowest border border-outline-variant/40 hover:bg-surface-container-low/60'
                }`}
              >
                <input
                  type="checkbox"
                  checked={habit.completed}
                  onChange={() => handleToggleHabit(habit.id)}
                  className="mt-1 w-4 h-4 accent-primary cursor-pointer"
                />
                <div className="flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-xs font-bold ${
                        habit.completed ? 'line-through text-outline' : 'text-on-surface'
                      }`}
                    >
                      {habit.title}
                    </span>
                    <span className="text-[11px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded shrink-0">
                      {habit.impactBadge}
                    </span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant mt-1 leading-relaxed">
                    {habit.justification}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
