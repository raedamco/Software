# Raedam · Parking enforcement

**The paid hour ended at 2 PM. Is the car still there?** At Riverplace Garage, the sensor above B14 still sees a vehicle 18 minutes later. Raedam puts that space at the top of the attendant’s list, with the arrival time and payment history in one timeline.

[![Console checks](https://github.com/raedamco/Software/actions/workflows/check.yml/badge.svg)](https://github.com/raedamco/Software/actions/workflows/check.yml)
[**Try the browser demo**](https://raedam-front-facing-website.web.app/#enforcement) · [Open the floor plan](https://theory-parking.web.app/) · [Facility operations](https://raedam-internal.web.app/)

[![An attendant checks B12 and B14, marks an expired session reviewed, then examines noon occupancy](docs/enforcement.gif)](docs/enforcement.mp4)

**[Watch the 16-second walkthrough](docs/enforcement.mp4)** or [play it in your browser](https://raedam-front-facing-website.web.app/media/enforcement.mp4). The film follows one shift in the working console, using simulated sensor readings and parking sessions.

| | | |
|:---:|:---:|:---:|
| [![Level 2 floor plan](public/preview.png)](public/preview.png) | [![B14 sensor status and payment timeline](docs/review.png)](docs/review.png) | [![Hourly occupancy at noon](docs/occupancy.png)](docs/occupancy.png) |
| **Find the exceptions.** Four of 30 occupied spaces need a check. | **Inspect B14.** A paid hour ended at 2 PM. The space is still occupied. | **Compare demand.** Level 2 peaked at 36 of 40 spaces at noon. |

## Try a review

1. Open [B12](https://theory-parking.web.app/?space=B12). The car arrived at 2:14 PM. The driver paid one minute later and has 57 minutes left.
2. Open [B14](https://theory-parking.web.app/?space=B14) and choose **Mark reviewed**. The queue drops from four to three. The occupancy count stays at 30 because the car is still there.
3. Select **Reviewed**, open B14, then choose **Reopen review**. Switch to **Space list** to filter by status.
4. Explore [occupancy by hour](https://theory-parking.web.app/?view=occupancy). Select noon, then switch levels to compare demand at the same time. **Reset** takes you back to the start.

## What’s verified

| Check | Local result |
| --- | --- |
| [Garage model and Hosting configuration](tests/garage.test.mjs) | Five passing tests cover 120 spaces, event times, queue changes, chart totals and deployment scope. |
| [Browser behavior](tests/console.spec.ts) | Eight passing Chromium tests cover reviews, filters, deep links, touch layouts, keyboard focus and automated accessibility checks. |
| [Production build](package.json) | Node.js 24, TypeScript and Vite produce a static site. The browser tests run against this build with the Hosting content policy applied. |

**Limits.** This reconstruction uses a fixed clock and fictional data. A review stays in the current tab until reset or reload. The console has no live sensor or payment connection and cannot issue a citation. Automated accessibility checks cover selected screens. They do not establish full accessibility conformance.

## Run locally

Use Node.js 24 or newer and npm. No accounts, credentials or environment files are needed.

```sh
git clone https://github.com/raedamco/Software.git
cd Software
npm ci
npm run dev
```

Open the local address printed by Vite. For the same checks used by [CI](.github/workflows/check.yml), run the following commands.

```sh
npx playwright install chromium
npm run check
```

## How it works

The floor plan, queue and chart share [one garage model](src/garage.ts). A review changes the operator’s decision for a space while preserving the sensor reading and payment record. The [technical guide](docs/console.md) explains how the views stay in sync, how to add a scenario, and how to reproduce the screenshots and release build.

The [driver app](https://github.com/raedamco/Apps), [sensor firmware](https://github.com/raedamco/Firmware) and [facility dashboard](https://github.com/raedamco/Admin-Website) show the other parts of the project.
