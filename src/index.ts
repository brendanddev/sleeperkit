import { SleeperClient } from "./client.js";
import type { League } from "./types.js";

const client = new SleeperClient();
const LEAGUE_ID = "1395543914030596096";
const PUKA_PID = "9493";

async function main() {
    const players = await client.getPlayers();
    console.log(new Set(Object.values(players).map(p => p.status)));

    const playersByPos = await client.getPlayersByPosition("QB");
    console.log(playersByPos.length);
}

main();
