# Migration checklist
## satellite.js
Keep the same two TLE lines and UTC instant. Replace twoline2satrec with Sgp4Satellite.fromTle(line1,line2), then call stateAt(date). Compare positionTemeKm and geodetic.heightKm. Both use satellite.js, so agreement is a regression check.
## Skyfield
Freeze the element set and observer elevation. Map rise, culmination and set events to aos, tca and los. Match elevation masks and exclude incomplete passes from the first check.
## Earth Engine
Export a small aligned window first. Compare valid pixel counts, scale, offset and mask before comparing indices. Desktop arrays do not replace distributed processing.
## CesiumJS
Keep the viewer. Build an OrbitScenario from the satellite and load its toCzml output with CzmlDataSource. Check clock availability before troubleshooting the camera.
