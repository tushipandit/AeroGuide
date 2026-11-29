using AeroGuide.Api.Models;

namespace AeroGuide.Api.Services;

public class AtmosphericTelemetryService
{
    private readonly List<CityDirectoryItem> _directory;
    private readonly Dictionary<string, StationTelemetry> _stations;

    public AtmosphericTelemetryService()
    {
        var nowUtc = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ssZ");

        _stations = new Dictionary<string, StationTelemetry>(StringComparer.OrdinalIgnoreCase)
        {
            ["dl-sector12"] = BuildStation(
                id: "dl-sector12",
                cityId: "delhi-ncr",
                cityName: "Delhi NCR",
                zoneId: "dl-south",
                zoneName: "South Zone (Urban Mixed)",
                zoneCategory: "Urban Mixed Corridor",
                name: "Sector 12 CAAQMS",
                stationCode: "DL-0012",
                dataSource: "CPCB CAAQMS",
                distanceKm: 1.8,
                aqi: 188,
                aqiCategory: "Unhealthy Exposure",
                aqiSeverity: "error",
                summary: "Fine particulates trapped by nocturnal surface inversion layer. Vulnerable groups must strictly restrict outdoor exertion.",
                optimalWindow: "06:00 AM – 08:30 AM",
                pm25: 185, pm10: 242, no2: 68, co: 2.1, o3: 42, so2: 14,
                windSpeed: 3.2, windDir: "ESE", humidity: 64, humidityNote: "(Trapping)",
                boundaryHeight: 410, boundaryNote: "Low", tempC: 19.4,
                calibration: 98.4,
                canopyPercent: 22,
                greenTitle: "Hauz Khas Green Filter",
                greenImpact: "Deer Park canopy reduces ambient PM10 by 18% along southern edge.",
                microNodes: 14,
                nowUtc: nowUtc
            ),
            ["dl-iit"] = BuildStation(
                id: "dl-iit",
                cityId: "delhi-ncr",
                cityName: "Delhi NCR",
                zoneId: "dl-south",
                zoneName: "South Zone (Urban Mixed)",
                zoneCategory: "Academic Green Buffer",
                name: "IIT Delhi Station",
                stationCode: "DL-0019",
                dataSource: "SAFAR / CPCB",
                distanceKm: 2.6,
                aqi: 172,
                aqiCategory: "Unhealthy Exposure",
                aqiSeverity: "error",
                summary: "Institutional tree buffer moderates coarse dust, though regional PM2.5 inversion remains elevated.",
                optimalWindow: "06:30 AM – 09:00 AM",
                pm25: 164, pm10: 210, no2: 54, co: 1.8, o3: 46, so2: 11,
                windSpeed: 3.8, windDir: "SE", humidity: 61, humidityNote: "(Moderate)",
                boundaryHeight: 445, boundaryNote: "Low", tempC: 19.1,
                calibration: 99.1,
                canopyPercent: 34,
                greenTitle: "IIT Campus Canopy Shield",
                greenImpact: "Dense avenue vegetation filters 22% of arterial dust plumes.",
                microNodes: 11,
                nowUtc: nowUtc
            ),
            ["dl-sirifort"] = BuildStation(
                id: "dl-sirifort",
                cityId: "delhi-ncr",
                cityName: "Delhi NCR",
                zoneId: "dl-south",
                zoneName: "South Zone (Urban Mixed)",
                zoneCategory: "High-Density Residential",
                name: "Siri Fort Station",
                stationCode: "DL-0024",
                dataSource: "CPCB CAAQMS",
                distanceKm: 3.9,
                aqi: 194,
                aqiCategory: "Unhealthy Exposure",
                aqiSeverity: "error",
                summary: "Elevated particulate retention near Ring Road intersections; avoid evening outdoor workouts.",
                optimalWindow: "06:00 AM – 08:00 AM",
                pm25: 192, pm10: 256, no2: 74, co: 2.3, o3: 40, so2: 15,
                windSpeed: 2.9, windDir: "E", humidity: 66, humidityNote: "(Trapping)",
                boundaryHeight: 380, boundaryNote: "Very Low", tempC: 19.6,
                calibration: 97.9,
                canopyPercent: 19,
                greenTitle: "Siri Fort Sports Forest",
                greenImpact: "Green belt reduces local particulate drift by ~14% inside park perimeter.",
                microNodes: 9,
                nowUtc: nowUtc
            ),
            ["dl-rkpuram"] = BuildStation(
                id: "dl-rkpuram",
                cityId: "delhi-ncr",
                cityName: "Delhi NCR",
                zoneId: "dl-central",
                zoneName: "Central Zone (Commercial Hub)",
                zoneCategory: "High-Traffic Arterial Hub",
                name: "RK Puram Micro-grid",
                stationCode: "DL-0031",
                dataSource: "CPCB + IoT Mesh",
                distanceKm: 4.1,
                aqi: 218,
                aqiCategory: "Very Unhealthy / Severe",
                aqiSeverity: "error",
                summary: "Heavy diesel corridor congestion and stagnant wind shear producing critical fine particulate concentration.",
                optimalWindow: "07:00 AM – 08:15 AM",
                pm25: 214, pm10: 295, no2: 96, co: 2.9, o3: 38, so2: 18,
                windSpeed: 2.1, windDir: "ESE", humidity: 68, humidityNote: "(Stagnant)",
                boundaryHeight: 330, boundaryNote: "Critical", tempC: 20.1,
                calibration: 98.2,
                canopyPercent: 14,
                greenTitle: "Moti Bagh Ring Buffer",
                greenImpact: "Vertical green walls proposed along metro pillars to curb NO2 drift.",
                microNodes: 16,
                nowUtc: nowUtc
            ),
            ["dl-okhla"] = BuildStation(
                id: "dl-okhla",
                cityId: "delhi-ncr",
                cityName: "Delhi NCR",
                zoneId: "dl-industrial",
                zoneName: "North & Okhla (Industrial Cluster)",
                zoneCategory: "Industrial & Logistics Belt",
                name: "Okhla Phase II Sensor",
                stationCode: "DL-0044",
                dataSource: "DPCC Continuous",
                distanceKm: 6.4,
                aqi: 234,
                aqiCategory: "Severe Hazard",
                aqiSeverity: "error",
                summary: "High PM10 construction dust and industrial SO2/NOx plume accumulation. N95 mandatory outdoors.",
                optimalWindow: "12:30 PM – 02:00 PM",
                pm25: 226, pm10: 338, no2: 108, co: 3.1, o3: 52, so2: 28,
                windSpeed: 2.4, windDir: "SE", humidity: 62, humidityNote: "(Trapping)",
                boundaryHeight: 350, boundaryNote: "Critical", tempC: 20.8,
                calibration: 97.4,
                canopyPercent: 9,
                greenTitle: "Okhla Bird Sanctuary Buffer",
                greenImpact: "Wetland edge dampens dust resuspension by 21% along Yamuna flank.",
                microNodes: 8,
                nowUtc: nowUtc
            ),
            ["mum-bkc"] = BuildStation(
                id: "mum-bkc",
                cityId: "mumbai",
                cityName: "Mumbai",
                zoneId: "mum-central",
                zoneName: "BKC & Western Suburbs",
                zoneCategory: "Coastal Commercial Hub",
                name: "Bandra Kurla CAAQMS",
                stationCode: "MH-0108",
                dataSource: "SAFAR / MPCB",
                distanceKm: 1.4,
                aqi: 112,
                aqiCategory: "Moderate / Sensitive",
                aqiSeverity: "warning",
                summary: "Sea breeze helps dispersion after 14:00, but morning construction dust elevates PM10 along BKC connector.",
                optimalWindow: "03:00 PM – 07:00 PM",
                pm25: 58, pm10: 138, no2: 49, co: 1.3, o3: 55, so2: 12,
                windSpeed: 11.4, windDir: "WNW", humidity: 74, humidityNote: "(Marine)",
                boundaryHeight: 780, boundaryNote: "Moderate", tempC: 28.5,
                calibration: 98.8,
                canopyPercent: 18,
                greenTitle: "Mithi Mangrove Belt",
                greenImpact: "Coastal mangroves absorb airborne salt-bound particulates along southern edge.",
                microNodes: 12,
                nowUtc: nowUtc
            ),
            ["mum-worli"] = BuildStation(
                id: "mum-worli",
                cityId: "mumbai",
                cityName: "Mumbai",
                zoneId: "mum-south",
                zoneName: "South Mumbai Seafront",
                zoneCategory: "Coastal Residential Zone",
                name: "Worli Seaface Node",
                stationCode: "MH-0112",
                dataSource: "MPCB + OpenAQ",
                distanceKm: 2.1,
                aqi: 78,
                aqiCategory: "Moderate / Fair",
                aqiSeverity: "secondary",
                summary: "Consistent Arabian Sea onshore breeze keeps fine particulates well below inland thresholds.",
                optimalWindow: "06:00 AM – 10:30 AM",
                pm25: 32, pm10: 76, no2: 34, co: 0.9, o3: 48, so2: 9,
                windSpeed: 14.8, windDir: "W", humidity: 77, humidityNote: "(Breezy)",
                boundaryHeight: 920, boundaryNote: "Healthy", tempC: 27.9,
                calibration: 99.0,
                canopyPercent: 24,
                greenTitle: "Coastal Promenade Shield",
                greenImpact: "Open sea corridor sustains continuous laminar airflow and dispersion.",
                microNodes: 10,
                nowUtc: nowUtc
            ),
            ["blr-indira"] = BuildStation(
                id: "blr-indira",
                cityId: "bengaluru",
                cityName: "Bengaluru",
                zoneId: "blr-east",
                zoneName: "Indiranagar & Koramangala",
                zoneCategory: "Residential Green Zone",
                name: "Indiranagar 100ft Road",
                stationCode: "KA-0204",
                dataSource: "KSPCB CAAQMS",
                distanceKm: 1.2,
                aqi: 44,
                aqiCategory: "Good / Clean Air",
                aqiSeverity: "primary",
                summary: "Optimal dispersion and mature urban tree canopy keep PM2.5 near WHO interim safe baseline.",
                optimalWindow: "06:00 AM – 11:30 AM & Evening",
                pm25: 16, pm10: 42, no2: 28, co: 0.7, o3: 36, so2: 6,
                windSpeed: 12.6, windDir: "ENE", humidity: 56, humidityNote: "(Optimal)",
                boundaryHeight: 1150, boundaryNote: "High", tempC: 23.8,
                calibration: 99.3,
                canopyPercent: 41,
                greenTitle: "Defence Colony Canopy Grid",
                greenImpact: "Mature rain-tree canopy reduces roadside PM2.5 and heat-island effect by 26%.",
                microNodes: 18,
                nowUtc: nowUtc
            ),
            ["blr-whitefield"] = BuildStation(
                id: "blr-whitefield",
                cityId: "bengaluru",
                cityName: "Bengaluru",
                zoneId: "blr-tech",
                zoneName: "Whitefield IT Corridor",
                zoneCategory: "High-Traffic Tech Hub",
                name: "ITPL Main Gate Sensor",
                stationCode: "KA-0211",
                dataSource: "KSPCB + IoT Mesh",
                distanceKm: 2.3,
                aqi: 86,
                aqiCategory: "Moderate",
                aqiSeverity: "secondary",
                summary: "Peak-hour traffic causes localized NO2 bumps along Graphite India corridor; afternoon dispersion clears haze.",
                optimalWindow: "06:00 AM – 08:30 AM",
                pm25: 38, pm10: 88, no2: 52, co: 1.2, o3: 54, so2: 8,
                windSpeed: 9.2, windDir: "E", humidity: 58, humidityNote: "(Balanced)",
                boundaryHeight: 880, boundaryNote: "Good", tempC: 24.4,
                calibration: 98.7,
                canopyPercent: 27,
                greenTitle: "Nallurahalli Lake Buffer",
                greenImpact: "Restored lake buffer suppresses ambient dust resuspension across 1.5 km radius.",
                microNodes: 15,
                nowUtc: nowUtc
            ),
            ["ldn-marylebone"] = BuildStation(
                id: "ldn-marylebone",
                cityId: "london",
                cityName: "London",
                zoneId: "ldn-central",
                zoneName: "Westminster ULEZ Core",
                zoneCategory: "Clean Air Transit Zone",
                name: "Marylebone Road Reference",
                stationCode: "UK-0088",
                dataSource: "DEFRA / OpenAQ",
                distanceKm: 0.9,
                aqi: 36,
                aqiCategory: "Good / Clean Air",
                aqiSeverity: "primary",
                summary: "ULEZ fleet compliance and Atlantic airflow maintain low particulate and nitrogen dioxide burden.",
                optimalWindow: "All Day Clean Window",
                pm25: 11, pm10: 21, no2: 29, co: 0.5, o3: 44, so2: 4,
                windSpeed: 16.5, windDir: "SW", humidity: 68, humidityNote: "(Crisp)",
                boundaryHeight: 1280, boundaryNote: "High", tempC: 12.2,
                calibration: 99.6,
                canopyPercent: 32,
                greenTitle: "Regent's Park Bio-Corridor",
                greenImpact: "Parkland corridor cuts street-canyon NO2 by 31% for parallel walking routes.",
                microNodes: 22,
                nowUtc: nowUtc
            )
        };

        _directory = _stations.Values
            .GroupBy(s => new { s.CityId, s.CityName })
            .Select(cityGroup => new CityDirectoryItem(
                Id: cityGroup.Key.CityId,
                Name: cityGroup.Key.CityName,
                Region: cityGroup.Key.CityId == "london" ? "United Kingdom" : "India",
                Zones: cityGroup
                    .GroupBy(s => new { s.ZoneId, s.ZoneName, s.ZoneCategory })
                    .Select(zoneGroup => new ZoneOption(
                        Id: zoneGroup.Key.ZoneId,
                        Name: zoneGroup.Key.ZoneName,
                        Category: zoneGroup.Key.ZoneCategory,
                        Stations: zoneGroup.Select(s => new StationSummary(s.Id, s.Name, s.DistanceKm, s.Aqi, s.AqiSeverity)).ToList()
                    ))
                    .ToList()
            ))
            .ToList();
    }

