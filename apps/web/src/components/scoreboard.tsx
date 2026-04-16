"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { GameCard } from "@/components/game-card";
import type { Game } from "@/lib/types";

export function Scoreboard({ favoriteTeams }: { favoriteTeams: string[] | null }) {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchGames() {
      const { data } = await supabase
        .from("games")
        .select("*")
        .order("start_time", { ascending: true });

      if (data) setGames(data as Game[]);
      setLoading(false);
    }

    fetchGames();

    const channel = supabase
      .channel("games-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "games" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setGames((prev) => [...prev, payload.new as Game]);
          } else if (payload.eventType === "UPDATE") {
            setGames((prev) =>
              prev.map((g) => (g.id === (payload.new as Game).id ? (payload.new as Game) : g))
            );
          } else if (payload.eventType === "DELETE") {
            setGames((prev) =>
              prev.filter((g) => g.id !== (payload.old as { id: string }).id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filtered =
    favoriteTeams && favoriteTeams.length > 0
      ? games.filter(
          (g) =>
            favoriteTeams.includes(g.home_abbr) ||
            favoriteTeams.includes(g.away_abbr)
        )
      : games;

  const live = filtered.filter((g) => g.status === "in_progress");
  const upcoming = filtered.filter((g) => g.status === "scheduled");
  const completed = filtered.filter((g) => g.status === "final");

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">No games today.</p>
        {favoriteTeams && favoriteTeams.length > 0 && (
          <p className="text-sm text-muted-foreground mt-1">
            None of your favorite teams are playing right now.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {live.length > 0 && (
        <Section title="Live" games={live} />
      )}
      {upcoming.length > 0 && (
        <Section title="Upcoming" games={upcoming} />
      )}
      {completed.length > 0 && (
        <Section title="Completed" games={completed} />
      )}
    </div>
  );
}

function Section({ title, games }: { title: string; games: Game[] }) {
  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {games.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>
    </div>
  );
}
