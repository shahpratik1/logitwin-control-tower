# LogiTwin Control Tower

### A logistics digitalization prototype

Fleet visibility · Warehouse operations · Scenario validation · Innovation portfolio

**Pratik Shah** · [Live demo](https://logitwin-web.onrender.com) · [GitHub repository](https://github.com/shahpratik1/logitwin-control-tower)

---

## 1 · One operational picture

LogiTwin brings core logistics views into one workspace:

- Fleet positions and statuses on an OpenStreetMap-backed map
- Order and warehouse records, including dock availability and utilization
- Shared API and persistent SQLite data for the local demo

The map uses public OpenStreetMap tiles and attribution. Live telematics and external WMS/ERP connections are not implemented.

![Fleet overview showing vehicle positions on OpenStreetMap](docs/screenshots/fleet-map.png)

---

## 2 · Test a disruption without changing source records

The Digital Twin page advances a separate simulation overlay:

1. A tick updates one simulated vehicle’s position, status, and fuel.
2. Scenario events are persisted and shown in event history.
3. A breakdown marks a simulated vehicle for maintenance; other supported incident types are recorded.
4. Reset clears the overlay and event log, returning fleet reads to operational records.

This makes the scenario repeatable and keeps the demo isolated from its source fleet rows.

![Digital twin controls for operating mode, scenario advancement, and disruptions](docs/screenshots/digital-twin.png)

---

## Controlled environments: from an open door to affected batches

A dock door stays open, the cold chain zone warms past 8 °C, an alert fires and the affected batches are flagged. Closing the door restores the temperature, but the batches stay on hold for quality review.

This runs on simulated temperature, humidity and door readings. Connecting real sensors and validating the rules would be the next step.

---

## 3 · Put innovation ideas into a review workflow

The Innovation workbench turns **robotics** and **additive-manufacturing / 3D-printing** proposals into assessments linked to warehouse sites.

- Use site utilization and dock metrics as planning context.
- Persist a short proposal in the backend.
- Track the review as **screening**, **approved**, or **declined**.

This is an assessment workflow—not robot orchestration, printer control, or a claim that a business case has been approved.

![Innovation workbench with robotics and additive-manufacturing assessment forms](docs/screenshots/innovation-workbench.png)

---

## 4 · Full-stack foundation

| Layer | Implementation |
|---|---|
| Web | Next.js 14, React, Tailwind CSS |
| Maps | React Leaflet and OpenStreetMap tiles |
| API | Rust, Axum, SQLx |
| Persistence | SQLite migrations and a separate simulation-state table |
| Validation | Rust tests, frontend type-check/build, GitHub Actions |

The demo has no external service dependency for its operational records. OpenStreetMap tile loading does require internet access.

---

## 5 · Demo and next integration boundary

**Try it:** [`QUICKSTART.md`](QUICKSTART.md) · **API examples:** [`docs/api-examples.md`](docs/api-examples.md) · **Walkthrough:** [`.github/DEMO.md`](.github/DEMO.md)

The next production step is to connect governed WMS/ERP and telematics interfaces, then validate data ownership, security, and operational safety before exposing workflows to real sites. Robotics and additive manufacturing would require separate equipment integrations and approval controls.

---

**Source:** [shahpratik1/logitwin-control-tower](https://github.com/shahpratik1/logitwin-control-tower)
