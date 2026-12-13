# PLAN.md
# AeroGuide — AI-Powered Air Quality Assistance & Sustainability Platform

**Project Type:** Frontend-only environmental intelligence platform  
**Frontend:** React + Vite + TypeScript  
**Hosting:** Vercel  
**Backend:** None  
**Database:** None  
**Data Processing:** Browser-side  
**Data Synchronization:** Client-side automated polling and refresh  
**Primary Objective:** Aggregate, normalize, analyze and visualize open-source air quality data to provide actionable environmental intelligence.

---

# 1. Project Vision

AeroGuide is a hyper-local air quality intelligence and personal sustainability platform that converts fragmented environmental datasets into understandable, actionable and location-specific information.

The application must go beyond displaying a standard AQI number.

It should enable users to:

- Monitor live air quality at city, zone, neighborhood and station levels.
- Understand individual pollutant concentrations.
- Compare pollution across geographical areas.
- Track historical pollution patterns.
- Understand the relationship between pollution and weather.
- Receive contextual outdoor and indoor air quality recommendations.
- Identify pollution hotspots and environmental risks.
- Plan healthier outdoor activities.
- Track sustainable lifestyle actions.
- Understand where every displayed measurement originates.

The application must remain fully functional as a static Vercel deployment without maintaining an application server.

# 2. Core Architectural Principles

## 2.1 Frontend-only architecture

The complete application runs in the user's browser.

The architecture consists of:

1. Vite application.
2. External public data APIs.
3. Browser-side data ingestion.
4. Browser-side normalization and filtering.
5. Client-side caching.
6. Visualization and analytics.
7. Rule-based recommendation engine.
8. Optional external LLM integration.

No application backend is required.

## 2.2 Data integrity

Every data record must retain:

- Original source.
- Monitoring station.
- Geographic coordinates.
- Original observation timestamp.
- Fetch timestamp.
- Pollutant name.
- Original measurement.
- Original measurement unit.
- Normalized measurement.
- Data quality status.
- Data freshness status.

Never present satellite estimates, model forecasts and ground sensor measurements as equivalent.

## 2.3 Progressive availability

The application must work even if some external sources are unavailable.

A failed source must not prevent other sources from loading.

Implement independent source adapters, timeout handling, retry policies and fallback mechanisms.

## 2.4 No fabricated data

The application must distinguish:

- Actual measured data.
- Satellite-derived estimates.
- Modelled atmospheric data.
- Forecast data.
- Estimated indoor air quality.
- Missing data.

Never replace missing measurements with invented values.

---

# 3. Technology Stack

| Layer | Technology |
|---|---|
| Framework | React 19+ |
| Build | Vite |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Components | shadcn/ui |
| Icons | Lucide React |
| Maps | Leaflet + React Leaflet |
| Charts | Recharts |
| Data fetching | Native Fetch API |
| Async state | TanStack Query |
| Local persistence | IndexedDB / localStorage |
| Geospatial processing | Turf.js |
| Date handling | date-fns |
| Validation | Zod |
| AI integration | Browser-side API integration, optional |
| Deployment | Vercel |
| Testing | Vitest + React Testing Library |
| Browser testing | Playwright |

All application business logic must execute inside the frontend.

Do not introduce Express, NestJS, ASP.NET Core, Flask, FastAPI or server-side database dependencies.

---

# 4. Data Source Registry

Implement a centralized data-source registry.

Every provider must have an independent adapter.

## 4.1 Primary air quality providers

### A. OpenAQ

Website: https://openaq.org/
Documentation: https://docs.openaq.org/

Purpose:
- Global air quality monitoring.
- Monitoring station discovery.
- Latest measurements.
- Historical measurements where available.
- Pollutant concentration.

Parameters:
- PM1 where available.
- PM2.5.
- PM10.
- NO2.
- SO2.
- CO.
- O3.
- NH3 where available.

