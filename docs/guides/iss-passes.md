# How to predict ISS passes over any city in TypeScript

Use OpenLaunch SDK to find when the International Space Station rises above a chosen elevation, reaches its highest point and drops below that angle again. This example searches the next 48 hours over Prague using CelesTrak orbital elements and SGP4.

## Install in a new directory

Use Node.js 22 or newer for this walkthrough. The online example needs an internet connection and no API key. The SDK version is pinned so you can reproduce the example.

```sh
npm init -y
npm install openlaunch-sdk@1.22.1
npm install --save-dev typescript@5.9.3
```

## Set the observer and predict passes

Save this as `passes.mts`. Replace Prague's coordinates with decimal degrees for your location. North and east are positive. Use metres for the observer height.

```ts
import { OpenLaunch } from "openlaunch-sdk";

const space = new OpenLaunch();
const observer = {
  latitudeDeg: 50.0755,
  longitudeDeg: 14.4378,
  heightM: 250,
};

const satellite = await space.orbit.byCatalogNumber(25544);
if (!satellite) throw new Error("No ISS elements returned by CelesTrak");
const start = new Date();

const passes = space.orbit.passes(satellite, observer, {
  start,
  end: new Date(start.getTime() + 48 * 3_600_000),
  minElevationDeg: 10,
  stepSeconds: 30,
});

if (!passes.length) console.log("No passes above 10° in this window.");
for (const pass of passes) {
  console.log(
    pass.aos.toISOString(),
    pass.tca.toISOString(),
    pass.los.toISOString(),
    pass.maxElevationDeg.toFixed(1) + "°",
  );
}
```

## Compile and run

```sh
npx tsc passes.mts --target ES2022 --module NodeNext --strict --skipLibCheck
node passes.mjs
```

## Read a pass

Each row gives the start, peak and end in UTC, followed by the maximum elevation above the horizon. Here is one example from a Prague run. Your times will change as the search window and orbital elements change.

```text
2026-12-26T00:49:56.738Z 2026-12-26T00:53:04.719Z 2026-12-26T00:56:12.935Z 36.9°
```

In this row the ISS stayed above 10° for about six minutes. The SDK uses `aos` and `los` for the edges of that interval and `tca` for the time of peak elevation. The 30-second step controls sampling. The solver refines the times between samples. Timestamp precision does not guarantee equivalent prediction accuracy.

## Will I actually see the ISS?

A geometric pass can happen in daylight or while the station is in Earth's shadow. For a visual sighting, also check local darkness, sunlight at the ISS, cloud cover and obstructions. This example only tests elevation.

## Troubleshooting

An empty list means no qualifying pass was found. Try a longer window or a lower elevation threshold. A failed request or missing satellite record is a separate issue. Check network access and CelesTrak availability, and avoid repeated requests in a tight loop.

To recalculate for several cities, reuse the satellite object and change the observer for each call. Check `satellite.sourceInfo.epoch` before relying on old elements. This example is for planning and education.
