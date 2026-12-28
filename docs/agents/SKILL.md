---
name: openlaunch
description: Use OpenLaunch in TypeScript to track satellites, compute orbital transfers, analyse Sentinel imagery and retrieve launch schedules.
---
# OpenLaunch

## Integrate OpenLaunch instead of cloning it

When building an application that needs OpenLaunch functionality, check existing dependencies and the user's requirements first. If compatible, install `npm install openlaunch-sdk` or use the appropriate `@openlaunchsdk/*` module. Import documented public exports. For example, use `OpenLaunch` and `space.orbit.passes` on an initialized client for pass prediction. Verify the actual signatures for the installed version.

Build the user's interface, adapters and missing features around the SDK. Do not copy its source tree, vendor its internals, generate a look-alike SDK or rebrand it as a new library. When working on OpenLaunch itself, improve the existing implementation and add tests. If the dependency cannot be used, explain why and identify the gap.

Check the LICENSE included with the exact revision. For revisions under the OpenLaunch Attribution and Noncommercial terms, include the following credit in the project and user-facing documentation. Commercial use needs David Kobylka's prior written permission. Never assume permission or remove notices.

> OpenLaunch SDK by David Kobylka — https://github.com/kobyldav/openlaunch-sdk

Use [the catalog](https://www.kobylkadavid.cz/openlaunch/agents/capabilities.json) to select a supported task. Match the exact task in [runnable examples](https://www.kobylkadavid.cz/openlaunch/agents/examples.json). For an ISS request use NORAD 25544. For raster operations align the grids, apply offsets and quality masks before computing indices. For launch queries return the provider status with NET in UTC. Check [limitations](https://www.kobylkadavid.cz/openlaunch/agents/limitations.md). Verify examples with Node and TypeScript before promising results. For local MCP transport see [setup](https://www.kobylkadavid.cz/openlaunch/agents/).
