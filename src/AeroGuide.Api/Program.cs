using AeroGuide.Api.Models;
using AeroGuide.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<AtmosphericTelemetryService>();
builder.Services.AddSingleton<RecommendationEngineService>();
builder.Services.AddSingleton<IaqAndSustainabilityService>();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});

var app = builder.Build();

app.UseCors();
app.UseDefaultFiles();
app.UseStaticFiles();

var api = app.MapGroup("/api");

api.MapGet("/health", () => Results.Ok(new
{
    status = "healthy",
    service = "AeroGuide Atmospheric Intelligence API",
    timestampUtc = DateTime.UtcNow
}));

// Component 1: City -> Zone -> Station Disaggregation & Live Telemetry
api.MapGet("/locations", (AtmosphericTelemetryService telemetry) =>
    Results.Ok(telemetry.GetDirectory()));

api.MapGet("/telemetry/search", (string? q, AtmosphericTelemetryService telemetry) =>
    Results.Ok(telemetry.SearchStations(q ?? string.Empty)));

api.MapGet("/telemetry/station/{stationId?}", (string? stationId, AtmosphericTelemetryService telemetry) =>
    Results.Ok(telemetry.GetStation(stationId)));

// Component 2: GenAI Recommendation Engine & Clinical Copilot
api.MapGet("/profiles", (RecommendationEngineService engine) =>
    Results.Ok(engine.GetProfiles()));

api.MapGet("/recommendations", (string? stationId, string? profileId, RecommendationEngineService engine) =>
    Results.Ok(engine.GetRecommendations(stationId, profileId)));

api.MapPost("/copilot/ask", (CopilotQueryRequest req, RecommendationEngineService engine) =>
{
    if (string.IsNullOrWhiteSpace(req.Question))
    {
        return Results.BadRequest(new { error = "Question must not be empty." });
    }
    return Results.Ok(engine.AskCopilot(req));
});

// Component 3: Indoor Air Quality (IAQ) Guidance & Smart Estimator
api.MapGet("/iaq", (string? stationId, IaqAndSustainabilityService iaq) =>
    Results.Ok(iaq.GetIaqOverview(stationId)));

api.MapPost("/iaq/estimate", (IaqEstimateRequest req, IaqAndSustainabilityService iaq) =>
    Results.Ok(iaq.EstimateIndoorAir(req)));

api.MapPost("/iaq/rooms/{roomId}/toggle", (string roomId, IaqAndSustainabilityService iaq) =>
    Results.Ok(iaq.ToggleRoomDevice(roomId)));

api.MapPost("/iaq/rooms", (CreateRoomRequest req, IaqAndSustainabilityService iaq) =>
    Results.Ok(iaq.AddRoom(req)));

api.MapPost("/iaq/checklist/{itemId}/toggle", (string itemId, IaqAndSustainabilityService iaq) =>
    Results.Ok(iaq.ToggleIaqChecklist(itemId)));

// Component 4: Sustainable Commute & Routine Planners
api.MapGet("/commute", (string? stationId, string? departureWindow, string? origin, string? destination, IaqAndSustainabilityService svc) =>
    Results.Ok(svc.GetCommuteOverview(stationId, departureWindow, origin, destination)));

api.MapPost("/commute/habits/{habitId}/toggle", (string habitId, string? stationId, IaqAndSustainabilityService svc) =>
    Results.Ok(svc.ToggleHabit(habitId, stationId)));

api.MapPost("/commute/routes/{routeId}/lock", (string routeId, string? stationId, IaqAndSustainabilityService svc) =>
    Results.Ok(svc.LockRoute(routeId, stationId)));

api.MapPost("/commute/bundle/toggle", (string? stationId, IaqAndSustainabilityService svc) =>
    Results.Ok(svc.ToggleErrandBundle(stationId)));

api.MapPost("/commute/swap", (string? stationId, IaqAndSustainabilityService svc) =>
    Results.Ok(svc.SwapEndpoints(stationId)));

// Component 5: Community Action & RWA Micro-Reports
api.MapGet("/community", (string? stationId, IaqAndSustainabilityService svc) =>
    Results.Ok(svc.GetCommunityOverview(stationId)));

api.MapPost("/community/challenge/toggle", (string? stationId, IaqAndSustainabilityService svc) =>
    Results.Ok(svc.ToggleChallengeJoin(stationId)));

api.MapPost("/community/incidents", (CreateIncidentRequest req, string? stationId, IaqAndSustainabilityService svc) =>
    Results.Ok(svc.SubmitIncident(req, stationId)));

app.MapFallbackToFile("index.html");

app.Run();

public partial class Program { }
