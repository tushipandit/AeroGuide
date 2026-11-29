using AeroGuide.Api.Models;

namespace AeroGuide.Api.Services;

public class IaqAndSustainabilityService
{
    private readonly AtmosphericTelemetryService _telemetry;
    private readonly object _gate = new();

    private readonly List<RoomNode> _rooms =
    [
        new("living-room", "Living Room", "weekend", 18, 540, 0.14, 23.5, 46, "Optimal", "primary", "Speed 2 (Auto)", true, "On", 28.0),
        new("master-bedroom", "Master Bedroom", "bed", 12, 610, 0.09, 22.8, 48, "Clean", "primary", "Sleep Mode", true, "Active", 21.8),
        new("kitchen-zone", "Kitchen Zone", "skillet", 78, 790, 1.82, 26.2, 54, "Exhaust Alert", "error", "Range Hood", false, "Standby", 42.0),
        new("kids-room", "Kids Room", "toys", 15, 490, 0.08, 22.0, 48, "Protected", "primary", "Hypoallergenic", true, "Locked", 23.5)
    ];

    private readonly List<IaqChecklistItem> _iaqChecklist =
    [
        new("iaq-1", "Damp-Mopping Protocol (Eliminate Dry Sweeping)", "High Impact", "primary",
            "Dry sweeping kicks up settled PM10 into breathing zones. Microfiber damp-mopping captures 93% of settled crustal dust.", true),
        new("iaq-2", "Cooktop Range Hood & Back-Draft Containment", "Verified", "primary",
            "Run range exhaust on medium during high-heat oil frying to purge polycyclic aromatic hydrocarbons and acrolein vapors.", true),
        new("iaq-3", "Window Perimeter Seal Check", "Preventative", "secondary",
            "Checked weather stripping on northern balcony door to prevent ambient dust ingress during evening thermal inversions.", true),
        new("iaq-4", "Avoid Scented Candles & Incense Today", "Critical", "error",
            "Burning incense produces ultrafine particles (<0.1 µm) and benzene. Stick to ultrasonic clean-water diffusion.", false)
    ];

    private readonly List<GreenHabitItem> _habits =
    [
        new("habit-1", "Engine cut-off at traffic intersections > 15 seconds", "+180g CO₂ saved",
            "Idling produces higher concentrations of incomplete hydrocarbons and nitrogen oxides at pedestrian eye level.", 0.18, 0.35, true),
        new("habit-2", "Utilize metro / EV shuttle for afternoon client meeting (14:30)", "Target: -1.8kg CO₂",
            "Midday ground solar irradiation triggers maximum photochemical smog formation along arterial roads.", 1.80, 0.72, false),
        new("habit-3", "Composted kitchen & balcony garden trimmings (Zero open burning)", "Zero PM2.5 Smoke",
            "Biomass smoldering in dense residential colonies creates acute nighttime toxic particulate spikes.", 0.65, 0.25, true),
        new("habit-4", "Run major appliances during low-carbon grid window (13:00 - 16:00)", "Solar Heavy Grid",
            "Regional thermal plants throttle down while regional rooftop & solar farms feed the state grid at maximum yield.", 0.90, 0.40, false)
    ];

    private readonly List<CommunityIncident> _incidents =
    [
        new("inc-1", "Open Biomass Burning", "Hauz Khas Ward 12",
            "Dry leaf pile smoldering behind Block-C park gate causing localized PM2.5 spike (>310 µg/m³).",
            "18 mins ago", "Flying Squad Dispatched", "error"),
        new("inc-2", "Unshielded Construction Dust", "Green Park Extension",
            "Dry cement unloading without green mesh barrier or water misting near main crossing.",
            "44 mins ago", "Notice Issued", "warning"),
        new("inc-3", "School Gate Idling Cluster", "Sector 12 Primary Corridor",
            "14 diesel vans idling during afternoon pickup; RWA volunteers coordinating engine-off pledge.",
            "2 hours ago", "Resolved", "primary")
    ];

    private string _lockedRouteId = "route-a";
    private bool _errandsBundled;
    private bool _challengeJoined;
    private string _departureWindow = "morning";
    private string _origin = "Green Park — Main Market (Station #04)";
    private string _destination = "Cyber City / Tech Park — Gateway Phase II";

    public IaqAndSustainabilityService(AtmosphericTelemetryService telemetry)
    {
        _telemetry = telemetry;
    }

