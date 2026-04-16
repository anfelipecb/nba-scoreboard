-- Games table: stores live/upcoming/completed NBA games
CREATE TABLE IF NOT EXISTS games (
  id TEXT PRIMARY KEY,
  home_team TEXT NOT NULL,
  away_team TEXT NOT NULL,
  home_abbr TEXT NOT NULL,
  away_abbr TEXT NOT NULL,
  home_score INTEGER NOT NULL DEFAULT 0,
  away_score INTEGER NOT NULL DEFAULT 0,
  home_logo TEXT,
  away_logo TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled',
  game_clock TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Favorites table: tracks which teams a user follows
CREATE TABLE IF NOT EXISTS favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  team_abbr TEXT NOT NULL,
  UNIQUE(user_id, team_abbr)
);

-- Enable Realtime on games table
ALTER PUBLICATION supabase_realtime ADD TABLE games;

-- RLS: games readable by everyone
ALTER TABLE games ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Games are readable by everyone"
  ON games FOR SELECT
  USING (true);

-- RLS: favorites scoped to owning user
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own favorites"
  ON favorites FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own favorites"
  ON favorites FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own favorites"
  ON favorites FOR DELETE
  USING (auth.uid() = user_id);
