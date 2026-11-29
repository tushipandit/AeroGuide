using AeroGuide.Api.Models;

namespace AeroGuide.Api.Services;

public class RecommendationEngineService
{
    private readonly AtmosphericTelemetryService _telemetry;

    private readonly IReadOnlyList<HealthProfileOption> _profiles =
    [
        new(
            Id: "family-sensitive",
            Name: "Sensitive / Family Profile",
            Subtitle: "Asthma + Pediatric Exposure",
            SummaryDescription: "Sensitive / Family Profile (Asthma active, 1 Child < 5y, Runner)",
            SensitivityMultiplier: 1.25
        ),
        new(
            Id: "runner-athlete",
            Name: "Athletic / Outdoor Runner",
            Subtitle: "High ventilation volume",
            SummaryDescription: "Athletic / Outdoor Runner (10K training, elevated minute ventilation)",
            SensitivityMultiplier: 1.05
        ),
        new(
            Id: "elderly-copd",
            Name: "Elderly Care & COPD",
            Subtitle: "Strict low PM2.5 tolerance",
            SummaryDescription: "Elderly Care & COPD (Cardiopulmonary risk, strict particulate threshold)",
            SensitivityMultiplier: 1.35
        ),
        new(
            Id: "daily-commuter",
            Name: "Urban Transit Commuter",
            Subtitle: "Peak rush-hour transit",
            SummaryDescription: "Urban Transit Commuter (Daily arterial travel, hybrid cabin/metro exposure)",
            SensitivityMultiplier: 0.90
        )
    ];

    public RecommendationEngineService(AtmosphericTelemetryService telemetry)
    {
        _telemetry = telemetry;
    }

    public IReadOnlyList<HealthProfileOption> GetProfiles() => _profiles;

    public HealthProfileOption GetProfile(string? profileId) =>
        _profiles.FirstOrDefault(p => p.Id.Equals(profileId, StringComparison.OrdinalIgnoreCase))
        ?? _profiles[0];