Implementation:
- API v3.
- API key through Vite environment configuration when required.
- Paginated station discovery.
- Latest measurement retrieval.
- Historical measurement retrieval.

### B. CPCB India

Website: https://airquality.cpcb.gov.in/ccr/

Purpose:
- Indian monitoring station data.
- India-specific AQI.
- Pollutant concentration.
- Station-level information.

Implementation:
- Investigate officially available public endpoints and downloadable resources.
- Do not assume the public dashboard endpoints are stable or CORS-enabled.
- Prefer documented government datasets.
- Provide a provider availability indicator.
- Use OpenAQ as a supplementary source, not as a claim that it replaces CPCB.

### C. data.gov.in

Website: https://data.gov.in/

Purpose:
- Historical ambient air quality.
- Real-time AQI datasets where available.
- Government environmental datasets.

Implementation:
- Use published resource APIs.
- Configure API credentials if required.
- Support CSV downloads.
- Validate API availability and browser CORS compatibility.

### D. NASA Earthdata

Website: https://www.earthdata.nasa.gov/

Purpose:
- Aerosol optical depth.
- Atmospheric observations.
- Satellite-derived environmental measurements.

Implementation:
- Discover suitable public datasets.
- Support publicly accessible assets and compatible STAC endpoints.
- Keep satellite observations in a separate data category.
- Do not interpret AOD directly as ground-level PM2.5.

### E. Copernicus CAMS

Website: https://atmosphere.copernicus.eu/data

Purpose:
- Atmospheric composition.
- Historical reanalysis.
- Pollution forecasts.
- Aerosol and gaseous pollutant information.

Implementation:
- Use public browser-accessible datasets where available.
- Investigate data download and authentication requirements.
- Avoid depending on server-oriented authenticated endpoints from the browser.
- Support alternative public datasets where direct access is unavailable.

### F. Open-Meteo

Website: https://open-meteo.com/

Purpose:
- Current weather.
- Historical weather.
- Weather forecasts.

Parameters:
- Temperature.
- Relative humidity.
- Wind speed.
- Wind direction.
- Atmospheric pressure.
- Precipitation.

Implementation:
- Direct browser-side API calls.
- Location-based requests.
- Historical weather requests.
- Forecast synchronization.

### G. Other providers

Integrate additional providers through the same adapter architecture:

- NASA FIRMS: https://firms.modaps.eosdis.nasa.gov/
- EEA: https://www.eea.europa.eu/en/datahub
- US EPA: https://www.epa.gov/outdoor-air-quality-data
- Berkeley Earth: https://berkeleyearth.org/data/
- Sensor.Community: https://sensor.community/
- EDGAR: https://edgar.jrc.ec.europa.eu/
- WorldPop: https://www.worldpop.org/
- OpenStreetMap: https://www.openstreetmap.org/

These sources should be added according to their actual API, download, authentication and browser compatibility.

## 4.2 Source registry structure

Create a centralized source configuration.

Each source must include:

- Provider ID.
- Provider name.
- Data category.
- Base URL.
- API configuration.
- Authentication requirements.
- Supported parameters.
- Update frequency.
- Geographic coverage.
- License and attribution.
- Enabled status.
- Last successful synchronization.
- Current health status.

Example:

```typescript
interface DataSourceConfig {
  id: string;
  name: string;
  category: "ground" | "satellite" | "weather" | "emissions";
  enabled: boolean;
  baseUrl: string;
  requiresApiKey: boolean;
  updateInterval: number;
  supportedParameters: string[];
  attribution: string;
}
```

---

# 5. Application Architecture

Use a modular architecture with clear separation between source integration, data processing, analytics and presentation.

