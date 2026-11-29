import { useState } from 'react';
import { api } from '../api';
import type { CommunityOverviewResponse } from '../types';

interface CommunityActionPageProps {
  stationId: string;
  community: CommunityOverviewResponse;
  onUpdateCommunity: (updated: CommunityOverviewResponse) => void;
}

export function CommunityActionPage({
  stationId,
  community,
  onUpdateCommunity,
}: CommunityActionPageProps) {
  const [category, setCategory] = useState('Open Biomass Burning');
  const [wardName, setWardName] = useState('Hauz Khas Ward 12');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const progressPct = Math.min(
    100,
    Math.round((community.collectiveCo2SavedKg / community.collectiveGoalKg) * 100)
  );

  const handleToggleChallenge = async () => {
    const res = await api.toggleChallengeJoin(stationId);
    onUpdateCommunity(res);
  };

  const handleSubmitIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.submitIncident(stationId, {
        category,
        wardName,
        description,
      });
      onUpdateCommunity(res);
      setDescription('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full px-4 lg:px-8 py-6 flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
            Community Advocates &amp; RWA Micro-Planning
          </span>
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-on-surface mt-0.5">
            Ward Air Quality &amp; Collective Action Hub
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Compare neighborhood pollution drivers, join local RWA Clean Air Challenges, and report
            hyper-local emission incidents.
          </p>
        </div>
        <div className="bg-surface-container-lowest px-4 py-2 rounded-full shadow-sm text-xs font-semibold text-primary">
          {community.wardCollectiveName}
        </div>
      </div>

      {/* Ward Comparison Dashboard */}
      <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm">
        <h3 className="font-display text-lg font-bold text-on-surface mb-4">
          Neighborhood &amp; Ward Disaggregation Comparison
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {community.wardComparisons.map((ward) => {
            const isSevere = ward.aqi >= 150;
            return (
              <div key={ward.wardName} className="p-4 rounded-xl bg-surface-container-low">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold text-on-surface">{ward.wardName}</span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full tnum ${
                      isSevere
                        ? 'bg-error-container text-on-error-container'
                        : 'bg-primary/10 text-primary'
                    }`}
                  >
                    AQI {ward.aqi}
                  </span>
                </div>
                <span className="text-[11px] text-outline block mb-3">{ward.zoneType}</span>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">PM2.5</span>
                    <strong className="tnum">{ward.pm25} µg/m³</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Tree Canopy</span>
                    <strong className="text-primary tnum">{ward.canopyPercent}%</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Weekly Saved</span>
                    <strong className="text-secondary tnum">{ward.weeklyCo2SavedKg} kg CO₂</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Collective Leaderboard & Challenge + Incident Micro-Report */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Collective Progress + Leaderboard (6 Cols) */}
        <div className="lg:col-span-6 bg-surface-container-low rounded-xl p-6 shadow-sm flex flex-col gap-5">
          <div className="bg-surface-container-lowest rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold text-outline uppercase">
                Ward Collective Impact
              </span>
              <span className="text-xs text-primary font-bold">This Week</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-4xl font-extrabold text-on-surface tnum">
                {community.collectiveCo2SavedKg.toLocaleString()}
              </span>
              <span className="font-display text-lg text-primary font-bold">kg CO₂ avoided</span>
            </div>
            <p className="text-xs text-on-surface-variant mt-1">
              {community.activeParticipants} participating residents cutting vehicular &amp; biomass
              particulates.
            </p>
            <div className="w-full bg-surface-container-high rounded-full h-2.5 mt-3 overflow-hidden">
              <div className="bg-primary h-2.5 rounded-full" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="flex justify-between items-center text-[11px] text-outline mt-1 tnum">
              <span>Goal: {community.collectiveGoalKg.toLocaleString()} kg</span>
              <span className="font-bold text-on-surface">{progressPct}% reached</span>
            </div>
          </div>

          <div className="bg-gradient-to-r from-primary-container to-secondary rounded-xl p-5 text-on-primary shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <span className="bg-on-primary/20 text-on-primary text-[10px] px-2 py-0.5 rounded font-bold uppercase">
                  RWA Active Challenge
                </span>
                <h4 className="font-display text-lg font-bold mt-1.5">
                  {community.activeChallengeTitle}
                </h4>
              </div>
              <span className="material-symbols-outlined text-[24px]">workspace_premium</span>
            </div>
            <p className="text-xs text-on-primary-container mt-2 leading-relaxed">
              {community.activeChallengeSummary}
            </p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-semibold">Ward 12 leads by +210 kg</span>
              <button
                type="button"
                onClick={handleToggleChallenge}
                className="bg-surface-container-lowest text-primary text-xs px-4 py-1.5 rounded-full font-bold shadow-xs hover:bg-surface-bright transition-colors cursor-pointer"
              >
                {community.challengeJoined ? 'Joined Challenge ✓' : 'Join Challenge'}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[11px] text-outline uppercase font-bold block">
              Top Eco-Commuters
            </span>
            {community.leaderboard.map((entry) => (
              <div
                key={entry.name}
                className={`flex items-center justify-between p-3 rounded-lg bg-surface-container-lowest shadow-xs ${
                  entry.isCurrentUser ? 'ring-1 ring-primary' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                      entry.rank === 1
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {entry.rank}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs font-bold flex items-center justify-center">
                    {entry.initials}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-on-surface block">{entry.name}</span>
                    <span className="text-[11px] text-outline">{entry.role}</span>
                  </div>
                </div>
                <span className="text-xs text-primary font-bold tnum">
                  {entry.co2AvoidedKg} kg avoided
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Citizen Micro-Report Form & Live Feed (6 Cols) */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <form
            onSubmit={handleSubmitIncident}
            className="bg-surface-container-lowest rounded-xl p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-full bg-secondary-container text-on-secondary-container">
                <span className="material-symbols-outlined text-[22px]">campaign</span>
              </span>
              <div>
                <h4 className="font-display text-lg font-bold text-on-surface">
                  Report Local Emission Incident
                </h4>
                <p className="text-xs text-on-surface-variant">
                  Dispatch geotagged alerts to the RWA &amp; Ward Environmental Flying Squad.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Incident Type</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg bg-surface-container-low px-3 py-2 text-on-surface font-medium"
                >
                  <option>Open Biomass Burning</option>
                  <option>Unshielded Construction Dust</option>
                  <option>Heavy Vehicle Idling Cluster</option>
                  <option>Industrial Smoke Plume</option>
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Ward / Street Location</label>
                <input
                  value={wardName}
                  onChange={(e) => setWardName(e.target.value)}
                  className="w-full rounded-lg bg-surface-container-low px-3 py-2 text-on-surface font-medium"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="font-semibold block mb-1">Observation Details</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe visible smoke, dust source, or idling hotspot..."
                className="w-full rounded-lg bg-surface-container-low px-3 py-2 text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-primary-container text-on-primary text-xs font-bold hover:opacity-95 shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[17px]">send</span>
                {submitting ? 'Submitting...' : 'Submit Micro-Report'}
              </button>
            </div>
          </form>

          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm space-y-3">
            <h4 className="font-display text-base font-bold text-on-surface">
              Live Neighborhood Incident Log
            </h4>
            {community.incidents.map((inc) => {
              const isErr = inc.severity === 'error';
              const isWarn = inc.severity === 'warning';
              return (
                <div key={inc.id} className="p-3.5 rounded-lg bg-surface-container-low space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold ${
                        isErr ? 'text-error' : isWarn ? 'text-warning' : 'text-primary'
                      }`}
                    >
                      {inc.category} · {inc.wardName}
                    </span>
                    <span className="text-[11px] font-semibold bg-surface-container-lowest px-2 py-0.5 rounded-full text-on-surface">
                      {inc.status}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant">{inc.description}</p>
                  <span className="text-[10px] text-outline block">{inc.reportedAgo}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
