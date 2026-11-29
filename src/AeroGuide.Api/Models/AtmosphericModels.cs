namespace AeroGuide.Api.Models;

public record PollutantReading(
    string Code,
    string Name,
    string Subtitle,
    double Value,
    string Unit,
    double WhoLimit,
    string Status,
    string Severity,
    double PercentOfMax,
    string SourceAttribution,
    bool IsKeyDriver = false
);

public record HourlyForecastPoint(
    string TimeLabel,
    string PhaseLabel,
    int PredictedAqi,
    double PredictedPm25,
    double WindSpeedKmh,
    bool IsOptimalWindow,
    string Band
);

public record MeteorologySnapshot(
    double WindSpeedKmh,
    string WindDirection,
    int HumidityPercent,
    string HumidityNote,
    int BoundaryHeightMeters,
    string BoundaryNote,
    double TemperatureC
);

public record StationProvenance(
    string DataSource,
    string StationCode,
    string StationName,
    double DistanceKm,
    string UpdatedAgoLabel,
    string TimestampUtc,
    double CalibrationConfidence,
    string SyncStatus
);

public record WardContextProfile(
    string ZoneType,
    string Description,
    int CanopyCoverPercent,
    string GreenInterventionTitle,
    string GreenInterventionImpact,
    int MicroNodesOnline,
    string MeshStatus
);

public record StationTelemetry(
    string Id,
    string CityId,
    string CityName,
    string ZoneId,
    string ZoneName,
    string ZoneCategory,
    string Name,
    double DistanceKm,
    int Aqi,
    string AqiCategory,
    string AqiSeverity,
    string SummaryAdvisories,
    string OptimalWindowLabel,
    StationProvenance Provenance,
    MeteorologySnapshot Meteorology,
    IReadOnlyList<PollutantReading> Pollutants,
    IReadOnlyList<HourlyForecastPoint> HourlyForecast,
    WardContextProfile WardContext
);

public record ZoneOption(
    string Id,
    string Name,
    string Category,
    IReadOnlyList<StationSummary> Stations
);

public record StationSummary(
    string Id,
    string Name,
    double DistanceKm,
    int Aqi,
    string AqiSeverity
);

public record CityDirectoryItem(
    string Id,
    string Name,
    string Region,
    IReadOnlyList<ZoneOption> Zones
);

public record HealthProfileOption(
    string Id,
    string Name,
    string Subtitle,
    string SummaryDescription,
    double SensitivityMultiplier
);

public record WhatHowWhyCard(
    string Id,
    string PollutantTag,
    string Subtitle,
    string BadgeValue,
    string Severity,
    string Icon,
    string WhatDirective,
    string CalloutLabel,
    string CalloutValue,
    string CalloutIcon,
    IReadOnlyList<string> HowSteps,
    string WhyJustification,
    string EvidenceCitation
);

public record HealthRecommendationsResponse(
    HealthProfileOption ActiveProfile,
    StationSummary Station,
    double InhalationRiskScore,
    string RiskHeadline,
    string RiskNarrative,
    double PeakPm25,
    double WhoMultiple,
    IReadOnlyList<WhatHowWhyCard> Cards,
    string ClinicalSummaryNote
);

public record CopilotQueryRequest(
    string StationId,
    string ProfileId,
    string Question
);

public record CopilotQueryResponse(
    string Title,
    string DirectAnswer,
    string RecommendedAction,
    string ScientificRationale,
    double ConfidencePercent,
    string SourceContext
);

public record VentilationWindowSegment(
    string TimeRange,
    string Label,
    string Status,
    string Severity,
    double WidthPercent,
    string TooltipDetail
);

public record VentilationPhaseCard(
    string TimeRange,
    string Badge,
    string Title,
    string Description,
    string FooterNote,
    string Severity
);

public record RoomNode(
    string Id,
    string Name,
    string Icon,
    double Pm25,
    int Co2Ppm,
    double VocPpm,
    double TempC,
    int HumidityPercent,
    string Status,
    string Severity,
    string DeviceLabel,
    bool DeviceActive,
    string ModeLabel,
    double AcousticDb
);