```text
AeroGuide/
│
├── public/
│   ├── favicon.svg
│   └── assets/
│
├── src/
│   │
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   └── providers.tsx
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── dashboard/
│   │   ├── air-quality/
│   │   ├── maps/
│   │   ├── charts/
│   │   ├── recommendations/
│   │   ├── indoor-air/
│   │   ├── sustainability/
│   │   └── common/
│   │
│   ├── pages/
│   │   ├── DashboardPage.tsx
│   │   ├── LiveAirQualityPage.tsx
│   │   ├── ExploreMapPage.tsx
│   │   ├── HistoricalAnalysisPage.tsx
│   │   ├── ForecastPage.tsx
│   │   ├── HealthAssistantPage.tsx
│   │   ├── IndoorAirPage.tsx
│   │   ├── SustainabilityPage.tsx
│   │   ├── CommunityPage.tsx
│   │   ├── DataSourcesPage.tsx
│   │   └── SettingsPage.tsx
│   │
│   ├── services/
│   │   ├── sources/
│   │   │   ├── openaq/
│   │   │   ├── cpcb/
│   │   │   ├── data-gov/
│   │   │   ├── nasa/
│   │   │   ├── cams/
│   │   │   ├── open-meteo/
│   │   │   ├── epa/
│   │   │   └── sensor-community/
│   │   │
│   │   ├── source-registry.ts
│   │   ├── source-orchestrator.ts
│   │   ├── location-service.ts
│   │   ├── geocoding-service.ts
│   │   └── cache-service.ts
│   │
│   ├── core/
│   │   ├── normalization/
│   │   ├── filtering/
│   │   ├── quality/
│   │   ├── aggregation/
│   │   ├── geospatial/
│   │   ├── aqi/
│   │   ├── analytics/
│   │   └── recommendations/
│   │
│   ├── hooks/
│   │   ├── useAirQuality.ts
│   │   ├── useWeather.ts
│   │   ├── useLocation.ts
│   │   ├── useForecast.ts
│   │   ├── useDataSources.ts
│   │   └── useAutoSync.ts
│   │
│   ├── store/
│   │   ├── app-store.ts
│   │   ├── location-store.ts
│   │   ├── filter-store.ts
│   │   └── preferences-store.ts
│   │
│   ├── types/
│   │   ├── air-quality.ts
│   │   ├── weather.ts
│   │   ├── sources.ts
│   │   └── recommendations.ts
│   │
│   ├── utils/
│   │   ├── date.ts
│   │   ├── units.ts
│   │   ├── distance.ts
│   │   └── validation.ts
│   │
│   └── styles/
│       └── globals.css
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vercel.json
├── README.md
└── PLAN.md
```

---

# 6. Data Ingestion Engine

This is the most important technical component.

Create a browser-side data ingestion engine that independently retrieves information from all enabled providers.

## 6.1 Provider adapter contract

Every provider must implement a common interface.

```typescript
interface DataProvider {
  id: string;

  isAvailable(): Promise<boolean>;

  fetchLatest(
    location: GeoLocation
  ): Promise<RawAirQualityRecord[]>;

  fetchHistorical?(
    location: GeoLocation,
    startDate: string,
    endDate: string
  ): Promise<RawAirQualityRecord[]>;

  fetchStations?(
    location: GeoLocation
  ): Promise<MonitoringStation[]>;

  getAttribution(): SourceAttribution;
}
```

Optional operations must be supported because providers do not offer identical capabilities.

## 6.2 Parallel synchronization

When the application starts:

1. Identify the selected location.
2. Load cached data.
3. Start enabled provider requests concurrently.
4. Apply request timeouts.
5. Normalize successful responses.
6. Validate measurements.
7. Merge compatible records.
8. Update application state.
9. Persist successful results in IndexedDB.
10. Update source synchronization status.

One provider failure must not interrupt other requests.

Use `Promise.allSettled()` rather than `Promise.all()`.

## 6.3 Synchronization schedule

Recommended initial configuration:

| Data type | Refresh interval |
|---|---:|
| Ground-level air quality | 5 minutes |
| Weather | 10 minutes |
| Station metadata | 24 hours |
| Satellite data | 3–6 hours or provider schedule |
| Historical records | On demand |
| Forecast data | 30–60 minutes |
| Source health | 5 minutes |

