import { SleeperClient } from "./client.js";
import type { League } from "./types.js";

const client = new SleeperClient();
const LEAGUE_ID = "1395543914030596096";
const PUKA_PID = "9493";

async function main() {
    const playoffPicture = await client.getPlayoffPicture(LEAGUE_ID);
    console.log(playoffPicture);

    // const transactions = await client.getLeagueTransactions(LEAGUE_ID, 13);
    // console.log(transactions);

    // const research = await client.getRosterPercentages("regular", 2026, 12);
    // console.log(research);
}

main();