public record IaqChecklistItem(
    string Id,
    string Title,
    string ImpactTag,
    string Severity,
    string Description,
    bool Completed
);

public record IaqOverviewResponse(
    string StationId,
    string StationName,
    int OutdoorAqi,
    double OutdoorPm25,
    int IndoorIaqScore,
    double IndoorPm25,
    string IndoorCategory,
    double PurificationDeltaPercent,
    string CurrentWindowDirective,
    bool WindowsShouldStayClosed,
    string NextSafeWindow,
    string BaselineRoomSummary,
    IReadOnlyList<VentilationWindowSegment> VentilationSegments,
    IReadOnlyList<VentilationPhaseCard> VentilationCards,
    IReadOnlyList<RoomNode> Rooms,
    IReadOnlyList<IaqChecklistItem> Checklist,
    int FilterRemainingPercent,
    int FilterDaysRemaining
);

public record IaqEstimateRequest(
    string StationId,
    int RoomAreaSqFt,
    string WindowStatus,      // "sealed" | "cracked" | "open"
    string VentilationType,   // "closed_hvac" | "natural" | "exhaust_only"
    string PurifierSpeed,     // "off" | "low" | "auto_high" | "turbo"
    bool CookingActive,
    bool IncenseOrCandle
);

public record IaqEstimateResponse(
    int EstimatedIaqScore,
    double EstimatedIndoorPm25,
    string Category,
    string Severity,
    double PurificationDeltaPercent,
    string WhatDirective,
    string HowGuidance,
    string WhyScience
);

public record CreateRoomRequest(
    string Name,
    string Icon,
    double Pm25,
    int Co2Ppm
);

public record CommuteRouteOption(
    string Id,
    string Name,
    string Subtitle,
    string Icon,
    string BadgeText,
    bool Recommended,
    string Severity,
    int RouteAqi,
    string ExposureComparison,
    string WhatDiagnostic,
    string HowProtocol,
    string WhyJustification,
    int TravelMinutes,
    double EmissionsKg,
    string MetricLabel,
    string MetricValue,
    bool Locked
);

public record GreenHabitItem(
    string Id,
    string Title,
    string ImpactBadge,
    string Justification,
    double Co2SavedKg,
    double NoxSavedG,
    bool Completed
);

public record CommuteOverviewResponse(
    string DepartureWindow,
    string Origin,
    string Destination,
    double TotalCo2AvoidedKg,
    double TotalNoxSparedG,
    int DirtyAirBypassedMin,
    int RoutineStreakDays,
    int MonthlyCo2Kg,
    int TierProgressPercent,
    bool ErrandsBundled,
    IReadOnlyList<CommuteRouteOption> Routes,
    IReadOnlyList<GreenHabitItem> Habits
);

public record LeaderboardEntry(
    int Rank,
    string Name,
    string Role,
    int Co2AvoidedKg,
    string Initials,
    bool IsCurrentUser
);

public record CommunityIncident(
    string Id,
    string Category,
    string WardName,
    string Description,
    string ReportedAgo,
    string Status,
    string Severity
);

public record CreateIncidentRequest(
    string Category,
    string WardName,
    string Description
);

public record WardComparisonItem(
    string WardName,
    string ZoneType,
    int Aqi,
    double Pm25,
    int CanopyPercent,
    int ActiveResidents,
    int WeeklyCo2SavedKg
);

public record CommunityOverviewResponse(
    string WardCollectiveName,
    int CollectiveCo2SavedKg,
    int CollectiveGoalKg,
    int ActiveParticipants,
    string ActiveChallengeTitle,
    string ActiveChallengeSummary,
    bool ChallengeJoined,
    IReadOnlyList<LeaderboardEntry> Leaderboard,
    IReadOnlyList<WardComparisonItem> WardComparisons,
    IReadOnlyList<CommunityIncident> Incidents
);
