#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { OpenLaunch, BODIES, hohmannTransfer, leoReference, ndvi } from "openlaunch-sdk";
const server = new McpServer({ name: "openlaunch-mcp", version: "0.1.0" });
const sdk = new OpenLaunch();
const result = (x) => ({
  content: [{ type: "text", text: JSON.stringify(x) }],
});
server.registerTool(
  "circular_orbit",
  {
    description: "Ideal Earth orbit, altitude in km, period in minutes",
    inputSchema: { km: z.number().min(160).max(2000) },
  },
  ({ km }) => result(leoReference(km * 1000)),
);
server.registerTool(
  "vegetation",
  {
    description: "NDVI from calibrated reflectances",
    inputSchema: {
      red: z.number().min(0).max(1),
      nir: z.number().min(0).max(1),
    },
  },
  ({ red, nir }) =>
    red + nir === 0
      ? { isError: true, content: [{ type: "text", text: "Undefined index" }] }
      : result({ ndvi: ndvi(nir, red) }),
);
let cache,
  expires = 0;
async function record() {
  if (!cache || Date.now() > expires) {
    expires = Date.now() + 3600000;
    cache = sdk.orbit.byCatalogNumber(25544).catch(() => {
      expires = Date.now() + 60000;
      return null;
    });
  }
  const sat = await cache;
  if (!sat) throw Error("Missing elements");
  return sat;
}
async function iss(){
 const sat=await record();
  const at = new Date(),
    state = sat.stateAt(at);
  return {
    norad: 25544,
    source: "CelesTrak",
    epoch: sat.sourceInfo.epoch,
    at,
    ageHours: state.sourceAgeHours,
    estimate: state.geodetic,
  };
}
server.registerTool(
  "iss_position",
  {
    description:
      "Estimated ISS coordinates based on CelesTrak elements. Includes epoch and time.",
    inputSchema: z.object({}),
  },
  async () => {
    try {
      return result(await iss());
    } catch {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: "ISS data unavailable. Do not infer a position.",
          },
        ],
      };
    }
  },
);
server.registerTool('iss_passes',{description:'Geometric ISS passes over a WGS84 observer in the next 24 hours, UTC, minimum 10 degrees',inputSchema:{latitudeDeg:z.number().min(-90).max(90),longitudeDeg:z.number().min(-180).max(180),heightM:z.number().min(-500).max(9000).default(0)}},async observer=>{
 try{const sat=await record(),start=new Date()
 return result({epoch:sat.sourceInfo.epoch,start,passes:sdk.orbit.passes(sat,observer,{start,end:new Date(+start+86400000),minElevationDeg:10,stepSeconds:30}).map(({aos,los,tca,maxElevationDeg})=>({aos,los,tca,maxElevationDeg}))})}
 catch{return {isError:true,content:[{type:'text',text:'Pass prediction unavailable'}]}}
})
const altitude=z.number().min(160).max(100000)
server.registerTool('orbit_transfer',{description:'Ideal coplanar circular Earth transfer. Altitudes in km, speeds in m/s and time in seconds.',inputSchema:{fromKm:altitude,toKm:altitude}},({fromKm,toKm})=>result(hohmannTransfer(BODIES.earth.radius+fromKm*1000,BODIES.earth.radius+toKm*1000,BODIES.earth.mu)))
await server.connect(new StdioServerTransport());
