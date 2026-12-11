import { SleeperClient } from "./client.js";
import type { League } from "./types.js";

const client = new SleeperClient();
const LEAGUE_ID = "1395543914030596096";
const PUKA_PID = "9493";

async function main() {
    const research = await client.getResearch("regular", 2026, 12);
    console.log(research);

    // const playerWeekProjections = await client.getPlayerWeekProjections(PUKA_PID, "regular", 2026);
    // console.log(playerWeekProjections?.['1']);
    
    // const playerWeekStats = await client.getPlayerWeekStats(PUKA_PID, "regular", 2026);
    // if (!playerWeekStats) console.log(`Error!`);
    
    // console.log(playerWeekStats?.['1']?.player_id);

    // const playerSeasonStats = await client.getPlayerSeasonStats(PUKA_PID, "regular", 2026);
    // console.log(playerSeasonStats?.player_id);
    // console.log(playerSeasonStats?.stats);
    // console.log(playerSeasonStats?.player.team);



    // const scheduledGames = await client.getNflSchedule("regular", 2026);
    // console.log(scheduledGames);
}

main();
