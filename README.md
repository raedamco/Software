# Raedam · Parking enforcement

[Open the console](https://theory-parking.web.app/) · [Watch the 16-second demo](docs/enforcement.mp4) · [View the project](https://raedam-front-facing-website.web.app/) · [Explore facility operations](https://raedam-internal.web.app/)

At 2:18 PM in Portland, 30 of the 40 spaces on Level 2 are occupied. Four need a closer look. The Raedam console pairs each sensor reading with the corresponding parking session to show an operator where to start.

[![Raedam floor plan and review queue for Level 2 at Riverplace Garage](public/preview.png)](https://theory-parking.web.app/)

## Walk through a shift

1. Open [space B12](https://theory-parking.web.app/?space=B12). A vehicle arrived at 2:14 PM. Its paid hour started one minute later.
2. Inspect [space B14](https://theory-parking.web.app/?space=B14). The session expired 18 minutes ago, and the sensor still detects a vehicle.
3. Choose **Mark reviewed**. The case leaves the queue. The occupancy count and original payment record stay the same. Choose B14 again to reopen it.
4. Compare [occupancy across levels](https://theory-parking.web.app/?view=occupancy). Hover, tap or use the keyboard to check hourly readings. Select **Reset** to replay the scenario.

| Space review                                                                                        | Occupancy by hour                                                                                                |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [![Review a simulated expired session](docs/review.png)](https://theory-parking.web.app/?space=B14) | [![Compare the three garage levels at noon](docs/occupancy.png)](https://theory-parking.web.app/?view=occupancy) |

The garage, vehicle movements, payments and sensor readings are simulated. Review actions only update this tab. Refreshing clears them. The demo never issues citations or processes payments.

## Run locally

Use Node.js 24 or newer and npm.

```sh
npm ci
npm run dev
```

Vite prints the local address. No accounts, credentials or environment files are needed.

| Command                           | Purpose                                                                     |
| --------------------------------- | --------------------------------------------------------------------------- |
| `npm test`                        | Check garage totals, event times, review semantics and Hosting scope.       |
| `npm run build`                   | Type-check the application and generate the static site in `dist/`.         |
| `npm run preview`                 | Serve the production build on localhost.                                    |
| `npx playwright install chromium` | Install the browser for tests and screenshots.                              |
| `npm run check`                   | Run unit tests, build, then run Playwright with the Hosting content policy. |
| `npm run screenshots`             | Rebuild and capture the three images in this README.                        |

Set `BROWSER_CHANNEL=chrome` to use an installed copy of Chrome for tests or screenshots.

## How it works

- [garage.ts](src/garage.ts) holds the three levels, the fixed scenario clock and the review queue. All timestamps use minutes after local midnight.
- [FloorPlan.tsx](src/FloorPlan.tsx) draws the garage and vehicle silhouettes. Use the legend to highlight matching spaces or switch to a filtered list.
- [Review.tsx](src/Review.tsx) renders the activity feed, sensor status and session timeline.
- [Occupancy.tsx](src/Occupancy.tsx) compares levels and connects hourly samples to the current count.
- [Browser tests](tests/console.spec.ts) exercise the same flow as the public console, plus deep links, narrow layouts and automated accessibility checks.

The React and TypeScript client serves its own fonts, icons and data. The retired authentication, Firestore and payment clients are outside this public build. Related components live in the [driver app and emulator services](https://github.com/raedamco/Apps) and [sensor firmware](https://github.com/raedamco/Firmware) repositories. [Third-party notices](public/third-party-notices.txt) accompany the bundle.

## Hosting

The [Hosting configuration](firebase.json) targets the `theory-parking` site explicitly. Only `dist/` is published. CI runs checks without deployment credentials. An authorized maintainer can release a verified build using the Firebase CLI.

```sh
npm run check
firebase deploy --project theory-parking --only hosting
```
