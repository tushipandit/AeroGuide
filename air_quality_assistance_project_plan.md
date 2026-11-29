# Project Plan: AeroGuide — AI-Powered Air Quality Assistance & Sustainability Platform

## 1. Executive Summary
**AeroGuide** is a hyper-local, real-time air quality intelligence and personal sustainability assistant. Moving beyond passive AQI (Air Quality Index) numbers, AeroGuide translates live environmental data into actionable, scientifically justified guidance for both outdoor exposure and indoor air management, empowering citizens to protect their health and actively reduce their personal pollution footprint.

---

## 2. Target Users
The platform is designed around four primary user personas:

1. **Vulnerable & Health-Sensitive Individuals:** People with asthma, COPD, cardiovascular conditions, pregnant women, children, and the elderly who require immediate alerts and strict exposure mitigation.
2. **Daily Commuters & Outdoor Enthusiasts:** Runners, cyclists, office commuters, and outdoor workers looking to optimize travel routes and exercise timings based on hourly pollution dips.
3. **Eco-Conscious Citizens & Households:** Individuals and families seeking practical ways to improve indoor air quality (IAQ) and adopt low-emission daily habits.
4. **Local Community Advocates & Micro-Planners:** Resident Welfare Associations (RWAs), school administrators, and local leaders needing ward/neighborhood-level data to organize localized green interventions.

---

## 3. City-Wise Disaggregation Strategy
Air quality varies drastically within the same city due to traffic bottlenecks, industrial zones, construction dust, and green cover. AeroGuide implements **Hyper-Local Disaggregation**:

* **City $\rightarrow$ Zone/Ward $\rightarrow$ Hyper-Local Pin:** Users can view macro city-level trends down to specific neighborhoods or monitoring stations.
* **Pollutant Breakdown:** Instead of a single aggregate AQI score, the system disaggregates data into specific pollutants:
  * **$\text{PM}_{2.5}$ & $\text{PM}_{10}$:** Dust, construction, vehicular exhaust, and biomass burning.
  * **$\text{NO}_2$ & $\text{CO}$:** Heavy traffic corridors and industrial emissions.
  * **$\text{O}_3$ (Ground-level Ozone):** Afternoon sunlight reacting with vehicular pollutants.
  * **$\text{SO}_2$:** Industrial and power generation zones.
* **Contextual Profiling:** Categorizes city zones (e.g., *Industrial Belt, High-Traffic Commercial Hub, Residential Green Zone*) to tailor recommendations accurately.

---

## 4. Core System Components

### Component 1: Real-Time Air Quality Data Integration & Transparency
* **Data Ingestion:** Aggregates live feeds via REST APIs from government monitoring networks (e.g., CPCB/SAFAR in India, EPA AirNow), OpenAQ, satellite aerosol optical depth (AOD) data, and hyper-local low-cost IoT sensor networks.
* **Trust & Provenance UI:** Every reading displayed to the user explicitly includes:
  * **Exact Timestamp:** e.g., *"Updated 4 mins ago (21:28 IST)"*.
  * **Data Source & Station Name:** e.g., *"Source: CPCB Continuous Ambient Air Quality Monitoring Station (CAAQMS) — Sector 12 (1.8 km away)"*.
  * **Live Telemetry Indicator:** Visual pulse indicator showing real-time sync status and sensor calibration confidence.

### Component 2: GenAI-Powered Recommendation Engine
An LLM-backed contextual engine (utilizing Retrieval-Augmented Generation over WHO, EPA, and local health guidelines) that synthesizes live pollutant levels, weather data (wind speed, humidity), and user health profiles.
* **Structured Output Framework ("What $\rightarrow$ How $\rightarrow$ Why"):**
  * **What should you do:** Clear, immediate directive (e.g., *"Reschedule your 6:00 PM outdoor run to 7:30 AM tomorrow"*).
  * **How should you do it:** Step-by-step execution (e.g., *"Use an N95/KN95 mask if commuting via main arterial roads; switch car AC to recirculation mode"*).
  * **Justification (Why):** Data-backed reasoning (e.g., *"$\text{PM}_{2.5}$ is currently $185\ \mu\text{g/m}^3$ ($3.7\times$ the WHO safe limit) due to evening traffic congestion and low wind speeds ($3\text{ km/h}$) trapping pollutants near ground level"*).