    public IReadOnlyList<CityDirectoryItem> GetDirectory() => _directory;

    public StationTelemetry GetStation(string? stationId)
    {
        if (!string.IsNullOrWhiteSpace(stationId) && _stations.TryGetValue(stationId, out var station))
        {
            return station;
        }
        return _stations["dl-sector12"];
    }

    public IReadOnlyList<StationSummary> SearchStations(string query)
    {
        if (string.IsNullOrWhiteSpace(query))
        {
            return _stations.Values
                .Select(s => new StationSummary(s.Id, $"{s.CityName} — {s.Name}", s.DistanceKm, s.Aqi, s.AqiSeverity))
                .ToList();
        }

        var q = query.Trim();
        return _stations.Values
            .Where(s =>
                s.Name.Contains(q, StringComparison.OrdinalIgnoreCase) ||
                s.CityName.Contains(q, StringComparison.OrdinalIgnoreCase) ||
                s.ZoneName.Contains(q, StringComparison.OrdinalIgnoreCase) ||
                s.ZoneCategory.Contains(q, StringComparison.OrdinalIgnoreCase) ||
                s.Pollutants.Any(p => p.Code.Contains(q, StringComparison.OrdinalIgnoreCase)))
            .Select(s => new StationSummary(s.Id, $"{s.CityName} — {s.Name}", s.DistanceKm, s.Aqi, s.AqiSeverity))
            .ToList();
    }

