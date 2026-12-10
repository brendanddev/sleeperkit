import { SleeperClient } from "./client.js";
import type { League } from "./types.js";

const client = new SleeperClient();
const LEAGUE_ID = "1395543914030596096";
const PUKA_PID = "9493";

async function main() {
    const playerSeasonStats = await client.getPlayerSeasonStats(PUKA_PID, "regular", 2026);
    console.log(playerSeasonStats);

    // const scheduledGames = await client.getNflSchedule("regular", 2026);
    // console.log(scheduledGames);
}

main();
