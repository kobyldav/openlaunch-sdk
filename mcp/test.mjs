import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";
const client = new Client({ name: "observer", version: "1.0.0" });
await client.connect(
  new StdioClientTransport({
    command: process.execPath,
    env: Object.fromEntries(
      Object.entries(process.env).filter(([k]) =>
        [
          "NODE_EXTRA_CA_CERTS",
          "NODE_USE_ENV_PROXY",
          "HTTPS_PROXY",
          "NO_PROXY",
        ].includes(k),
      ),
    ),
    args: [fileURLToPath(new URL("./server.mjs", import.meta.url))],
  }),
);
try {
  const { tools } = await client.listTools();
  if(tools.length!==5)throw Error('Missing tools')
 const transfer=await client.callTool({name:'orbit_transfer',arguments:{fromKm:400,toKm:400}})
 if(JSON.parse(transfer.content[0].text).totalDeltaVMps>1e-6)throw Error('Unexpected burn')
 if(process.argv.includes('--live'))for(const [name,args] of [['iss_position',{}],['iss_passes',{latitudeDeg:50,longitudeDeg:14}]]){
 const res=await client.callTool({name,arguments:args});if(res.isError)throw Error(name);console.log(res.content[0].text.slice(0,100))}
  console.log(tools.map((t) => t.name));
  const reply = await client.callTool({
    name: "circular_orbit",
    arguments: { km: 400 },
  });
  const orbit = JSON.parse(reply.content[0].text);
  if (Math.abs(orbit.orbitalPeriodMinutes - 92.56) > 0.01)
    throw Error("Bad period");
  console.log(orbit);
  const denied = await client.callTool({
    name: "vegetation",
    arguments: { red: 0, nir: 0 },
  });
  if (!denied.isError) throw Error("Expected invalid sample");
} finally {
  await client.close();
}