    private static StationTelemetry BuildStation(
        string id,
        string cityId,
        string cityName,
        string zoneId,
        string zoneName,
        string zoneCategory,
        string name,
        string stationCode,
        string dataSource,
        double distanceKm,
        int aqi,
        string aqiCategory,
        string aqiSeverity,
        string summary,
        string optimalWindow,
        double pm25,
        double pm10,
        double no2,
        double co,
        double o3,
        double so2,
        double windSpeed,
        string windDir,
        int humidity,
        string humidityNote,
        int boundaryHeight,
        string boundaryNote,
        double tempC,
        double calibration,
        int canopyPercent,
        string greenTitle,
        string greenImpact,
        int microNodes,
        string nowUtc)
    {
        var pm25Ratio = Math.Round(pm25 / 15.0, 1); // WHO 24h PM2.5 guideline = 15 µg/m³ (or 50 safe threshold in reference)
        var pm25Status = pm25 > 90 ? "Key Driver" : pm25 > 35 ? "Elevated" : "Healthy";
        var pm25Sev = pm25 > 90 ? "error" : pm25 > 35 ? "warning" : "primary";

        var pollutants = new List<PollutantReading>
        {
            new(
                Code: "PM2.5",
                Name: "PM2.5 (Fine Respirable)",
                Subtitle: "Deep alveolar penetration",
                Value: pm25,
                Unit: "µg/m³",
                WhoLimit: 15,
                Status: pm25Status,
                Severity: pm25Sev,
                PercentOfMax: Math.Min(96, Math.Round(pm25 / 2.2)),
                SourceAttribution: pm25 > 90
                    ? $"{Math.Round(pm25 / 50.0, 1)}× WHO Safe Limit. Heavy corridor traffic & nocturnal biomass combustion."
                    : $"{pm25Ratio}× WHO 24h baseline. Within manageable urban dispersion range.",
                IsKeyDriver: pm25 >= no2 && pm25 >= o3
            ),
            new(
                Code: "PM10",
                Name: "PM10 (Coarse Dust)",
                Subtitle: "Road & construction dust",
                Value: pm10,
                Unit: "µg/m³",
                WhoLimit: 45,
                Status: pm10 > 150 ? "Elevated" : pm10 > 70 ? "Moderate" : "Normal",
                Severity: pm10 > 150 ? "warning" : "secondary",
                PercentOfMax: Math.Min(95, Math.Round(pm10 / 3.5)),
                SourceAttribution: pm10 > 150
                    ? "Road dust re-suspension and unshielded urban construction sites."
                    : "Controlled surface dust; coastal or vegetated street dampening."
            ),
            new(
                Code: "NO2",
                Name: "NO₂ (Nitrogen Dioxide)",
                Subtitle: "Vehicular exhaust tracer",
                Value: no2,
                Unit: "ppb",
                WhoLimit: 25,
                Status: no2 > 80 ? "High Rush" : no2 > 45 ? "Moderate" : "Normal",
                Severity: no2 > 80 ? "error" : no2 > 45 ? "secondary" : "primary",
                PercentOfMax: Math.Min(94, Math.Round(no2 / 1.5)),
                SourceAttribution: no2 > 60
                    ? "Arterial ring-road diesel exhaust concentration."
                    : "Lighter transit load and catalytic emission dilution."
            ),
            new(
                Code: "CO",
                Name: "CO (Carbon Monoxide)",
                Subtitle: "Combustion tracer",
                Value: co,
                Unit: "ppm",
                WhoLimit: 4.0,
                Status: co > 2.5 ? "Elevated" : "Normal",
                Severity: co > 2.5 ? "warning" : "primary",
                PercentOfMax: Math.Min(90, Math.Round(co * 12)),
                SourceAttribution: co > 2.5
                    ? "Stop-and-go intersection idling near signal corridors."
                    : "Within baseline ambient standards; low indoor risk."
            ),
            new(
                Code: "O3",
                Name: "O₃ (Ground Ozone)",
                Subtitle: "Photochemical oxidant",
                Value: o3,
                Unit: "ppb",
                WhoLimit: 60,
                Status: o3 > 65 ? "Afternoon Peak" : "Low at Night",
                Severity: o3 > 65 ? "warning" : "primary",
                PercentOfMax: Math.Min(92, Math.Round(o3 * 0.7)),
                SourceAttribution: o3 > 65
                    ? "Solar UV reacting with vehicular NOx and VOCs; shifts workouts earlier."
                    : "Photochemical activity quiescent. Afternoon spike warning anticipated."
            ),
            new(
                Code: "SO2",
                Name: "SO₂ (Sulfur Dioxide)",
                Subtitle: "Industrial & power tracer",
                Value: so2,
                Unit: "ppb",
                WhoLimit: 20,
                Status: so2 > 20 ? "Moderate" : "Low",
                Severity: so2 > 20 ? "warning" : "secondary",
                PercentOfMax: Math.Min(88, Math.Round(so2 * 1.3)),
                SourceAttribution: so2 > 20
                    ? "Industrial diesel generator and regional thermal plume drift."
                    : "Minimal thermal power plant downwind dispersion."
            )
        };

        var forecast = BuildHourlyForecast(aqi, pm25);

        return new StationTelemetry(
            Id: id,
            CityId: cityId,
            CityName: cityName,
            ZoneId: zoneId,
            ZoneName: zoneName,
            ZoneCategory: zoneCategory,
            Name: name,
            DistanceKm: distanceKm,
            Aqi: aqi,
            AqiCategory: aqiCategory,
            AqiSeverity: aqiSeverity,
            SummaryAdvisories: summary,
            OptimalWindowLabel: optimalWindow,
            Provenance: new StationProvenance(
                DataSource: dataSource,
                StationCode: stationCode,
                StationName: name,
                DistanceKm: distanceKm,
                UpdatedAgoLabel: "Updated 4 mins ago",
                TimestampUtc: nowUtc,
                CalibrationConfidence: calibration,
                SyncStatus: "Live Telemetry Sync"
            ),
            Meteorology: new MeteorologySnapshot(
                WindSpeedKmh: windSpeed,
                WindDirection: windDir,
                HumidityPercent: humidity,
                HumidityNote: humidityNote,
                BoundaryHeightMeters: boundaryHeight,
                BoundaryNote: boundaryNote,
                TemperatureC: tempC
            ),
            Pollutants: pollutants,
            HourlyForecast: forecast,
            WardContext: new WardContextProfile(
                ZoneType: zoneCategory,
                Description: $"High-resolution disaggregation with {canopyPercent}% canopy cover within 2 km buffer.",
                CanopyCoverPercent: canopyPercent,
                GreenInterventionTitle: greenTitle,
                GreenInterventionImpact: greenImpact,
                MicroNodesOnline: microNodes,
                MeshStatus: "Zero packet latency; multi-station validation locked."
            )
        );
    }

