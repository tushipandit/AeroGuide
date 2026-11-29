# AeroGuide — AI-Powered Air Quality Assistance & Sustainability Platform

AeroGuide is a full-stack `.NET 10` + `React 19` + `TypeScript` + `Tailwind CSS` solution implementing the **Atmospheric Intelligence** platform from [air_quality_assistance_project_plan.md](file:///E:/AeroGuide/air_quality_assistance_project_plan.md) and [DESIGN.md](file:///E:/AeroGuide/stitch_responsive_cross_platform_app/atmospheric_intelligence/DESIGN.md).

## Solution Structure

- `AeroGuide.sln` — Visual Studio / .NET solution file
- `src/AeroGuide.Api/` — ASP.NET Core Minimal API serving live telemetry, recommendation engine, IAQ estimation, commute optimization, community action endpoints, and compiled SPA assets from `wwwroot/`
- `src/AeroGuide.Web/` — Vite + React + TypeScript + Tailwind CSS frontend
- `tests/AeroGuide.Api.Tests/` — Service-level verification suite
- `publish/` — Ready-to-run published application bundle (`AeroGuide.Api.exe` / `AeroGuide.Api.dll` + `wwwroot/`)

## Running the Solution

### Run from the `publish` folder
```powershell
cd E:\AeroGuide\publish
.\AeroGuide.Api.exe
```
Then open `http://localhost:5180` in your browser.

### Run from source
```powershell
# Build frontend into src/AeroGuide.Api/wwwroot
npm run build --prefix E:\AeroGuide\src\AeroGuide.Web

# Run backend + SPA host
dotnet run --project E:\AeroGuide\src\AeroGuide.Api\AeroGuide.Api.csproj
```

### Run tests
```powershell
dotnet run --project E:\AeroGuide\tests\AeroGuide.Api.Tests\AeroGuide.Api.Tests.csproj
```

### Re-publish
```powershell
npm run build --prefix E:\AeroGuide\src\AeroGuide.Web
dotnet publish E:\AeroGuide\AeroGuide.sln -c Release -o E:\AeroGuide\publish
```
