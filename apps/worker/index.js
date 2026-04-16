import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ESPN_API =
  "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard";
const POLL_INTERVAL = 30_000; // 30 seconds

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error(
    "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables"
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function parseStatus(statusType, statusDetail) {
  if (statusType === "STATUS_IN_PROGRESS") return "in_progress";
  if (statusType === "STATUS_FINAL") return "final";
  return "scheduled";
}

function parseGameClock(competition) {
  const status = competition.status;
  if (status?.type?.name === "STATUS_IN_PROGRESS") {
    const period = status.period;
    const clock = status.displayClock;
    const periodPrefix = period <= 4 ? `Q${period}` : `OT${period - 4}`;
    return `${periodPrefix} ${clock}`;
  }
  return null;
}

function parseGames(data) {
  const events = data?.events || [];
  return events.map((event) => {
    const competition = event.competitions[0];
    const homeTeam = competition.competitors.find((c) => c.homeAway === "home");
    const awayTeam = competition.competitors.find((c) => c.homeAway === "away");

    return {
      id: event.id,
      home_team: homeTeam.team.displayName,
      away_team: awayTeam.team.displayName,
      home_abbr: homeTeam.team.abbreviation,
      away_abbr: awayTeam.team.abbreviation,
      home_score: parseInt(homeTeam.score || "0", 10),
      away_score: parseInt(awayTeam.score || "0", 10),
      home_logo: homeTeam.team.logo,
      away_logo: awayTeam.team.logo,
      status: parseStatus(competition.status?.type?.name),
      game_clock: parseGameClock(competition),
      start_time: event.date,
      updated_at: new Date().toISOString(),
    };
  });
}

async function pollAndUpsert() {
  try {
    const res = await fetch(ESPN_API);
    if (!res.ok) {
      console.error(`ESPN API error: ${res.status}`);
      return;
    }

    const data = await res.json();
    const games = parseGames(data);

    if (games.length === 0) {
      console.log(`[${new Date().toISOString()}] No games found`);
      return;
    }

    const { error } = await supabase.from("games").upsert(games, {
      onConflict: "id",
    });

    if (error) {
      console.error("Supabase upsert error:", error.message);
    } else {
      console.log(
        `[${new Date().toISOString()}] Upserted ${games.length} games`
      );
    }
  } catch (err) {
    console.error("Poll error:", err.message);
  }
}

console.log("NBA Scoreboard Worker started");
console.log(`Polling ESPN API every ${POLL_INTERVAL / 1000}s`);

// Run immediately, then on interval
pollAndUpsert();
setInterval(pollAndUpsert, POLL_INTERVAL);