    private static IReadOnlyList<HourlyForecastPoint> BuildHourlyForecast(int baseAqi, double basePm25)
    {
        var factors = new (string Time, string Phase, double Factor, double WindMod)[]
        {
            ("21:00", "Now", 1.00, 1.0),
            ("00:00", "Night", 1.04, 0.8),
            ("03:00", "Peak Trap", 1.14, 0.6),
            ("06:00", "Clean Dip", 0.44, 1.6),
            ("08:00", "Breeze", 0.50, 1.8),
            ("11:00", "Traffic", 0.77, 1.5),
            ("14:00", "O3 Peak", 0.86, 1.7),
            ("18:00", "Evening", 0.95, 1.1)
        };

        var minAqi = factors.Min(f => (int)Math.Round(baseAqi * f.Factor));

        return factors.Select(f =>
        {
            var predAqi = Math.Max(18, (int)Math.Round(baseAqi * f.Factor));
            var predPm = Math.Max(6, Math.Round(basePm25 * f.Factor, 1));
            var isOpt = f.Time is "06:00" or "08:00" && predAqi <= Math.Max(105, minAqi + 15);
            var band = predAqi <= 50 ? "Good" : predAqi <= 100 ? "Moderate" : predAqi <= 150 ? "Sensitive" : "Unhealthy";
            return new HourlyForecastPoint(
                TimeLabel: f.Time,
                PhaseLabel: f.Phase,
                PredictedAqi: predAqi,
                PredictedPm25: predPm,
                WindSpeedKmh: Math.Round(3.2 * f.WindMod, 1),
                IsOptimalWindow: isOpt,
                Band: band
            );
        }).ToList();
    }
}
