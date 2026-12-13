# AeroGuide - Browser-Only Environmental Intelligence

AeroGuide is a static React 19 + TypeScript + Vite application. It retrieves public atmospheric and weather data in the browser, caches the selected location locally, and provides transparent source, forecast, and estimate labeling.

## Run locally

```powershell
cd E:\AeroGuide\src\AeroGuide.Web
npm install
npm run dev
```

Open `http://localhost:5173`.

## Production build

```powershell
npm run build --prefix E:\AeroGuide\src\AeroGuide.Web
```

The deployable static output is `src/AeroGuide.Web/dist`. The included `vercel.json` enables client-side route refresh.

For manual static hosting, upload the contents of the root `publish/` folder. It contains the generated site files and a Vercel rewrite rule.

## Deploy to Vercel

Import the repository into Vercel with the repository root as the project root. The root `vercel.json` installs the frontend dependencies, runs the Vite production build, publishes `src/AeroGuide.Web/dist`, and enables client-side route refresh. No serverless functions or secrets are required.

## Data and privacy

- Primary browser-accessible provider: Open-Meteo air-quality and weather APIs.
- Atmospheric pollutant values are modelled provider outputs and are never presented as ground-sensor observations.
- Indoor PM2.5 values are clearly labelled estimates.
- Location selection and preferences are stored only in browser local storage.
- No private API keys, application server, database, or Vercel Function is used.
