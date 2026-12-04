import { SleeperClient } from "./client.js";
import type { League } from "./types.js";

const client = new SleeperClient();
const LEAGUE_ID = "1395543914030596096";
const PUKA_PID = "9493";
const PLAYERS_CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

const playerMap = await client.getPlayers();

async function main() {
    const trendingPlayers = await client.getTrendingWithPlayers("add", 10, 10);
    trendingPlayers.forEach(t => console.log(t.player.full_name, t.player.position, t.player.team, t.count));
}

main();