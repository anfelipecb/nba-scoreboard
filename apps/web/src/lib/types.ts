export interface Game {
  id: string;
  home_team: string;
  away_team: string;
  home_abbr: string;
  away_abbr: string;
  home_score: number;
  away_score: number;
  home_logo: string;
  away_logo: string;
  status: "scheduled" | "in_progress" | "final";
  game_clock: string | null;
  start_time: string;
  updated_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  team_abbr: string;
}
