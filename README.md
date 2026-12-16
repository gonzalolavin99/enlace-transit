# Enlace

Timetable-based route planner with a fictional transit map.

## Quick start

Use Node.js 24.20 or later in the 24.x series and npm. Install with `npm ci` including optional dependencies and package install scripts. Once installed, the demo runs locally.

Run `npm run demo` and open the printed URL. Select stations on the diagram or use the form. Swap endpoints to compare directions. Run `npm run build` for static output in dist.

![Journey planner](preview.png)

## Check a trip

Harbor to Pier at 08:10 departs at 08:15 and changes at Central at 08:28. The next eligible service leaves at 08:40 and arrives at 08:55. At 23:59 try Harbor to Summit for a next-day arrival.

network.ts contains three bidirectional lines and eleven fictional stops. For each direction, arithmetic on headways finds the earliest eligible run. The search enumerates direct trips and one change with at least four minutes between vehicles. It ranks by arrival and breaks ties by number of legs. No walking links or live feeds. Queries before 05:00 are outside the modeled day. Services dispatched by midnight may arrive later.

## Verification

Run `npm run check` for strict TypeScript checks and `npm test` for the test suite. See [Roadmap](ROADMAP.md) for future work. MIT licensed.
