export const NFL_TEAMS = [
    "ARI",
    "ATL",
    "BAL",
    "BUF",
    "CAR",
    "CHI",
    "CIN",
    "CLE",
    "DAL",
    "DEN",
    "DET",
    "GB",
    "HOU",
    "IND",
    "JAX",
    "KC",
    "LV",
    "LAC",
    "LAR",
    "MIA",
    "MIN",
    "NE",
    "NO",
    "NYG",
    "NYJ",
    "PHI",
    "PIT",
    "SF",
    "SEA",
    "TB",
    "TEN",
    "WAS"
] as const;

// A single abbreviated NFL team.
export type NflTeam = typeof NFL_TEAMS[number];

export const FANTASY_POSITIONS = ["QB", "RB", "WR", "TE", "K", "DEF"] as const;
export type FantasyPosition = typeof FANTASY_POSITIONS[number];

export interface NflState {
    week: number;
    season_type: string;
    season: string;
    leg: number;
    league_season: string;
    previous_season: string;
    season_start_date: string;
    display_week: number;
    league_create_season: string;
    season_has_scores: boolean;
}

export interface League {
    league_id: string;
    name: string;
    status: string;
    avatar: string | null;
    shard: number;
    season: string;
    season_type: string;
    sport: string;
    total_rosters: number;
}

// Name from API. Single roster stats.
export interface RosterSettings {
    wins: number;
    losses: number;
    ties: number;
    fpts: number;
    fpts_against: number;
    fpts_against_decimal: number;
    fpts_decimal: number;
    ppts: number;
    ppts_decimal: number;
    total_moves: number;
    waiver_budget_used: number;
    waiver_position: number;
}

export interface Roster {
    league_id: string;
    owner_id: string;
    roster_id: number;
    players: string[];
    starters: string[];
    reserve: string[] | null;
    settings: RosterSettings;
}

export interface User {
    league_id: string;
    user_id: string;
    avatar: string | null;
    display_name: string;
}

export interface Player {
    player_id: string;
    full_name: string | null;
    first_name: string;
    last_name: string;
    team: NflTeam | null;
    injury_status: string | null;
    injury_body_part: string | null;
    fantasy_positions: string[] | null;
    news_updated: number;
    search_full_name: string;
    depth_chart_position: string | null;
    depth_chart_order: number | null;
    active: boolean;
    sport: string;
    rotowire_id: number | null;
    stats_id: number | null;
    status: string;
    espn_id: number | null;
    fantasy_data_id: number | null;
    age: number | null;
    birth_date: string | null;
    swish_id: number | null;
    sportradar_id: string | null;
    years_exp: number;
    position: string;
    number: number | null;
    practice_participation: string | null;
}

export type TrendingType = "add" | "drop";

export interface TrendingEntry {
    count: number;
    player_id: string;
}

export interface TrendingPlayer {
    count: number;
    player: Player;
}

export type DepthChart = Record<string, string[]>;

export interface MatchupEntry {
    roster_id: number;
    matchup_id: number | null;
    players: string[];
    players_points: Record<string, number>;
    starters: string[];
    starters_points: number[];
    points: number;
}

export type ScheduleGameStatus = "complete" | "pre_game";

export interface ScheduleGame {
    game_id: string;
    status: ScheduleGameStatus;
    date: string;
    week: number;
    home: NflTeam;
    away: NflTeam;
}

export type Stats = Record<string, number>;

// A player object embedded inside the stats endpoint.
export interface EmbeddedPlayer {
    first_name: string;
    last_name: string;
    position: FantasyPosition;
    fantasy_positions: FantasyPosition[];
    team: NflTeam;
    years_exp: number;
    news_updated: number;
    injury_body_part: string;
    injury_notes: string;
    injury_start_date: string | null;
    injury_status: string | null;
}

export interface PlayerStatsEntry {
    player_id: string;
    team: NflTeam | null;
    status: string | null;
    date: string | null;
    stats: Stats;
    category: "stat" | "proj";
    last_modified: number | null;
    week: number | null;
    sport: string;
    season: string;
    season_type: string;
    player?: EmbeddedPlayer;
    company: string | null;
    opponent: string | null;
    updated_at: number;
    game_id: string | null;
    is_away_team?: boolean;
}

export interface RosterPercentages {
    owned: number;
    started: number;
}

export type TransactionType = "free_agent" | "waiver" | "trade" | "commissioner";

export interface Transaction {
    status: string;
    type: TransactionType;
    created: number;
    leg: number;
    creator: string;
    transaction_id: string;
    adds: Record<string, number> | null;
    drops: Record<string, number> | null;
    roster_ids: number[];
    status_updated: number;
    waiver_budget: number[];
}

export interface BracketMatch { }
