# Offline quick start
Use Node 22 or newer. In an empty directory run `npm init -y` and `npm install openlaunch-sdk@1.22.1`. Save as orbit.mjs and run `node orbit.mjs`.

```js
import {leoReference,ndvi} from "openlaunch-sdk"
console.log(leoReference(400000).orbitalPeriodMinutes)
console.log(ndvi(0.62,0.18))
```

Expect about 92.56 minutes and 0.55. Altitude is in metres. The near-infrared reflectance comes first. See [a live ISS example](https://www.kobylkadavid.cz/openlaunch/iss-passes/).