    public IaqOverviewResponse GetIaqOverview(string? stationId)
    {
        var station = _telemetry.GetStation(stationId);
        var outdoorPm25 = station.Pollutants.First(p => p.Code == "PM2.5").Value;

        List<RoomNode> roomsSnapshot;
        List<IaqChecklistItem> checklistSnapshot;
        lock (_gate)
        {
            roomsSnapshot = _rooms.ToList();
            checklistSnapshot = _iaqChecklist.ToList();
        }

        // Compute aggregate indoor PM2.5 weighted by rooms and outdoor infiltration
        var avgRoomPm = roomsSnapshot.Average(r => r.Pm25);
        var outdoorInfluence = Math.Max(0, (outdoorPm25 - 25) * 0.04);
        var indoorPm = Math.Round(avgRoomPm * 0.85 + outdoorInfluence, 1);
        var indoorIaq = Math.Clamp((int)Math.Round(indoorPm * 1.35 + 12), 18, 280);
        var deltaPct = Math.Round(Math.Max(0, (1.0 - (indoorPm / Math.Max(1, outdoorPm25))) * 100.0), 1);
        var windowsClosed = station.Aqi > 90;

        var segments = new List<VentilationWindowSegment>
        {
            new("00:00 - 06:00", "00:00 - 06:00 • Stagnant", "Stagnant", "secondary", 25,
                $"Nighttime atmospheric inversion layer. Ambient PM2.5 elevated at {Math.Round(outdoorPm25 * 0.72)} µg/m³."),
            new("06:00 - 08:30", "06:00 - 08:30", "Optimal", "primary", 12.5,
                $"Optimal Ventilation Window: Outdoor PM2.5 dips to {Math.Round(outdoorPm25 * 0.35)} µg/m³. Safe for 30-min cross-ventilation."),
            new("08:30 - 20:00", windowsClosed ? "08:30 - 20:00 • Sealed Indoors (Peak Traffic & Ozone)" : "08:30 - 20:00 • Moderate Dispersion",
                windowsClosed ? "Sealed" : "Moderate", windowsClosed ? "error" : "warning", 48,
                $"Vehicular NO2 and afternoon ozone peak. Ambient PM2.5 averages {Math.Round(outdoorPm25 * 0.88)} µg/m³."),
            new("20:00 - 24:00", "20:00 - 24:00 • HEPA Night", "Recirculate", "tertiary", 14.5,
                "Moderate cooling. Switch purifiers to Auto-Sleep Mode.")
        };

        var cards = new List<VentilationPhaseCard>
        {
            new("06:00 AM – 08:30 AM", "Optimal Window", "Morning Thermal Flush",
                $"Outdoor PM2.5 dips to {Math.Max(14, Math.Round(outdoorPm25 * 0.35))} µg/m³. Open opposite north and south windows for 30 minutes to purge accumulated CO2.",
                "Auto-alert scheduled for 06:15 AM", "primary"),
            new("09:00 AM – 08:00 PM", windowsClosed ? "Sealed Mandatory" : "Caution Window", "Photochemical & Traffic Peak",
                "Ground-level Ozone (O3) and diesel PM10 elevate along arterial corridors. Keep windows sealed during peak traffic hours.",
                windowsClosed ? "Windows Locked in Automation" : "Monitor hourly O3 alerts", "error"),
            new("08:00 PM – Midnight", "Recirculate", "Night Pre-Filtration",
                "Switch smart purifiers to Auto-Sleep Mode (<24 dB). Target indoor relative humidity between 45–52%.",
                "Sleep Mode triggers at 22:30", "tertiary")
        };

        return new IaqOverviewResponse(
            StationId: station.Id,
            StationName: station.Name,
            OutdoorAqi: station.Aqi,
            OutdoorPm25: outdoorPm25,
            IndoorIaqScore: indoorIaq,
            IndoorPm25: indoorPm,
            IndoorCategory: indoorIaq <= 50 ? "Clean & Safe" : indoorIaq <= 100 ? "Moderate IAQ" : "Needs Filtration",
            PurificationDeltaPercent: deltaPct,
            CurrentWindowDirective: windowsClosed ? "Keep Windows Sealed" : "Cross-Ventilation Safe",
            WindowsShouldStayClosed: windowsClosed,
            NextSafeWindow: station.OptimalWindowLabel,
            BaselineRoomSummary: "Living Room (320 sq.ft)",
            VentilationSegments: segments,
            VentilationCards: cards,
            Rooms: roomsSnapshot,
            Checklist: checklistSnapshot,
            FilterRemainingPercent: 68,
            FilterDaysRemaining: 42
        );
    }