These are client polling intervals, not guarantees that providers publish new measurements at that frequency.

Implement:
- Visibility-aware polling.
- Network connectivity detection.
- Exponential retry.
- Request deduplication.
- AbortController cancellation.
- Manual refresh.
- Last successful synchronization.
- Stale-data indicators.

Avoid aggressive polling and respect provider rate limits.

## 6.4 Browser execution limitations

Because the project has no backend:

- APIs must permit browser-origin requests through CORS.
- Public datasets must be accessible without server-side processing.
- API secrets cannot be protected in Vite environment variables.
- Large satellite datasets must be downloaded selectively.
- Long-running data collection cannot continue after users close the application.

If a provider requires protected credentials, use a user-provided key with a clear warning or omit that integration from the frontend-only deployment.

Never expose private API keys in the VITE_ environment.

---

# 7. Data Normalization and Filtering

Different providers return different formats, measurement units and timestamps.

Create a unified data model.

## 7.1 Normalized measurement

```typescript
interface AirQualityMeasurement {
  id: string;

  parameter:
    | "pm1"
    | "pm25"
    | "pm10"
    | "no2"
    | "so2"
    | "co"
    | "o3"
    | "nh3";

  value: number;
  unit: string;

  originalValue: number;
  originalUnit: string;

  observedAt: string;
  fetchedAt: string;

  latitude: number;
  longitude: number;

  stationId?: string;
  stationName?: string;

  sourceId: string;
  sourceName: string;

  measurementType:
    | "ground_observation"
    | "satellite"
    | "modelled"
    | "forecast";

  qualityStatus:
    | "valid"
    | "suspect"
    | "invalid"
    | "unverified";
}
```

## 7.2 Filtering capabilities

Allow users to filter by:

- City.
- State.
- Country.
- Geographic radius.
- Monitoring station.
- Pollutant.
- Data source.
- Date range.
- Observation frequency.
- Measurement type.
- Data quality.
- Data freshness.

## 7.3 Geographic disaggregation

Support:

```text
Country
  └── State
      └── City
          └── Zone / Ward
              └── Neighborhood
                  └── Monitoring Station
```

Use geographic boundaries only when reliable boundary datasets are available.

Use monitoring station coordinates for actual observations.

Do not assign a station reading to an entire neighborhood without making the spatial aggregation method clear.

## 7.4 Duplicate measurement handling

Different providers may expose the same underlying station measurement.

Implement duplicate detection using:

- Station identity.
- Coordinates.
- Pollutant.
- Observation timestamp.
- Measurement value.
- Provider identity.

Preserve the original records.

Do not simply average all provider records.

Use source priority and quality metadata to select the representative measurement. Allow users to inspect alternative measurements.

---

# 8. AQI Calculation Engine

Implement pollutant-specific AQI calculations.

Support:

- Indian CPCB AQI.
- US EPA AQI.
- WHO guideline comparisons.

Important:

AQI systems have different breakpoints and averaging periods.

Never combine CPCB and US EPA calculations into one universal AQI.

Store the calculation standard alongside each AQI result.

For India, implement CPCB pollutant breakpoints and averaging requirements.

For US AQI, implement EPA breakpoints.

Where insufficient pollutant measurements exist, display:

- Available pollutant AQI.
- Missing pollutant information.
- Overall AQI availability.
- Calculation standard.

Never infer a complete AQI when required inputs are missing.

Provide a transparent pollutant breakdown.

---

# 9. Main Application Modules

## Module 1: Executive Dashboard

Route: `/`

Build a high-quality environmental intelligence dashboard.

Display:

- Current AQI.
- Selected city and location.
- Overall air quality category.
- Dominant pollutant.
- Current PM2.5.
- Current PM10.
- NO2.
- SO2.
- CO.
- O3.
- Temperature.
- Humidity.
- Wind speed.
- Last updated time.
- Closest monitoring station.
- Source attribution.
- Data freshness.
- Nearby pollution hotspots.