### Component 3: Indoor Air Quality (IAQ) Guidance & Estimator
Since people spend ~80–90% of their time indoors, AeroGuide bridges outdoor data with indoor safety:
* **Indoor Air Quality Score (IAQ Index):**
  * Integrates directly with smart home air purifiers/monitors (via API/Matter) OR uses a **Smart Estimation Model** factoring in outdoor AQI, building ventilation type, window status, and indoor activities (cooking, incense, AC usage).
  * Displays a clear **"How Good Is Your Indoor Air?"** gauge (e.g., *Good: Estimated Indoor $\text{PM}_{2.5} \approx 22\ \mu\text{g/m}^3$ vs. Outdoor $160\ \mu\text{g/m}^3$*).
* **Actionable IAQ Guidance:**
  * **Smart Ventilation Windows:** Alerts users on exact hours when outdoor air is cleaner than indoor air, advising them to open windows for cross-ventilation.
  * **Purification & Mitigation:** Recommends HEPA purifier fan speeds, DIY box-fan filter setups, damp mopping (instead of dry sweeping), and exhaust fan usage during cooking.

### Component 4: Sustainable Routine Planners
Transforms passive awareness into active pollution reduction through personalized daily schedules:
* **Smart Commute & Errand Optimizer:** Suggests public transit, carpooling, EV/cycling routes through low-traffic green corridors, or batching errands to eliminate cold-start vehicular emissions.
* **Daily Green Habit Checklist:** Tailored micro-actions based on the city's dominant pollutant (e.g., if $\text{PM}_{10}$ is high, prompts users to cover exposed soil/construction materials or avoid leaf burning; if $\text{NO}_2$ is high, promotes off-peak travel).
* **Impact & Justification Tracker:** Quantifies the user's positive impact (e.g., *"Choosing metro over driving today prevented ~2.4 kg of $\text{CO}_2$ and 1.2 g of $\text{NO}_x$ emissions"*).

---

## 5. Actionable Framework: "What We Should Do" & Justifications

| Scenario / Trigger | What Should You Do (Action) | How Should You Do It (Execution) | Justification (Scientific & Data Rationale) |
| :--- | :--- | :--- | :--- |
| **High $\text{PM}_{2.5}$ Spike** ($>150\ \mu\text{g/m}^3$) | Minimize outdoor exertion & seal indoor spaces. | Close exterior windows; set air purifiers to *Auto/High*; wear a properly fitted N95 mask outdoors. | Fine particulate matter ($\le 2.5\ \mu\text{m}$) penetrates deep into lung alveoli and enters the bloodstream, triggering acute inflammation. |
| **High $\text{NO}_2$ During Rush Hour** | Alter commute route and cabin airflow. | Avoid congested highways; take tree-lined secondary roads; switch vehicle HVAC to *Recirculate*. | Recirculating cabin air reduces in-vehicle exposure to traffic-related $\text{NO}_2$ and ultrafine particles by up to $70\%$. |
| **Afternoon $\text{O}_3$ (Ozone) Peak** | Shift outdoor workouts to early morning. | Exercise before 9:00 AM when UV radiation is low and ozone hasn't formed. | Ground-level ozone forms when sunlight reacts with $\text{NO}_x$ and VOCs; masks do not filter ozone gas effectively. |
| **Community Pollution Reduction** | Eliminate open burning & reduce idling. | Compost garden/kitchen waste; turn off vehicle engines at red lights $>15\text{ seconds}$. | Open biomass burning causes severe localized $\text{PM}_{2.5}$ spikes; idling wastes fuel and emits concentrated exhaust at breathing height. |

---

## 6. Technical Architecture & Roadmap

### Phase 1: MVP (Weeks 1–4)
* Integrate real-time AQI APIs (CPCB/OpenAQ) with city-wise and station-wise disaggregation.
* Build transparent data cards displaying exact timestamps, distance to sensor, and source attribution.
* Implement baseline GenAI prompt pipeline for *"What / How / Why"* health recommendations.

### Phase 2: Indoor Guidance & Personalization (Weeks 5–8)
* Launch user health profiling (asthma, commuter type, home ventilation setup).
* Deploy the Indoor Air Quality Estimator and Smart Ventilation Window alerts.

### Phase 3: Sustainable Routine Planner & Community Insights (Weeks 9–12)
* Release daily commute & sustainable routine planner with emission-reduction justification metrics.
* Add neighborhood comparison dashboards for local community action.