    public IaqEstimateResponse EstimateIndoorAir(IaqEstimateRequest req)
    {
        var station = _telemetry.GetStation(req.StationId);
        var outdoorPm25 = station.Pollutants.First(p => p.Code == "PM2.5").Value;

        var infiltrationFactor = req.WindowStatus switch
        {
            "open" => 0.86,
            "cracked" => 0.48,
            _ => 0.18
        };

        var ventilationFactor = req.VentilationType switch
        {
            "closed_hvac" => 0.72,
            "exhaust_only" => 0.90,
            _ => 1.05
        };

        var purifierRemoval = req.PurifierSpeed switch
        {
            "turbo" => 0.22,
            "auto_high" => 0.34,
            "low" => 0.58,
            _ => 1.00
        };

        // Larger rooms dilute slightly slower with same CADR
        var areaScale = Math.Clamp(req.RoomAreaSqFt / 320.0, 0.75, 1.55);
        var estimatedPm = outdoorPm25 * infiltrationFactor * ventilationFactor * purifierRemoval * Math.Sqrt(areaScale);

        if (req.CookingActive) estimatedPm += 24.0;
        if (req.IncenseOrCandle) estimatedPm += 38.0;

        estimatedPm = Math.Round(Math.Max(5.0, estimatedPm), 1);
        var iaqScore = Math.Clamp((int)Math.Round(estimatedPm * 1.38 + 10), 14, 420);
        var deltaPct = Math.Round(Math.Max(-25, (1.0 - (estimatedPm / Math.Max(1.0, outdoorPm25))) * 100.0), 1);

        var (cat, sev) = iaqScore switch
        {
            <= 50 => ("Clean & Safe", "primary"),
            <= 100 => ("Moderate IAQ", "secondary"),
            <= 150 => ("Sensitive Exposure", "warning"),
            _ => ("Unhealthy Indoors", "error")
        };

        var what = iaqScore <= 50
            ? $"Safe indoor envelope (~{estimatedPm} µg/m³ PM2.5)."
            : req.WindowStatus != "sealed" && outdoorPm25 > 60
                ? "Close exterior windows immediately to halt outdoor plume ingress."
                : req.CookingActive || req.IncenseOrCandle
                    ? "Mitigate active indoor combustion sources immediately."
                    : "Increase HEPA purifier speed to Auto-High or Turbo.";

        var how = (req.CookingActive, req.IncenseOrCandle, req.PurifierSpeed) switch
        {
            (true, _, _) => "Run kitchen range hood exhaust at medium-high and keep bedroom doors shut during frying.",
            (_, true, _) => "Extinguish incense/scented candles (ultrafine <0.1 µm spikes) and boost HEPA airflow for 45 mins.",
            (_, _, "off") => "Activate True-HEPA H13 filtration or deploy a DIY Corsi-Rosenthal MERV-13 box fan.",
            _ => "Maintain weather-stripped perimeter seal and keep HEPA recirculation continuous until morning clean window."
        };

        var why = $"At {outdoorPm25} µg/m³ outdoor PM2.5, '{req.WindowStatus}' fenestration with '{req.PurifierSpeed}' scrubbing yields a {deltaPct}% indoor/outdoor differential across {req.RoomAreaSqFt} sq.ft.";

        return new IaqEstimateResponse(
            EstimatedIaqScore: iaqScore,
            EstimatedIndoorPm25: estimatedPm,
            Category: cat,
            Severity: sev,
            PurificationDeltaPercent: deltaPct,
            WhatDirective: what,
            HowGuidance: how,
            WhyScience: why
        );
    }

    public RoomNode ToggleRoomDevice(string roomId)
    {
        lock (_gate)
        {
            var idx = _rooms.FindIndex(r => r.Id.Equals(roomId, StringComparison.OrdinalIgnoreCase));
            if (idx < 0) throw new KeyNotFoundException($"Room '{roomId}' not found.");

            var room = _rooms[idx];
            var nextActive = !room.DeviceActive;
            var nextPm = nextActive ? Math.Max(10, Math.Round(room.Pm25 * 0.45, 0)) : Math.Round(room.Pm25 * 1.45, 0);
            var nextMode = room.Id == "kitchen-zone"
                ? (nextActive ? "Exhaust Active" : "Standby")
                : (nextActive ? "On" : "Paused");
            var nextStatus = nextPm <= 25 ? "Optimal" : nextPm <= 45 ? "Moderate" : "Exhaust Alert";
            var nextSev = nextPm <= 25 ? "primary" : nextPm <= 45 ? "warning" : "error";

            var updated = room with
            {
                DeviceActive = nextActive,
                Pm25 = nextPm,
                ModeLabel = nextMode,
                Status = nextStatus,
                Severity = nextSev
            };
            _rooms[idx] = updated;
            return updated;
        }
    }