Dashboard sections:

1. Current air quality overview.
2. Pollutant concentration cards.
3. Hourly air quality chart.
4. Air quality map.
5. Weather and pollution relationship.
6. Health recommendations.
7. Daily pollution trend.
8. Data-source availability.

Every card must support navigation to its detailed analysis.

## Module 2: Live Air Quality Explorer

Route: `/air-quality`

Features:

- Live pollutant measurements.
- City and station selection.
- Search by location.
- Radius-based filtering.
- Pollutant selection.
- Monitoring station comparison.
- Source comparison.
- Last observation timestamp.
- Measurement quality.

Display actual observation times rather than treating fetch times as observation times.

## Module 3: Interactive Pollution Map

Route: `/map`

Use Leaflet with OpenStreetMap tiles.

Features:

- Interactive map.
- Station markers.
- Color-coded air quality categories.
- Heatmap layer where spatially supported.
- Pollutant overlays.
- City boundaries.
- Industrial zones where available.
- Traffic corridors.
- Nearby monitoring stations.
- User's current location with permission.

Map filters:

- PM2.5.
- PM10.
- NO2.
- SO2.
- CO.
- O3.
- AQI.
- Data source.

Clicking a marker should display:

- Station name.
- Coordinates.
- Distance from selected location.
- Latest available measurement.
- Measurement timestamp.
- Source.
- Historical trend.

Important: Do not interpolate a pollution heatmap from a handful of monitoring stations without indicating that the surface is estimated.

## Module 4: Historical Pollution Analysis

Route: `/history`

Features:

- Last 24 hours.
- Last 7 days.
- Last 30 days.
- Last 90 days.
- Last 12 months.
- Custom date range.

Visualizations:

- Hourly trends.
- Daily averages.
- Monthly comparisons.
- Seasonal comparisons.
- Pollutant-wise distribution.
- Station comparisons.
- Pollution peak detection.
- Year-over-year analysis.

Use source-supported historical data.

Clearly identify gaps in historical coverage.

## Module 5: Pollution Forecasting

Route: `/forecast`

Implement two separate forecast capabilities.

A. Provider-based forecast:
- CAMS or other compatible forecast products.
- Forecast timestamps.
- Forecast pollutant concentrations.
- Forecast uncertainty where available.

B. Browser-side experimental prediction:
- XGBoost or lightweight TensorFlow.js model if an appropriate model is available.
- Historical pollutant values.
- Weather variables.
- Time and seasonal features.

Forecast periods:

- Next 6 hours.
- Next 24 hours.
- Next 48 hours.
- Next 72 hours.

Never label a model estimate as an official forecast.

If no trained model or reliable forecast source exists, clearly communicate that forecasting is unavailable.

## Module 6: Health and AI Assistant

Route: `/assistant`

Implement a contextual recommendation engine.

The engine should follow:

WHAT → HOW → WHY

Example:

WHAT:
Reduce prolonged outdoor physical activity during elevated PM2.5 conditions.

HOW:
Move intensive exercise indoors and check the next available cleaner-air period.

WHY:
The latest nearby monitoring station reports elevated fine particulate matter.

Recommendation context:

- Current pollutants.
- AQI category.
- Weather conditions.
- Selected location.
- Time of day.
- User-selected activity.
- User-selected sensitivity preferences.

### Recommendation implementation

Start with a deterministic rule-based engine.

Rules should be based on published WHO, CPCB and EPA guidance.

Add an optional LLM integration only after the deterministic recommendation system works.

If an LLM is used:

- Pass only validated measurements.
- Include source timestamps.
- Include applicable guidelines.
- Require structured JSON output.
- Reject unsupported medical claims.
- Never expose API secrets.
- Clearly identify AI-generated explanations.