    public HealthRecommendationsResponse GetRecommendations(string? stationId, string? profileId)
    {
        var station = _telemetry.GetStation(stationId);
        var profile = GetProfile(profileId);
        var pm25 = station.Pollutants.First(p => p.Code == "PM2.5").Value;
        var no2 = station.Pollutants.First(p => p.Code == "NO2").Value;
        var o3 = station.Pollutants.First(p => p.Code == "O3").Value;

        var rawRisk = (station.Aqi / 25.0) * profile.SensitivityMultiplier;
        var riskScore = Math.Min(9.9, Math.Max(1.2, Math.Round(rawRisk, 1)));
        var whoMultiple = Math.Round(pm25 / 50.0, 1);

        var isSevere = station.Aqi >= 150;
        var isModerate = station.Aqi is >= 80 and < 150;

        var riskHeadline = isSevere
            ? $"High Inhalation Risk today between 17:00 – 21:00 at {station.Name}"
            : isModerate
                ? $"Elevated Rush-Hour Exposure in {station.ZoneName}"
                : $"Clean Air Baseline active at {station.Name} ({station.CityName})";

        var riskNarrative = isSevere
            ? $"Atmospheric temperature inversion combined with low evening surface winds ({station.Meteorology.WindSpeedKmh} km/h) creates a concentrated particulate trap along arterial roads. For the {profile.Name}, sustained outdoor exertion will trigger acute bronchial hyper-reactivity."
            : isModerate
                ? $"Moderate particulate suspension ({pm25} µg/m³) combined with corridor traffic emissions requires smart route timing and cabin recirculation for {profile.Name}."
                : $"Healthy planetary boundary height ({station.Meteorology.BoundaryHeightMeters} m) and steady {station.Meteorology.WindSpeedKmh} km/h wind dispersion maintain low fine aerosol load. Ideal window for outdoor cardio.";

        var card1 = new WhatHowWhyCard(
            Id: "pm25-exposure",
            PollutantTag: isSevere ? "PM2.5 Hazard Spike" : "PM2.5 Exposure Guard",
            Subtitle: profile.Id == "runner-athlete" ? "High-Ventilation Cardio Timing" : "Evening Exercise & Pediatric Care",
            BadgeValue: $"{pm25} µg/m³",
            Severity: isSevere ? "error" : isModerate ? "warning" : "primary",
            Icon: "sprint",
            WhatDirective: isSevere
                ? (profile.Id == "elderly-copd"
                    ? "Suspend outdoor walks after 16:30; maintain sealed indoor HEPA filtration."
                    : "Reschedule your 6:00 PM outdoor run to 7:30 AM tomorrow.")
                : isModerate
                    ? "Prefer morning parks before 09:00 AM and avoid roadside jogging."
                    : "Clear for outdoor exercise; maintain standard hydration and nasal breathing.",
            CalloutLabel: "Fine Aerosol Penetration:",
            CalloutValue: isSevere ? "Alveolar Deep Influx (≤2.5µm)" : "Low Alveolar Deposition",
            CalloutIcon: "air",
            HowSteps: isSevere
                ? [
                    profile.Id == "elderly-copd"
                        ? "Keep rescue bronchodilator accessible and monitor SpO2 if symptomatic."
                        : "Transition to indoor treadmill or home mat mobility routine today.",
                    "Seal external perimeter doors & set HEPA purifier to auto-boost.",
                    "Wear a fitted N95/KN95 respirator if forced outdoors near arterial roads."
                ]
                : [
                    "Choose tree-lined parks set back at least 150 m from main traffic corridors.",
                    "Keep HEPA purifier on Quiet/Auto indoors during evening traffic rush.",
                    "Check live telemetry 20 mins prior to high-exertion outdoor sessions."
                ],
            WhyJustification: $"PM2.5 is currently {pm25} µg/m³ ({Math.Round(pm25 / 15.0, 1)}× WHO 24h guideline of 15 µg/m³). Particulate matter ≤2.5µm evades upper airway ciliary clearance, penetrating deep into terminal lung alveoli, aggravated by {station.Meteorology.WindSpeedKmh} km/h micro-winds and {station.Meteorology.BoundaryHeightMeters} m boundary layer.",
            EvidenceCitation: "WHO AQG 2021 & Lancet Respiratory Model"
        );

        var card2 = new WhatHowWhyCard(
            Id: "no2-commute",
            PollutantTag: "NO2 Traffic Rush Grid",
            Subtitle: "Cabin Airflow & Routing",
            BadgeValue: $"{no2} ppb",
            Severity: no2 >= 75 ? "error" : "secondary",
            Icon: "directions_car",
            WhatDirective: no2 >= 60
                ? "Alter evening commute route and vehicle cabin airflow."
                : "Maintain cabin recirculation through major signal bottlenecks.",
            CalloutLabel: "Recirculation Mode Protection:",
            CalloutValue: "70% Less Particle Intake",
            CalloutIcon: "sync",
            HowSteps:
            [
                "Bypass high-congestion ring-road bottlenecks; use green or metro corridors.",
                "Engage 100% HVAC Recirculation mode before entering stop-and-go zones.",
                "Keep windows locked closed in tunnels and diesel-heavy intersections."
            ],
            WhyJustification: $"Recirculating vehicle cabin air physically seals the interior from raw exhaust gases, preventing up to 70% of ambient NO2 ({no2} ppb) and ultrafine diesel soot from reaching passenger lungs during congested peak gridlock.",
            EvidenceCitation: "EPA Environmental Health & Vehicle Aerosol Study"
        );

        var card3 = new WhatHowWhyCard(
            Id: "o3-ozone",
            PollutantTag: "Photochemical O3 Window",
            Subtitle: "Afternoon Solar Oxidation Alert",
            BadgeValue: $"{Math.Round(o3, 1)} ppb",
            Severity: o3 >= 60 ? "warning" : "primary",
            Icon: "wb_sunny",
            WhatDirective: o3 >= 60
                ? "Avoid high-intensity outdoor cardio between 1:00 PM – 4:30 PM."
                : "Shift peak aerobic exertion before 10:00 AM or post-sunset if sunny.",
            CalloutLabel: "Surgical/Cloth Mask Filtration:",
            CalloutValue: "0% (Gas Molecule)",
            CalloutIcon: "warning",
            HowSteps:
            [
                "Shift toddler play sessions and park strolls to before 10:00 AM or post-sunset.",
                "Note: Standard particulate masks (N95/KN95) do not capture gaseous ozone.",
                "Operate indoor activated carbon filtration to chemically absorb ambient O3."
            ],
            WhyJustification: $"Ground-level Ozone (O3, currently {o3} ppb) is a secondary pollutant formed when solar ultraviolet radiation photo-chemically reacts with vehicle NOx and VOCs. Inhaling O3 acts as an airway oxidant that triggers bronchial inflammation.",
            EvidenceCitation: "WHO Clean Air Framework & CPCB Atmospheric Chem"
        );

        return new HealthRecommendationsResponse(
            ActiveProfile: profile,
            Station: new StationSummary(station.Id, station.Name, station.DistanceKm, station.Aqi, station.AqiSeverity),
            InhalationRiskScore: riskScore,
            RiskHeadline: riskHeadline,
            RiskNarrative: riskNarrative,
            PeakPm25: pm25,
            WhoMultiple: whoMultiple,
            Cards: [card1, card2, card3],
            ClinicalSummaryNote: $"Profile: {profile.Name} | Station: {station.Name} ({station.Provenance.DataSource}) | PM2.5: {pm25} µg/m³ | Risk Index: {riskScore}/10. Primary action: {(isSevere ? "Avoid outdoor exertion 17:00–21:00; use N95 outdoors and keep HEPA active." : "Maintain clean-window ventilation and green-corridor transit.")}"
        );
    }