    public RoomNode AddRoom(CreateRoomRequest request)
    {
        lock (_gate)
        {
            var id = $"room-{_rooms.Count + 1}-{Guid.NewGuid().ToString("N")[..4]}";
            var sev = request.Pm25 <= 25 ? "primary" : request.Pm25 <= 55 ? "warning" : "error";
            var status = request.Pm25 <= 25 ? "Optimal" : request.Pm25 <= 55 ? "Moderate" : "Alert";
            var node = new RoomNode(
                Id: id,
                Name: string.IsNullOrWhiteSpace(request.Name) ? "Study / Home Office" : request.Name.Trim(),
                Icon: string.IsNullOrWhiteSpace(request.Icon) ? "desk" : request.Icon.Trim(),
                Pm25: Math.Clamp(request.Pm25, 4, 250),
                Co2Ppm: Math.Clamp(request.Co2Ppm, 380, 2500),
                VocPpm: 0.12,
                TempC: 23.0,
                HumidityPercent: 47,
                Status: status,
                Severity: sev,
                DeviceLabel: "Smart HEPA Node",
                DeviceActive: true,
                ModeLabel: "On",
                AcousticDb: 25.0
            );
            _rooms.Add(node);
            return node;
        }
    }

    public IaqChecklistItem ToggleIaqChecklist(string itemId)
    {
        lock (_gate)
        {
            var idx = _iaqChecklist.FindIndex(i => i.Id.Equals(itemId, StringComparison.OrdinalIgnoreCase));
            if (idx < 0) throw new KeyNotFoundException($"Checklist item '{itemId}' not found.");
            var updated = _iaqChecklist[idx] with { Completed = !_iaqChecklist[idx].Completed };
            _iaqChecklist[idx] = updated;
            return updated;
        }
    }