Do not present the platform as a medical diagnostic service.

Health-sensitive profile settings must be optional and stored locally.

## Module 7: Indoor Air Quality Estimator

Route: `/indoor-air`

Inputs:

- Outdoor PM2.5.
- Building ventilation type.
- Window status.
- Air purifier availability.
- Filter type.
- Cooking activity.
- Smoking or incense activity.
- Indoor occupancy.

Outputs:

- Estimated indoor air quality.
- Estimated indoor PM2.5.
- Outdoor versus indoor comparison.
- Window ventilation recommendation.
- Purifier usage guidance.

The estimator must be clearly labelled as an estimate, not an actual indoor measurement.

Support smart device integrations only when publicly accessible APIs exist.

## Module 8: Sustainable Routine Planner

Route: `/sustainability`

Features:

- Daily sustainable habit checklist.
- Outdoor activity planner.
- Commute planning.
- Public transport recommendations.
- Carpooling suggestions.
- Vehicle idling reduction.
- Waste burning prevention.
- Community environmental actions.

Include estimated emission reduction metrics only when a documented calculation methodology and input assumptions are available.

Clearly label estimates and avoid claiming measured personal emission reductions.

## Module 9: Community Insights

Route: `/community`

Features:

- City pollution comparison.
- Neighborhood pollution comparison.
- High-pollution zones.
- Historical pollution hotspots.
- Industrial area comparisons.
- Community intervention suggestions.
- School and residential area monitoring.

Where ward-level information is unavailable, use the closest available spatial resolution and disclose it.

## Module 10: Data Sources and Transparency

Route: `/data-sources`

This is a critical feature.

Display every integrated provider.

For each provider show:

- Provider name.
- Data type.
- Geographic coverage.
- Supported pollutants.
- API availability.
- Last successful synchronization.
- Latest observation timestamp.
- Number of records fetched.
- Current status.
- Data attribution.
- Licensing information.

Possible statuses:

- Connected.
- Synchronizing.
- Available.
- Rate limited.
- Temporarily unavailable.
- CORS blocked.
- Authentication required.
- Stale data.

Allow users to inspect the original source information for individual readings.

---

# 10. User Location and Personalization

Use the browser Geolocation API.

Request permission only after the user chooses location-based functionality.

Provide manual location search as a fallback.

Default location selection:

1. Previously selected location.
2. Browser geolocation with consent.
3. Manually selected city.
4. Application onboarding location.

Support:

- Country.
- State.
- City.
- Coordinates.
- Radius.
- Monitoring station.

Store non-sensitive user preferences locally.

Do not assume a particular city when geolocation is unavailable.

---

# 11. Browser Storage and Caching

Since there is no database, implement browser storage.

Use IndexedDB for larger datasets.

Use localStorage for small settings.

Recommended structure:

```text
IndexedDB: aeroguide-db

Stores:

air-quality-current
air-quality-history
monitoring-stations
weather-observations
forecasts
satellite-observations
source-status
geographic-data

LocalStorage:

selected-location
user-preferences
dashboard-filters
theme
```

Caching requirements:

- Cache successful responses.
- Store observation and fetch timestamps separately.
- Avoid duplicate network requests.
- Display cached data immediately on application load.
- Refresh data in the background.
- Retain a bounded historical dataset.
- Allow users to clear cached information.
- Never overwrite newer observations with older records.

Important: Browser data is local to each device and browser profile. It is not shared between users and does not provide centralized historical storage.

---

# 12. UI/UX Design Requirements

Design AeroGuide as a modern environmental intelligence platform.

## Visual direction

Use a professional, clean and data-centric design.

Suggested aesthetic:

- Deep navy and slate backgrounds.
- Light neutral surfaces.
- Teal and cyan environmental accents.
- Green for good air quality.
- Yellow for moderate conditions.
- Orange for unhealthy-for-sensitive-groups conditions.
- Red for unhealthy conditions.
- Purple for hazardous or specialized analytical information.

