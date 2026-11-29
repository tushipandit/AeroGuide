using AeroGuide.Api.Models;
using AeroGuide.Api.Services;

var passed = 0;
var failed = 0;

void Assert(bool condition, string name)
{
    if (condition)
    {
        passed++;
        Console.WriteLine($"[PASS] {name}");
    }
    else
    {
        failed++;
        Console.Error.WriteLine($"[FAIL] {name}");
    }
}

var telemetry = new AtmosphericTelemetryService();
var directory = telemetry.GetDirectory();
Assert(directory.Count >= 4, "Directory contains 4 cities");

var sector12 = telemetry.GetStation("dl-sector12");
Assert(sector12.Aqi == 188, "Sector 12 AQI matches baseline (188)");
Assert(sector12.Pollutants.Count == 6, "Station disaggregates all 6 pollutants");
Assert(sector12.HourlyForecast.Count == 8, "Station provides 8-interval 24h forecast");

var searchRes = telemetry.SearchStations("Bengaluru");
Assert(searchRes.Count >= 2, "Search finds Bengaluru stations");

var recEngine = new RecommendationEngineService(telemetry);
var recFamily = recEngine.GetRecommendations("dl-sector12", "family-sensitive");
var recCommuter = recEngine.GetRecommendations("dl-sector12", "daily-commuter");
Assert(recFamily.InhalationRiskScore > recCommuter.InhalationRiskScore,
    "Sensitive family profile computes higher inhalation risk than commuter profile");
Assert(recFamily.Cards.Count == 3 && recFamily.Cards.All(c => !string.IsNullOrEmpty(c.WhatDirective) && c.HowSteps.Count > 0 && !string.IsNullOrEmpty(c.WhyJustification)),
    "All recommendation cards contain What/How/Why fields");

var copilot = recEngine.AskCopilot(new CopilotQueryRequest("dl-sector12", "family-sensitive", "Can I take my toddler to the park at 5 PM?"));
Assert(copilot.DirectAnswer.Contains("PM2.5", StringComparison.OrdinalIgnoreCase), "Copilot returns telemetry-grounded response");

var iaqService = new IaqAndSustainabilityService(telemetry);
var sealedEst = iaqService.EstimateIndoorAir(new IaqEstimateRequest("dl-sector12", 320, "sealed", "closed_hvac", "auto_high", false, false));
var openEst = iaqService.EstimateIndoorAir(new IaqEstimateRequest("dl-sector12", 320, "open", "natural", "off", true, true));
Assert(sealedEst.EstimatedIndoorPm25 < openEst.EstimatedIndoorPm25,
    "Sealed + HEPA indoor PM2.5 estimate is significantly lower than open + incense");

var toggledRoom = iaqService.ToggleRoomDevice("kitchen-zone");
Assert(toggledRoom.DeviceActive, "Kitchen exhaust hood toggles ON");

var commuteBefore = iaqService.GetCommuteOverview("dl-sector12");
var commuteAfter = iaqService.ToggleErrandBundle("dl-sector12");
Assert(commuteAfter.TotalCo2AvoidedKg > commuteBefore.TotalCo2AvoidedKg,
    "Errand batching increases CO2 avoided");

var communityAfter = iaqService.SubmitIncident(
    new CreateIncidentRequest("Open Biomass Burning", "Sector 12", "Smoke test"),
    "dl-sector12");
Assert(communityAfter.Incidents.Count == 4, "Incident submission adds to live incident log");

Console.WriteLine($"\nTest Summary: {passed} passed, {failed} failed.");
return failed == 0 ? 0 : 1;
