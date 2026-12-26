# OpenLaunch MCP
Local stdio server for circular_orbit, orbit_transfer, vegetation, iss_position and iss_passes. Node.js 22 or newer.

Install the [tarball](https://www.kobylkadavid.cz/openlaunch/agents/openlaunchsdk-mcp-0.1.0.tgz) with `npm install ./openlaunchsdk-mcp-0.1.0.tgz` or run `npm install` in this directory. Use `npm test` from source for offline checks. Run `node test.mjs --live` for current ISS data.

Configure your client to run `node` with the absolute path to `server.mjs` as its sole argument. After installation this file is under node_modules/@openlaunchsdk/mcp. Keep stdout reserved for MCP. Only ISS tools request the public CelesTrak catalog. Observer coordinates are used locally. Elements are cached for one hour per process. Inspect epochs before relying on predictions. Passes are geometric. The transfer model assumes two circular coplanar orbits.