Avoid unnecessary gradients and excessive animations.

Prioritize readability and accessibility.

## Main navigation

```text
AeroGuide

Overview
Live Air Quality
Explore Map
Historical Analysis
Forecast
Health Assistant
Indoor Air
Sustainability
Community
Data Sources
Settings
```

## Dashboard layout

Header:
- AeroGuide logo.
- Location selector.
- Current local time.
- Synchronization status.
- Notification indicator.
- User preferences.

Main content:
- AQI overview.
- Pollutant cards.
- Interactive pollution map.
- Historical charts.
- Weather conditions.
- Recommendations.

Sidebar:
- Main navigation.
- Selected location.
- Quick data-source health summary.

Responsive design:
- Desktop.
- Tablet.
- Mobile.

The application must be usable on mobile without losing important pollutant information.

---

# 13. Performance and Reliability

Implement:

- Lazy-loaded routes.
- Dynamic imports.
- Component-level loading states.
- API request deduplication.
- Response caching.
- Request timeouts.
- Retry with exponential backoff.
- Rate-limit handling.
- Data validation.
- Error boundaries.
- Offline indicators.
- Browser visibility detection.

Use `Promise.allSettled()` for independent source integrations.

Use TanStack Query for request lifecycle management.

Avoid downloading entire global datasets when the user needs only a specific geographic area.

For large historical datasets, request only the selected time period and location.

---

# 14. Security and Privacy

Because Vite applications are public static applications:

- All VITE_ environment variables are exposed in the built frontend.
- Never place private API secrets in frontend environment variables.
- Never assume a Vercel static deployment protects credentials.
- Avoid embedding private tokens in source code.
- Use only APIs explicitly suitable for browser access.
- Prefer public datasets and authentication-free endpoints.
- Do not store sensitive health information unnecessarily.
- Keep personal preferences local.
- Request geolocation permission explicitly.

If a provider requires confidential credentials or server-side authentication, document it as an unsupported direct-browser integration.

Do not introduce a Vercel Function, serverless API, proxy or backend as an invisible workaround. Such components violate the frontend-only requirement.

---

# 15. Vercel Deployment

The project must deploy as a standard Vite static application.

Build command:

```bash
npm run build
```

Output directory:

```text
dist
```

Vercel configuration:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

Configure environment variables for public, non-secret configuration only.

Example `.env.example`:

```env
VITE_APP_NAME=AeroGuide
VITE_DEFAULT_COUNTRY=IN
VITE_DEFAULT_LANGUAGE=en
VITE_DATA_REFRESH_INTERVAL=300000
VITE_ENABLE_OPENAQ=true
VITE_ENABLE_CPCB=true
VITE_ENABLE_OPEN_METEO=true
VITE_ENABLE_NASA=false
VITE_ENABLE_CAMS=false
```

All provider integrations must gracefully handle missing configuration.

Verify that the deployment contains no serverless functions.

---

# 16. Development Roadmap

## Phase 1 — Foundation and Data Infrastructure

Duration: Week 1

Tasks:

1. Initialize React + Vite + TypeScript.
2. Configure Tailwind and shadcn/ui.
3. Create the application layout and routing.
4. Create normalized data models.
5. Implement the source registry.
6. Implement OpenAQ integration.
7. Implement Open-Meteo integration.
8. Implement data normalization.
9. Implement error handling.
10. Implement browser caching.
11. Implement automatic synchronization.
12. Create the Data Sources page.

Deliverable:

A functioning frontend that retrieves actual air quality and weather measurements.

## Phase 2 — Air Quality Intelligence Dashboard

Duration: Week 2

Tasks:

1. Implement location selection.
2. Implement station discovery.
3. Implement pollutant cards.
4. Implement AQI calculations.
5. Implement data filtering.
6. Implement station comparisons.
7. Implement interactive map.
8. Implement hourly and daily charts.
9. Implement measurement provenance.
10. Implement historical analysis.

