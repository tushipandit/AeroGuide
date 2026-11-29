import { useState } from 'react';
import { api } from '../api';
import type {
  CopilotQueryResponse,
  HealthProfileOption,
  HealthRecommendationsResponse,
} from '../types';

interface HealthRecommendationsPageProps {
  stationId: string;
  profiles: HealthProfileOption[];
  selectedProfileId: string;
  onSelectProfile: (profileId: string) => void;
  recommendations: HealthRecommendationsResponse;
}

const PROMPT_PILLS = [
  {
    icon: 'child_care',
    color: 'text-primary',
    label: 'Can I take my toddler to the park at 5 PM?',
    question: 'Can I take my toddler to the park at 5 PM today?',
  },
  {
    icon: 'masks',
    color: 'text-secondary',
    label: 'Which mask provides best PM2.5 seal?',
    question: 'Which mask provides the best PM2.5 seal for cycling?',
  },
  {
    icon: 'window',
    color: 'text-tertiary',
    label: 'Clean window for home cross-ventilation?',
    question: 'When is the optimal clean ventilation window for our apartment?',
  },
  {
    icon: 'medical_services',
    color: 'text-error',
    label: 'Asthma inhaler protocol for commute?',
    question: 'What preventative asthma inhaler timing is recommended before travel?',
  },
];

