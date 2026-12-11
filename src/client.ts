import { dirname, join } from "node:path";
import { mkdir, stat, writeFile, readFile } from "node:fs/promises";
import type { DepthChart, FantasyPosition, League, MatchupEntry, NflState, NflTeam, Player, PlayerStatsEntry, Roster, RosterPercentages, ScheduleGame, Transaction, TrendingEntry, TrendingPlayer, TrendingType, User } from "./types.js";

const PLAYERS_CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const SLEEPER_API = "https://api.sleeper.app/v1";
const SLEEPER_PRIVATE_API = "https://api.sleeper.com";

export interface SleeperClientOptions {
    // Base URL for the documented API. Rarely needs changing.
    baseUrl?: string;
    // Directory the player cache is written to.
    cacheDir?: string;
}

export class SleeperClient {
    private baseUrl: string;
    private playersFile: string;
    private playerCache: Record<string, Player> | null = null;

    public constructor(options: SleeperClientOptions = {}) {
        this.baseUrl = options.baseUrl ?? SLEEPER_API;
        this.playersFile = join(options.cacheDir ?? "data", "players.json");
    }

    public async get<T>(endpoint: string, base: string = this.baseUrl): Promise<T> {
        const response = await fetch(`${base}/${endpoint}`);
        if (!response.ok) {
            throw new Error(`An error occurred, status code: ${response.status}`);
        }
        return response.json();
    }

    // Checks if the given player cache file is stale.
    private async isCacheStale(): Promise<boolean> {
        try {
            const cacheFileStats = await stat(this.playersFile);
            const lastModified = cacheFileStats.mtimeMs;
            if ((Date.now() - lastModified) > PLAYERS_CACHE_MAX_AGE_MS) {
                return true;
            }
            return false;
        } catch (err) {
            return true;
        }
    }

    // Requests full dump of NFL players, writes to the local storage file,
    // populates the object in memory, and returns it.
    private async refreshPlayerCache(): Promise<Record<string, Player>> {
        const players = await this.get<Record<string, Player>>(`players/nfl`);
        const playerData = JSON.stringify(players);
        await mkdir(dirname(this.playersFile), { recursive: true });
        await writeFile(this.playersFile, playerData);
        
        this.playerCache = players;
        return players;
    }

    public async getNflState(): Promise<NflState> {
        return this.get<NflState>('state/nfl');
    }

    public async getLeague(leagueId: string): Promise<League | undefined> {
        return this.get<League>(`league/${leagueId}`);
    }

    public async getRosters(leagueId: string): Promise<Roster[]> {
        return this.get<Roster[]>(`league/${leagueId}/rosters`);
    }

    public async getUsers(leagueId: string): Promise<User[]> {
        return this.get<User[]>(`league/${leagueId}/users`);
    }

    public async getUser(usernameOrId: string): Promise<User | undefined> {
        return this.get<User>(`user/${usernameOrId}`);
    }

    public async getUserLeagues(userId: string, season: number): Promise<League[]> {
        return this.get(`user/${userId}/leagues/nfl/${season}`);
    }

    // Returns the full player map from the cheapest source available.
    // First check in memory, then file on disk, the network.
    public async getPlayers(forceRefresh = false): Promise<Record<string, Player>> {
        if (forceRefresh) return await this.refreshPlayerCache();
        if (this.playerCache) return this.playerCache;
        if (await this.isCacheStale()) return await this.refreshPlayerCache();

        // File is under 24h old but hasnt been loaded into memory yet. Read it in.
        const playerData = await readFile(this.playersFile, 'utf-8');
        const players = JSON.parse(playerData) as Record<string, Player>;
        this.playerCache = players;
        return players;
    }

    public async getPlayersByPosition(position: FantasyPosition): Promise<Player[]> {
        const playerMap = await this.getPlayers();
        return Object.values(playerMap).filter(player => player.team && player.fantasy_positions?.includes(position))
    }