Deliverable:

A working air quality monitoring and analytics application.

## Phase 3 — Additional Environmental Data

Duration: Week 3

Tasks:

1. Integrate CPCB datasets where browser-accessible.
2. Integrate data.gov.in resources.
3. Investigate NASA satellite datasets.
4. Integrate CAMS where compatible.
5. Add emission inventory datasets.
6. Add fire monitoring data.
7. Add geographic overlays.
8. Implement source comparison.
9. Improve data quality validation.

Deliverable:

A multi-source environmental intelligence platform.

## Phase 4 — AI and Personal Guidance

Duration: Week 4

Tasks:

1. Implement rule-based health recommendations.
2. Implement contextual What / How / Why cards.
3. Add user preference settings.
4. Implement indoor air quality estimation.
5. Add ventilation recommendations.
6. Implement sustainable habit checklist.
7. Add commute recommendations.
8. Implement community insights.

Deliverable:

A personalized air quality assistance platform.

## Phase 5 — Forecasting and Optimization

Duration: Week 5

Tasks:

1. Integrate supported provider forecasts.
2. Implement forecast visualizations.
3. Add experimental browser-side prediction.
4. Implement trend analysis.
5. Add pollution hotspot identification.
6. Optimize large datasets.
7. Improve mobile experience.
8. Validate source reliability.

Deliverable:

An advanced air quality intelligence application.

## Phase 6 — Testing and Deployment

Duration: Week 6

Tasks:

1. Test all source adapters independently.
2. Test API failures and CORS errors.
3. Test missing and stale measurements.
4. Test pollutant unit normalization.
5. Validate AQI calculations.
6. Test geographical filters.
7. Test historical charts.
8. Test mobile responsiveness.
9. Run production build.
10. Deploy to Vercel.
11. Validate the deployed application.
12. Document data sources and limitations.

Deliverable:

Production-ready Vercel-hosted AeroGuide.

---

# 17. Acceptance Criteria

The application is considered complete when:

## Data integration

- Multiple independent data sources are integrated.
- Each provider can fail independently.
- Real measurements are displayed.
- Source attribution is available.
- Observation timestamps are accurate.
- Unit conversions are validated.
- Historical and live data are distinguishable.

## User experience

- Users can select a location.
- Users can filter pollutants.
- Users can compare monitoring stations.
- Users can explore the map.
- Users can inspect historical trends.
- Users can view recommendations.
- Users can understand data freshness.

## Technical

- No backend is required.
- No database server is required.
- No Vercel Functions are required.
- Application builds successfully.
- Application deploys successfully on Vercel.
- Browser refresh works on every route.
- Application handles unavailable APIs.
- Application works with cached information when offline.

## Scientific integrity

- AQI standards are explicitly identified.
- Satellite data is not misrepresented as ground measurements.
- Forecasts are distinguished from observations.
- Indoor estimates are distinguished from sensor readings.
- Health guidance references credible public-health sources.
- Missing data is never fabricated.

---

# 18. Final Product Definition

AeroGuide must become a complete browser-based environmental intelligence application rather than another AQI dashboard.

The final experience should answer five important questions:

1. **What is happening?**  
   Understand current air pollution in the selected location.

2. **Where is it happening?**  
   Identify affected neighborhoods, stations and pollution hotspots.

3. **Why is it happening?**  
   Analyze pollutants, weather, emissions and environmental conditions.

4. **What should I do?**  
   Receive contextual guidance for outdoor exposure and indoor air quality.

5. **How can I improve it?**  
   Identify practical sustainable actions and community-level interventions.

**Primary architectural constraint: The entire AeroGuide application must run as a Vite-built static frontend hosted on Vercel. All data retrieval, filtering, normalization, analytics, caching and recommendation logic must execute in the browser. No application backend or server-side processing is permitted.**

End of Plan.
