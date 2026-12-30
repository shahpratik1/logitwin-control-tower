# Short Demo Walkthrough

Use the local simulation database so the walkthrough does not depend on, or modify, live operations data.

## 45–60 second sequence

| Time | Page | Show |
|---|---|---|
| 0:00–0:10 | `/fleet` | OpenStreetMap tiles, vehicle markers/popups, and the corresponding fleet rows. Mention that the map requires internet and includes OSM attribution. |
| 0:10–0:20 | `/warehouse` or `/orders` | Show the operational records loaded from the persistent demo database. |
| 0:20–0:32 | `/simulation` | Confirm simulation mode, run one tick, and show the persisted event. |
| 0:32–0:42 | `/simulation` | Inject a vehicle breakdown. Explain that this changes only the simulation shadow state, not the operational vehicle row. |
| 0:42–0:52 | `/innovation` | Show the site-linked robotics and additive-manufacturing assessment queue and its screening/approval workflow. Do not imply equipment is connected or controlled. |
| 0:52–1:00 | `/simulation` | Reset the scenario and show that the simulation overlay and event history are cleared. |

## Voice-over

> “LogiTwin is a logistics operations prototype built with Next.js, Rust, and SQLite. Fleet positions are plotted on an OpenStreetMap-backed view. The simulation advances a separate fleet shadow state and persists scenario events, so the demo can explore a breakdown without modifying operational vehicle records. The Innovation workbench turns robotics and additive-manufacturing ideas into site-linked assessments with a review status. These are planning workflows, not equipment integrations. The same API also serves warehouse, dock, and order data.”

## Before recording

1. Follow [`../QUICKSTART.md`](../QUICKSTART.md) and start in simulation mode.
2. Use demo data only; avoid showing private records, credentials, or environment configuration.
3. If you have advanced the simulation, click **Reset scenario** before the demo.
4. The fleet map needs network access to load public OpenStreetMap tiles.

The GitHub-hosted [pitch slideshow](../pitch-deck.md) is the text version of this walkthrough.
