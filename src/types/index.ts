export interface SummonerProfile {
  puuid: string;
  id: string;
  accountId: string;
  name: string;
  tagLine: string;
  profileIconId: number;
  summonerLevel: number;
  tier: string;
  rank: string;
  leaguePoints: number;
  wins: number;
  losses: number;
  winRate: number;
  topChampions: ChampionStat[];
  recentMatches: MatchSummary[];
  updatedAt: Date;
}

export interface ChampionStat {
  championId: number;
  championName: string;
  gamesPlayed: number;
  wins: number;
  kda: number;
}

export interface MatchSummary {
  matchId: string;
  championName: string;
  kills: number;
  deaths: number;
  assists: number;
  win: boolean;
  gameMode: string;
  gameEndTimestamp: number;
}