    public CommuteOverviewResponse GetCommuteOverview(string? stationId, string? departureWindow = null, string? origin = null, string? destination = null)
    {
        var station = _telemetry.GetStation(stationId);
        var surfaceAqi = station.Aqi;

        lock (_gate)
        {
            if (!string.IsNullOrWhiteSpace(departureWindow)) _departureWindow = departureWindow;
            if (!string.IsNullOrWhiteSpace(origin)) _origin = origin;
            if (!string.IsNullOrWhiteSpace(destination)) _destination = destination;

            var metroAqi = Math.Max(22, (int)Math.Round(surfaceAqi * 0.34));
            var carAqi = Math.Max(45, (int)Math.Round(surfaceAqi * 1.12));
            var bikeAqi = Math.Max(28, (int)Math.Round(surfaceAqi * 0.58));

            var windowModifier = _departureWindow == "offpeak" ? 0.78 : _departureWindow == "evening" ? 1.08 : 1.0;

            var routes = new List<CommuteRouteOption>
            {
                new(
                    Id: "route-a",
                    Name: "Route A: Rapid Metro + EV Feed",
                    Subtitle: "Underground HVAC & Micro-Filtered Air",
                    Icon: "directions_subway",
                    BadgeText: "RECOMMENDED PATH",
                    Recommended: true,
                    Severity: "primary",
                    RouteAqi: (int)Math.Round(metroAqi * windowModifier),
                    ExposureComparison: "-69% vs Outside",
                    WhatDiagnostic: $"AQI {(int)Math.Round(metroAqi * windowModifier)} (Filtered)",
                    HowProtocol: "Board nearest rapid transit platform (middle cars closest to ventilation shafts). Transfer to feeder e-shuttle at hub gate.",
                    WhyJustification: "Deep tunnel airflow uses pre-filtered mechanical scrubbers, bypassing surface NO2 trapped along arterial road rings.",
                    TravelMinutes: _departureWindow == "offpeak" ? 31 : 35,
                    EmissionsKg: 0.1,
                    MetricLabel: "RELIABILITY",
                    MetricValue: "98%",
                    Locked: _lockedRouteId == "route-a"
                ),
                new(
                    Id: "route-b",
                    Name: "Route B: Arterial Expressway",
                    Subtitle: "Main Highway Corridor & Flyover",
                    Icon: "directions_car",
                    BadgeText: "HIGH EXPOSURE TRAP",
                    Recommended: false,
                    Severity: "error",
                    RouteAqi: (int)Math.Round(carAqi * windowModifier),
                    ExposureComparison: "+223% Infiltration",
                    WhatDiagnostic: $"AQI {(int)Math.Round(carAqi * windowModifier)} (Severe Corridor)",
                    HowProtocol: "Must lock vehicle windows, set cabin HVAC strictly to Recirculate, and activate HEPA cabin filter.",
                    WhyJustification: $"Stop-and-go congestion concentrates heavy diesel NO2 at cabin intake level while {station.Meteorology.WindSpeedKmh} km/h winds fail to disperse plumes.",
                    TravelMinutes: _departureWindow == "offpeak" ? 38 : 52,
                    EmissionsKg: 3.4,
                    MetricLabel: "IDLE RISK",
                    MetricValue: _departureWindow == "offpeak" ? "Moderate" : "High",
                    Locked: _lockedRouteId == "route-b"
                ),
                new(
                    Id: "route-c",
                    Name: "Route C: Forest Ridge Greenway",
                    Subtitle: "Parkland & Tree-Lined Secondary Trail",
                    Icon: "pedal_bike",
                    BadgeText: "EARLY WINDOW ONLY",
                    Recommended: false,
                    Severity: "secondary",
                    RouteAqi: (int)Math.Round(bikeAqi * windowModifier),
                    ExposureComparison: "Safe before 08:30 AM",
                    WhatDiagnostic: $"AQI {(int)Math.Round(bikeAqi * windowModifier)} (Canopy Filtered)",
                    HowProtocol: "E-bike or brisk walk recommended before 08:30 AM. Wear breathable N95 sport mask if riding during rush hours.",
                    WhyJustification: "Dense tree canopies settle coarse PM10 dust, while early scheduling avoids midday UV-driven Ozone (O3) formation.",
                    TravelMinutes: 44,
                    EmissionsKg: 0.0,
                    MetricLabel: "EXERTION",
                    MetricValue: "Zone 2",
                    Locked: _lockedRouteId == "route-c"
                )
            };

            var habitCo2 = _habits.Where(h => h.Completed).Sum(h => h.Co2SavedKg);
            var habitNox = _habits.Where(h => h.Completed).Sum(h => h.NoxSavedG);
            var routeCo2Bonus = _lockedRouteId == "route-a" ? 1.97 : _lockedRouteId == "route-c" ? 2.40 : 0.0;
            var bundleBonus = _errandsBundled ? 0.65 : 0.0;
            var totalCo2 = Math.Round(habitCo2 + routeCo2Bonus + bundleBonus, 1);
            var totalNox = Math.Round(habitNox + (_lockedRouteId != "route-b" ? 0.8 : 0.0) + (_errandsBundled ? 0.3 : 0.0), 1);
            var dirtyMinutesBypassed = _lockedRouteId == "route-a" ? 42 : _lockedRouteId == "route-c" ? 28 : 12;

            return new CommuteOverviewResponse(
                DepartureWindow: _departureWindow,
                Origin: _origin,
                Destination: _destination,
                TotalCo2AvoidedKg: totalCo2,
                TotalNoxSparedG: totalNox,
                DirtyAirBypassedMin: dirtyMinutesBypassed + (_errandsBundled ? 10 : 0),
                RoutineStreakDays: 14,
                MonthlyCo2Kg: 94 + (int)Math.Round(totalCo2),
                TierProgressPercent: 75,
                ErrandsBundled: _errandsBundled,
                Routes: routes,
                Habits: _habits.ToList()
            );
        }
    }

    public CommuteOverviewResponse ToggleHabit(string habitId, string? stationId)
    {
        lock (_gate)
        {
            var idx = _habits.FindIndex(h => h.Id.Equals(habitId, StringComparison.OrdinalIgnoreCase));
            if (idx < 0) throw new KeyNotFoundException($"Habit '{habitId}' not found.");
            _habits[idx] = _habits[idx] with { Completed = !_habits[idx].Completed };
        }
        return GetCommuteOverview(stationId);
    }