    public async getPlayerById(playerId: string): Promise<Player | undefined> {
        const playerMap = await this.getPlayers();
        return playerMap[playerId];
    }

    public async getTrendingPlayers(type: TrendingType, lookbackHours = 24, limit = 15): Promise<TrendingEntry[]> {
        return this.get<TrendingEntry[]>(`players/nfl/trending/${type}?lookback_hours=${lookbackHours}&limit=${limit}`);
    }

    public async getTrendingWithPlayers(type: TrendingType, lookbackHours = 24, limit = 15): Promise<TrendingPlayer[]> {
        const playerMap = await this.getPlayers();
        const trendingEntries = await this.getTrendingPlayers(type, lookbackHours, limit);
        const trendingPlayers: TrendingPlayer[] = [];

        for (const trendingEntry of trendingEntries) {
            const player = playerMap[trendingEntry.player_id];
            if (!player) continue;

            trendingPlayers.push({
                count: trendingEntry.count,
                player: player
            });
        }
        return trendingPlayers;
    }

    public async getWeeklyMatchups(leagueId: string, week: number): Promise<MatchupEntry[]> {
        return this.get<MatchupEntry[]>(`league/${leagueId}/matchups/${week}`);
    }

    public async getMatchupPairs(leagueId: string, week: number): Promise<Record<number, MatchupEntry[]>> {
        const matchupPairs: Record<number, MatchupEntry[]> = {};
        const weeklyMatchups = await this.getWeeklyMatchups(leagueId, week);

        for (const matchup of weeklyMatchups) {
            if (!matchup.matchup_id) continue;
            const rostersInMatchup = matchupPairs[matchup.matchup_id] ?? [];
            rostersInMatchup.push(matchup);
            matchupPairs[matchup.matchup_id] = rostersInMatchup;
        }
        return matchupPairs;
    }

    public async getPlayoffPicture(leagueId: string) {
        return this.get(`league/${leagueId}/winners_bracket`);
    }

    public async getLeagueTransactions(leagueId: string, week: number): Promise<Transaction[]> {
        return this.get<Transaction[]>(`league/${leagueId}/transactions/${week}`);
    }

    // Private, undocumented endpoints.


    public async getDepthChart(team: NflTeam): Promise<DepthChart> {
        return this.get<DepthChart>(`players/nfl/${team}/depth_chart`, SLEEPER_PRIVATE_API);
    }

    public async getNflSchedule(seasonType: string, season: number): Promise<ScheduleGame[]> {
        return this.get<ScheduleGame[]>(`schedule/nfl/${seasonType}/${season}`, SLEEPER_PRIVATE_API);
    }
    
    public async getPlayerSeasonStats(playerId: string, seasonType = "regular", season: number): Promise<PlayerStatsEntry | undefined> {
        return this.get<PlayerStatsEntry>(`stats/nfl/player/${playerId}?season_type=${seasonType}&season=${season}`, SLEEPER_PRIVATE_API);
    }

    public async getPlayerWeekStats(playerId: string, seasonType = "regular", season: number): Promise<Record<string, PlayerStatsEntry> | null> {
        return this.get<Record<string, PlayerStatsEntry>>(`stats/nfl/player/${playerId}?season_type=${seasonType}&season=${season}&grouping=week`, SLEEPER_PRIVATE_API);
    }

    public async getPlayerWeekProjections(playerId: string, seasonType = "regular", season: number): Promise<Record<string, PlayerStatsEntry> | null> {
        return this.get<Record<string, PlayerStatsEntry>>(`projections/nfl/player/${playerId}?season_type=${seasonType}&season=${season}&grouping=week`, SLEEPER_PRIVATE_API);
    }

    public async getRosterPercentages(seasonType = "regular", season: number, week: number): Promise<Record<string, RosterPercentages>> {
        return this.get<Record<string, RosterPercentages>>(`players/nfl/research/${seasonType}/${season}/${week}`, SLEEPER_PRIVATE_API);
    }

}