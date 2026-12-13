# Inside the parking console

[Back to the walkthrough](../README.md) · [Open B14](https://theory-parking.web.app/?space=B14)

## One garage, three views

[The scenario](../src/garage.ts) describes three 40-space levels. A, B and C in the space identifiers correspond to Levels 1, 2 and 3. Times are minutes after midnight in Portland. The clock stays at 2:18 PM so a review can be replayed.

| View | Data source | Behavior |
| --- | --- | --- |
| [Map and list](../src/FloorPlan.tsx) | `floor(level, reviews)` | Render all spaces or filter the list. The legend highlights matching spaces on the map. |
| [Review queue](../src/Review.tsx) | `summarize(spaces)` and `activity(spaces, reviews)` | Order unresolved cases by the time a session expired or an unpaired vehicle arrived. Keep the original timeline when a case is reviewed. |
| [Occupancy](../src/Occupancy.tsx) | `series(level)` | Combine historical samples with the current occupied count, including reviewed spaces. |

For B14, the sensor detects a vehicle at 12:59 PM. The paid session runs from 1 PM to 2 PM. At 2:18 PM the queue shows 18 minutes since expiry. Marking B14 reviewed changes its status from `review` to `reviewed`. Reopening it restores the same expiry time.

[The application](../src/main.tsx) keeps review decisions in React state. The address bar records only the selected space, level or occupancy view. A link such as [Level 3 occupancy](https://theory-parking.web.app/?level=3&view=occupancy) opens the same view with a fresh queue. Unknown spaces fall back to the requested valid level or Level 2.

## Change the scenario

1. Edit the level in [garage.ts](../src/garage.ts). Use unique space numbers from 1 to 40. Keep open spaces out of the alert list.
2. Give each alert its space number, elapsed minutes and reason. The available reasons are `Session expired` and `No session`.
3. Set eight hourly occupancy counts from 6 AM through 1 PM. The last point at 2:18 PM comes from the map.
4. Update [expected totals and timestamps](../tests/garage.test.mjs) and [browser scenarios](../tests/console.spec.ts). If the garage layout changes, update the corresponding [facility dashboard snapshot](https://github.com/raedamco/Admin-Website) as well. These demos run independently.

## Test and capture

Use Node.js 24 or newer. Run `npm ci`, followed by `npx playwright install chromium`. Set `BROWSER_CHANNEL=chrome` to use an installed Chrome browser instead.

| Command | Result |
| --- | --- |
| `npm test` | Run model and Hosting checks using the Node test runner. |
| `npm run build` | Type-check the project and generate `dist/`. |
| `npm run preview` | Inspect the latest build locally. |
| `npm run check` | Run unit tests, build and exercise the production bundle in Chromium. |
| `npm run screenshots` | [Capture](../scripts/screenshots.mjs) the map, B14 and the noon chart at 1440 × 900. |

To rebuild the looping preview from the captioned video, run FFmpeg from the repository root.

```sh
ffmpeg -i docs/enforcement.mp4 \
  -filter_complex "fps=12,scale=1088:-1:flags=lanczos,split[v][p];[p]palettegen=stats_mode=full:max_colors=224[p];[v][p]paletteuse=dither=none:diff_mode=rectangle" \
  -loop 0 -y docs/enforcement.gif
```

## Release

[Firebase Hosting](../firebase.json) serves only `dist/` from the `theory-parking` site. Its content policy restricts assets to the same origin and blocks application network connections. The site bundles its own fonts, graphics and [third-party notices](../public/third-party-notices.txt). The source MP4 and GIF live in this repository’s documentation.

[CI](../.github/workflows/check.yml) runs tests without deployment credentials. An authorized maintainer can publish the verified static build using the Firebase CLI.

```sh
npm run check
firebase deploy --project theory-parking --only hosting
```