export function HealthRecommendationsPage({
  stationId,
  profiles,
  selectedProfileId,
  onSelectProfile,
  recommendations,
}: HealthRecommendationsPageProps) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotAnswer, setCopilotAnswer] = useState<CopilotQueryResponse | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const runCopilot = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setCopilotLoading(true);
    try {
      const res = await api.askCopilot(stationId, selectedProfileId, trimmed);
      setCopilotAnswer(res);
    } finally {
      setCopilotLoading(false);
    }
  };

  const handleDownloadSummary = () => {
    const text = `AeroGuide Clinical Air Summary\n==============================\n${recommendations.clinicalSummaryNote}\n\nRisk Headline: ${recommendations.riskHeadline}\n\n${recommendations.cards
      .map(
        (c) =>
          `[${c.pollutantTag} - ${c.badgeValue}]\nWHAT: ${c.whatDirective}\nHOW:\n${c.howSteps
            .map((s) => `  - ${s}`)
            .join('\n')}\nWHY: ${c.whyJustification}\nSource: ${c.evidenceCitation}`
      )
      .join('\n\n')}`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AeroGuide-Clinical-Summary-${recommendations.station.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(recommendations.clinicalSummaryNote);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const riskDashOffset = Math.max(
    12,
    Math.round(175.9 * (1 - recommendations.inhalationRiskScore / 10))
  );
  const riskIsHigh = recommendations.inhalationRiskScore >= 6.5;

  return (
    <div className="flex flex-col w-full">
      {/* Top Health Profile Switcher Bar */}
      <section className="w-full px-4 lg:px-8 py-4 bg-gradient-to-r from-surface-container-low via-surface-container to-surface-container-low">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 bg-surface-container-lowest px-4 py-2 rounded-full shadow-sm">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-container text-on-primary">
                <span className="material-symbols-outlined text-[18px]">medical_services</span>
              </span>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] text-outline uppercase tracking-wider font-bold">
                  Active Health Profile
                </span>
                <span className="text-xs font-semibold text-on-surface truncate max-w-xs sm:max-w-md">
                  {recommendations.activeProfile.summaryDescription}
                </span>
              </div>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors text-xs font-semibold cursor-pointer"
              >
                <span>Switch Profile</span>
                <span className="material-symbols-outlined text-[18px]">tune</span>
              </button>

              {profileMenuOpen && (
                <div className="absolute left-0 mt-2 w-72 rounded-xl bg-surface-container-lowest shadow-xl border border-outline-variant/30 p-2 z-40">
                  {profiles.map((p) => {
                    const active = p.id === selectedProfileId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onSelectProfile(p.id);
                          setProfileMenuOpen(false);
                        }}
                        className="w-full text-left p-2.5 rounded-lg hover:bg-surface-container-low transition-colors flex items-center justify-between cursor-pointer"
                      >
                        <div>
                          <p
                            className={`text-xs font-semibold ${
                              active ? 'text-primary' : 'text-on-surface'
                            }`}
                          >
                            {p.name}
                          </p>
                          <p className="text-[11px] text-outline">{p.subtitle}</p>
                        </div>
                        {active && (
                          <span className="material-symbols-outlined text-primary text-[20px]">
                            check_circle
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-lowest text-primary hover:bg-primary hover:text-on-primary shadow-sm transition-all text-xs font-semibold cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]">clinical_notes</span>
              <span>Clinical Air Summary</span>
            </button>
            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-secondary-container text-on-secondary-container hover:opacity-95 shadow-sm transition-all text-xs font-semibold cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]">share</span>
              <span>Doctor / Family Share</span>
            </button>
          </div>
        </div>
      </section>

      {/* Dynamic Inhalation Risk Banner */}
      <section className="w-full px-4 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-xl bg-surface-container-low p-6 relative overflow-hidden shadow-sm">
            <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-secondary-container/20 blur-3xl pointer-events-none" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10">
              <div className="lg:col-span-8 flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                      riskIsHigh
                        ? 'bg-error-container text-on-error-container'
                        : 'bg-primary/15 text-primary'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full mr-1.5 animate-pulse ${
                        riskIsHigh ? 'bg-error' : 'bg-primary'
                      }`}
                    />
                    Dynamic Inhalation Risk Alert
                  </span>
                  <span className="text-[11px] text-outline font-medium">
                    Validated against WHO AQG 2021
                  </span>
                </div>
                <h2 className="font-display text-2xl lg:text-3xl font-bold text-on-surface tracking-tight">
                  {recommendations.riskHeadline}
                </h2>
                <p className="text-sm text-on-surface-variant max-w-3xl leading-relaxed">
                  {recommendations.riskNarrative}
                </p>
              </div>

              <div className="lg:col-span-4 flex items-center justify-start lg:justify-end">
                <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex items-center gap-4 w-full lg:w-auto">
                  <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                    <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                      <circle
                        className="text-surface-container-highest"
                        cx="32"
                        cy="32"
                        fill="none"
                        r="28"
                        stroke="currentColor"
                        strokeWidth="6"
                      />
                      <circle
                        className={riskIsHigh ? 'text-error' : 'text-primary'}
                        cx="32"
                        cy="32"
                        fill="none"
                        r="28"
                        stroke="currentColor"
                        strokeDasharray="175.9"
                        strokeDashoffset={riskDashOffset}
                        strokeLinecap="round"
                        strokeWidth="6"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span
                        className={`text-sm font-bold leading-none tnum ${
                          riskIsHigh ? 'text-error' : 'text-primary'
                        }`}
                      >
                        {recommendations.inhalationRiskScore}
                      </span>
                      <span className="text-[9px] text-outline leading-none mt-0.5">/10 RISK</span>
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] text-outline uppercase font-semibold">
                      Peak PM2.5 Exposure
                    </span>
                    <span className="font-display text-xl font-bold text-on-surface tnum">
                      {recommendations.peakPm25} µg/m³
                    </span>
                    <span
                      className={`text-xs font-medium tnum ${
                        riskIsHigh ? 'text-error' : 'text-primary'
                      }`}
                    >
                      {recommendations.whoMultiple}× WHO 24h Threshold
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Structured What -> How -> Why Prescription Cards */}
      <section className="w-full px-4 lg:px-8 py-2">
        <div className="max-w-7xl mx-auto flex flex-col gap-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  psychology
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  Component 2 Engine · Real-Time Clinical Disaggregation
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold text-on-surface">
                Personalized Prescription &amp; Exposure Interventions
              </h3>
            </div>
            <p className="text-xs text-outline">
              Synthesis of {recommendations.station.name} telemetry + {recommendations.activeProfile.name}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {recommendations.cards.map((card) => {
              const isErr = card.severity === 'error';
              const isWarn = card.severity === 'warning';
              const headerGrad = isErr
                ? 'from-error-container/40'
                : isWarn
                  ? 'from-warning-container/50'
                  : 'from-secondary-container/30';
              const badgeCls = isErr
                ? 'bg-error text-on-error'
                : isWarn
                  ? 'bg-warning-container text-on-warning-container'
                  : 'bg-primary text-on-primary';
              const iconColor = isErr ? 'text-error' : isWarn ? 'text-warning' : 'text-primary';

              return (
                <article
                  key={card.id}
                  className="flex flex-col rounded-xl bg-surface-container-lowest shadow-md overflow-hidden hover:shadow-xl transition-all duration-300"
                >
                  <div className={`p-4 bg-gradient-to-b ${headerGrad} to-transparent flex items-center justify-between`}>
                    <div className="flex items-center gap-2.5">
                      <span className={`p-1.5 rounded-lg bg-surface-container-lowest ${iconColor}`}>
                        <span className="material-symbols-outlined text-[20px]">{card.icon}</span>
                      </span>
                      <div>
                        <span className={`text-[11px] uppercase font-bold tracking-wide ${iconColor}`}>
                          {card.pollutantTag}
                        </span>
                        <p className="text-xs text-on-surface-variant">{card.subtitle}</p>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold tnum ${badgeCls}`}>
                      {card.badgeValue}
                    </span>
                  </div>

                  <div className="p-5 flex flex-col gap-4 flex-1">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-surface-container text-primary text-[10px] uppercase font-bold tracking-wider">
                          What
                        </span>
                        <span className="text-[11px] text-outline">Immediate Directive</span>
                      </div>
                      <p className="font-display text-lg font-bold text-on-surface leading-snug">
                        {card.whatDirective}
                      </p>
                    </div>

                    <div className="p-2.5 rounded-lg bg-surface-container-low flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-on-surface-variant">
                        <span className={`material-symbols-outlined text-[18px] ${iconColor}`}>
                          {card.calloutIcon}
                        </span>
                        <span>{card.calloutLabel}</span>
                      </div>
                      <span className={`font-bold ${iconColor}`}>{card.calloutValue}</span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-surface-container text-secondary text-[10px] uppercase font-bold tracking-wider">
                          How
                        </span>
                        <span className="text-[11px] text-outline">Actionable Protocol</span>
                      </div>
                      <ul className="text-xs text-on-surface-variant flex flex-col gap-1.5">
                        {card.howSteps.map((step) => (
                          <li key={step} className="flex items-start gap-2">
                            <span className="material-symbols-outlined text-primary text-[16px] shrink-0 mt-0.5">
                              check_circle
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-col gap-1.5 bg-surface-container-low p-3.5 rounded-xl mt-auto">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-surface-container-highest text-tertiary text-[10px] uppercase font-bold tracking-wider">
                          Why
                        </span>
                        <span className="text-[11px] text-outline">Scientific Justification</span>
                      </div>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        {card.whyJustification}
                      </p>
                    </div>

                    <div className="pt-1 flex items-center justify-between text-[11px] text-outline">
                      <span className="inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[15px] text-primary">
                          verified
                        </span>
                        {card.evidenceCitation}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* AeroGuide AI Clinical Copilot */}
      <section className="w-full px-4 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-xl bg-surface-container p-6 shadow-md">
            <div className="flex items-center gap-3 mb-2">
              <span className="inline-flex p-2 rounded-xl bg-primary text-on-primary">
                <span className="material-symbols-outlined text-[24px]">smart_toy</span>
              </span>
              <div>
                <h4 className="font-display text-lg font-bold text-on-surface">
                  AeroGuide AI Clinical Copilot
                </h4>
                <p className="text-xs text-on-surface-variant">
                  Real-time RAG synthesis over local CAAQMS telemetry, meteorology &amp; WHO
                  environmental health guidelines
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCopilot(question);
              }}
              className="mt-4 flex flex-col sm:flex-row gap-2.5 items-stretch"
            >
              <div className="relative flex-1 bg-surface-container-lowest rounded-xl shadow-sm flex items-center px-4 py-2.5 focus-within:ring-2 focus-within:ring-primary">
                <span className="material-symbols-outlined text-outline mr-2.5">chat</span>
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask AeroGuide AI anything about your air exposure today..."
                  className="w-full bg-transparent text-sm text-on-surface placeholder:text-outline focus:outline-none"
                />
                {question && (
                  <button
                    type="button"
                    onClick={() => setQuestion('')}
                    className="text-outline hover:text-on-surface cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={copilotLoading}
                className="px-6 py-3 rounded-xl bg-primary text-on-primary hover:bg-primary-container text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60"
              >
                <span>{copilotLoading ? 'Analyzing...' : 'Analyze Exposure'}</span>
                <span className="material-symbols-outlined text-[18px]">send</span>
              </button>
            </form>

            <div className="mt-4 flex flex-col gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-outline">
                Frequent clinical queries for current conditions:
              </span>
              <div className="flex flex-wrap gap-2">
                {PROMPT_PILLS.map((pill) => (
                  <button
                    key={pill.label}
                    type="button"
                    onClick={() => {
                      setQuestion(pill.question);
                      runCopilot(pill.question);
                    }}
                    className="px-3 py-1.5 rounded-full bg-surface-container-lowest text-on-surface hover:bg-primary-container hover:text-on-primary transition-all text-xs font-medium shadow-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className={`material-symbols-outlined text-[16px] ${pill.color}`}>
                      {pill.icon}
                    </span>
                    <span>{pill.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 p-5 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
                  <span className="text-xs font-bold text-primary">
                    {copilotLoading
                      ? 'Synthesizing telemetry + WHO RAG guidelines...'
                      : copilotAnswer?.title ?? 'Synthesized AI Response · Active Context'}
                  </span>
                </div>
                <span className="text-[11px] text-outline">
                  Evidence Confidence: {copilotAnswer?.confidencePercent ?? 99.4}% ·{' '}
                  {copilotAnswer?.sourceContext ?? 'WHO Medical Guideline RAG'}
                </span>
              </div>

              {copilotAnswer ? (
                <div className="text-sm text-on-surface-variant space-y-2 mt-1">
                  <p>
                    <strong className="text-on-surface">Answer:</strong>{' '}
                    {copilotAnswer.directAnswer}
                  </p>
                  <p>
                    <strong className="text-primary">Recommended Action:</strong>{' '}
                    {copilotAnswer.recommendedAction}
                  </p>
                  <p className="text-xs text-outline">{copilotAnswer.scientificRationale}</p>
                </div>
              ) : (
                <div className="text-sm text-on-surface-variant space-y-2 mt-1">
                  <p>
                    <strong className="text-on-surface">
                      Context for {recommendations.activeProfile.name}:
                    </strong>{' '}
                    {recommendations.riskNarrative}
                  </p>
                  <p>
                    <strong className="text-primary">Primary Directive:</strong>{' '}
                    {recommendations.cards[0]?.whatDirective}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Clinical Summary & Share Modal */}
      {shareModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShareModalOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-xl bg-surface-container-lowest shadow-2xl p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-surface-container">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  assignment_turned_in
                </span>
                <h5 className="font-display text-lg font-bold text-on-surface">
                  Clinical Air Exposure Card
                </h5>
              </div>
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
                className="p-1 rounded-full text-outline hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-2 text-xs text-on-surface">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-primary uppercase font-bold tracking-wider">
                    AeroGuide Clinical Telemetry
                  </span>
                  <h6 className="text-sm font-bold">{recommendations.activeProfile.name}</h6>
                </div>
                <span className="px-2 py-0.5 rounded bg-error-container text-on-error-container font-semibold">
                  Risk {recommendations.inhalationRiskScore}/10
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <div>
                  <span className="text-outline">Station:</span> {recommendations.station.name}
                </div>
                <div>
                  <span className="text-outline">Peak PM2.5:</span> {recommendations.peakPm25}{' '}
                  µg/m³
                </div>
              </div>
              <p className="mt-2 pt-2 border-t border-surface-container-high text-on-surface-variant leading-relaxed">
                {recommendations.clinicalSummaryNote}
              </p>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {copiedSummary ? 'check' : 'content_copy'}
                </span>
                {copiedSummary ? 'Copied!' : 'Copy Clinical Note'}
              </button>
              <button
                type="button"
                onClick={handleDownloadSummary}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary-container text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">download</span>
                Download Report (.txt)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