    public CommuteOverviewResponse LockRoute(string routeId, string? stationId)
    {
        lock (_gate)
        {
            _lockedRouteId = routeId;
        }
        return GetCommuteOverview(stationId);
    }

    public CommuteOverviewResponse ToggleErrandBundle(string? stationId)
    {
        lock (_gate)
        {
            _errandsBundled = !_errandsBundled;
        }
        return GetCommuteOverview(stationId);
    }

    public CommuteOverviewResponse SwapEndpoints(string? stationId)
    {
        lock (_gate)
        {
            (_origin, _destination) = (_destination, _origin);
        }
        return GetCommuteOverview(stationId);
    }

    public CommunityOverviewResponse GetCommunityOverview(string? stationId)
    {
        var station = _telemetry.GetStation(stationId);
        lock (_gate)
        {
            var collective = 1420 + (_challengeJoined ? 35 : 0) + (_incidents.Count - 3) * 10;
            var leaderboard = new List<LeaderboardEntry>
            {
                new(1, "Ananya Deshmukh", "100% Metro & Cycle Commute", 148, "AD", false),
                new(2, "Vikram Raghavan", "Carpool Cluster Lead", 132, "VR", false),
                new(3, "Meera K. (You)", _challengeJoined ? "Tier 2 · Corridor Pledged" : "Tier 2 Champion", 94 + (_challengeJoined ? 6 : 0), "MK", true),
                new(4, "Rohan Verma", "Zero-Idling School Captain", 87, "RV", false)
            };

            var wards = new List<WardComparisonItem>
            {
                new("Hauz Khas / Sector 12", "Urban Mixed Corridor", station.Aqi, station.Pollutants.First(p => p.Code == "PM2.5").Value, station.WardContext.CanopyCoverPercent, 640, collective),
                new("IIT Campus & Green Park", "Academic Green Buffer", Math.Max(32, station.Aqi - 16), Math.Max(14, station.Pollutants.First(p => p.Code == "PM2.5").Value - 21), 34, 510, 1280),
                new("Siri Fort & Asian Games", "High-Density Residential", station.Aqi + 6, station.Pollutants.First(p => p.Code == "PM2.5").Value + 7, 19, 430, 990),
                new("RK Puram Arterial Sector", "High-Traffic Hub", station.Aqi + 30, station.Pollutants.First(p => p.Code == "PM2.5").Value + 29, 14, 385, 860)
            };

            return new CommunityOverviewResponse(
                WardCollectiveName: $"{station.ZoneName.Split('(')[0].Trim()} · {station.Name}",
                CollectiveCo2SavedKg: collective,
                CollectiveGoalKg: 2000,
                ActiveParticipants: 640 + (_challengeJoined ? 1 : 0),
                ActiveChallengeTitle: "\"Clean Air Corridor Initiative\"",
                ActiveChallengeSummary: "Pledging zero idling outside school gates, dust-suppression misting, and carpooling on arterial legs.",
                ChallengeJoined: _challengeJoined,
                Leaderboard: leaderboard,
                WardComparisons: wards,
                Incidents: _incidents.ToList()
            );
        }
    }

    public CommunityOverviewResponse ToggleChallengeJoin(string? stationId)
    {
        lock (_gate)
        {
            _challengeJoined = !_challengeJoined;
        }
        return GetCommunityOverview(stationId);
    }

    public CommunityOverviewResponse SubmitIncident(CreateIncidentRequest req, string? stationId)
    {
        lock (_gate)
        {
            var sev = req.Category.Contains("Burn", StringComparison.OrdinalIgnoreCase) ? "error" : "warning";
            var item = new CommunityIncident(
                Id: $"inc-{_incidents.Count + 1}-{Guid.NewGuid().ToString("N")[..4]}",
                Category: string.IsNullOrWhiteSpace(req.Category) ? "Idling / Smoke Spike" : req.Category.Trim(),
                WardName: string.IsNullOrWhiteSpace(req.WardName) ? "Sector 12 Ward" : req.WardName.Trim(),
                Description: string.IsNullOrWhiteSpace(req.Description) ? "Hyper-local emission spike reported via AeroGuide citizen mesh." : req.Description.Trim(),
                ReportedAgo: "Just now",
                Status: "Verified & Routed to RWA Squad",
                Severity: sev
            );
            _incidents.Insert(0, item);
        }
        return GetCommunityOverview(stationId);
    }
}
