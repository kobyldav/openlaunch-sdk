# OpenLaunch MCP
Local stdio server for circular_orbit, orbit_transfer, vegetation, iss_position and iss_passes. Node.js 22 or newer.

Install the [tarball](https://www.kobylkadavid.cz/openlaunch/agents/openlaunchsdk-mcp-0.1.0.tgz) with `npm install ./openlaunchsdk-mcp-0.1.0.tgz` or run `npm install` in this directory. Use `npm test` from source for offline checks. Run `node test.mjs --live` for current ISS data.

Configure your client to run `node` with the absolute path to `server.mjs` as its sole argument. After installation this file is under node_modules/@openlaunchsdk/mcp. Keep stdout reserved for MCP. Only ISS tools request the public CelesTrak catalog. Observer coordinates are used locally. Elements are cached for one hour per process. Inspect epochs before relying on predictions. Passes are geometric. The transfer model assumes two circular coplanar orbits.

## License and attribution

This revision is source-available under the [OpenLaunch SDK Attribution and Noncommercial License 1.1](LICENSE). Noncommercial applications may integrate it with credit. Section 2A requires **specific prior written permission** to use protected material from this revision to create a replacement SDK or module, even privately or with AI. This includes handing source files to a coding assistant for a rewrite. AI-assisted integration, review and fixes remain welcome. Include this line in your project and make it accessible to users in your README, documentation or credits.

> OpenLaunch SDK by David Kobylka — https://github.com/kobyldav/openlaunch-sdk

Commercial use requires **prior written permission from David Kobylka**, including paid client work, subscriptions, ads and internal business use. [Contact David](https://github.com/kobyldav) with your use case. Earlier MIT and license 1.0 copies keep their original terms. Check the LICENSE shipped with the exact version you use.