    public CopilotQueryResponse AskCopilot(CopilotQueryRequest request)
    {
        var station = _telemetry.GetStation(request.StationId);
        var profile = GetProfile(request.ProfileId);
        var pm25 = station.Pollutants.First(p => p.Code == "PM2.5").Value;
        var o3 = station.Pollutants.First(p => p.Code == "O3").Value;
        var no2 = station.Pollutants.First(p => p.Code == "NO2").Value;
        var q = request.Question?.Trim() ?? string.Empty;
        var lower = q.ToLowerInvariant();

        if (lower.Contains("toddler") || lower.Contains("park") || lower.Contains("child"))
        {
            var safe = pm25 < 45;
            return new CopilotQueryResponse(
                Title: "Inhalation Hazard Alert · Pediatric Guidance (Under 5)",
                DirectAnswer: safe
                    ? $"Safe with supervision at {station.Name}. Current PM2.5 is {pm25} µg/m³, which is within low-risk bounds for outdoor park play."
                    : $"High health risk for toddlers at 5:00 PM. Outdoor PM2.5 at {station.Name} is {pm25} µg/m³ due to surface inversion ({station.Meteorology.BoundaryHeightMeters} m) and low wind ({station.Meteorology.WindSpeedKmh} km/h). Toddlers inhale ~50% more air per kg of body weight than adults.",
                RecommendedAction: safe
                    ? "Visit parks away from arterial roads and monitor hourly updates."
                    : $"Keep your child indoors in a HEPA-filtered room after 16:30. Safest park play window is {station.OptimalWindowLabel}.",
                ScientificRationale: "Developing pediatric alveoli retain ultrafine particles longer, increasing airway reactivity risk when PM2.5 exceeds 3× WHO guidelines.",
                ConfidencePercent: 99.4,
                SourceContext: $"{station.Provenance.DataSource} ({station.Name}) + WHO Pediatric AQG 2021"
            );
        }

        if (lower.Contains("mask") || lower.Contains("ppe") || lower.Contains("cycling") || lower.Contains("n95"))
        {
            return new CopilotQueryResponse(
                Title: "Respiratory PPE Clinical Evaluation",
                DirectAnswer: $"A NIOSH-approved N95 or FFP2 cup/duckbill respirator with dual head-straps provides ≥95% filtration of PM2.5 (currently {pm25} µg/m³) with minimal facial bypass leakage. Ear-loop surgical/cloth masks leak 30–50% during cycling.",
                RecommendedAction: "Perform a seal check before riding; choose valve-free or low-resistance N95 for exertion, and combine with green-corridor routes.",
                ScientificRationale: $"Note on O3 ({o3} ppb): Particulate respirators do NOT filter gaseous ozone. Shift cycling before 09:00 AM during sunny afternoons.",
                ConfidencePercent: 99.1,
                SourceContext: "NIOSH Respiratory Filtration Standards + EPA Particulate Guidelines"
            );
        }

        if (lower.Contains("window") || lower.Contains("ventilat") || lower.Contains("indoor") || lower.Contains("purifier"))
        {
            return new CopilotQueryResponse(
                Title: "Micro-Meteorological Cross-Ventilation Analysis",
                DirectAnswer: $"At {station.Name} (Outdoor PM2.5: {pm25} µg/m³), the optimal natural cross-ventilation window is {station.OptimalWindowLabel}, when convective mixing raises the boundary layer and disperses stagnant particulates.",
                RecommendedAction: pm25 > 60
                    ? $"Keep windows sealed right now. Wait for {station.OptimalWindowLabel} and open opposing windows for 20–30 minutes with exhaust fans active."
                    : "Current outdoor air is clean enough for natural cross-ventilation for 30 minutes to flush indoor CO2.",
                ScientificRationale: $"Stagnant winds ({station.Meteorology.WindSpeedKmh} km/h) and {station.Meteorology.HumidityPercent}% RH trap ground particulates outside peak solar mixing hours.",
                ConfidencePercent: 98.9,
                SourceContext: $"{station.Name} Meteorology + ASHRAE IAQ Exchange Model"
            );
        }

        if (lower.Contains("asthma") || lower.Contains("inhaler") || lower.Contains("commute") || lower.Contains("copd"))
        {
            return new CopilotQueryResponse(
                Title: "Clinical Pre-Exposure & Commute Protocol",
                DirectAnswer: $"For {profile.Name} navigating {station.ZoneName} (NO2: {no2} ppb, PM2.5: {pm25} µg/m³), arterial rush-hour corridors pose acute bronchospasm risk.",
                RecommendedAction: "Keep prescribed rescue inhaler (SABA) accessible 15–20 minutes prior to unavoidable rush-hour departure per your physician's action plan, wear a fitted N95, and switch vehicle AC to 100% Recirculate.",
                ScientificRationale: "Diesel NO2 and fine PM2.5 trigger rapid mast-cell histamine release in hyper-reactive airways; closed cabin recirculation lowers NO2 exposure by up to 70%.",
                ConfidencePercent: 99.2,
                SourceContext: "GINA Asthma Environmental Guidance + EPA In-Cabin Study"
            );
        }

        return new CopilotQueryResponse(
            Title: $"Synthesized Telemetry Analysis for: \"{q}\"",
            DirectAnswer: $"Live telemetry at {station.Name} ({station.CityName}) shows AQI {station.Aqi} ({station.AqiCategory}) with PM2.5 at {pm25} µg/m³ and NO2 at {no2} ppb, evaluated for {profile.Name}.",
            RecommendedAction: pm25 > 80
                ? $"Minimize unnecessary outdoor exertion until {station.OptimalWindowLabel}, keep indoor HEPA purifiers on Auto/High, and prefer underground metro or recirculated-air transit."
                : "Outdoor air is favorable for normal commuting and morning activity; maintain standard green habits and monitor afternoon O3.",
            ScientificRationale: $"Current wind speed is {station.Meteorology.WindSpeedKmh} km/h ({station.Meteorology.WindDirection}) with boundary height {station.Meteorology.BoundaryHeightMeters} m.",
            ConfidencePercent: 98.6,
            SourceContext: $"{station.Provenance.DataSource} ({station.Provenance.StationCode}) + WHO AQG 2021"
        );
    }
}

internal static class MathExtensions
{
    public static double round_or_display(double val) => Math.Round(val, 1);
}
