"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { NBA_TEAMS } from "@/lib/teams";

export function TeamPicker({ userId }: { userId: string }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchFavorites() {
      const { data } = await supabase
        .from("favorites")
        .select("team_abbr")
        .eq("user_id", userId);

      if (data) setFavorites(data.map((f) => f.team_abbr));
      setLoading(false);
    }

    fetchFavorites();
  }, [userId]);

  async function toggleTeam(abbr: string) {
    const isFavorite = favorites.includes(abbr);

    if (isFavorite) {
      setFavorites((prev) => prev.filter((t) => t !== abbr));
      await supabase
        .from("favorites")
        .delete()
        .eq("user_id", userId)
        .eq("team_abbr", abbr);
    } else {
      setFavorites((prev) => [...prev, abbr]);
      await supabase
        .from("favorites")
        .insert({ user_id: userId, team_abbr: abbr });
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm text-muted-foreground">
          {favorites.length === 0
            ? "Pick at least 3 teams to follow."
            : `${favorites.length} team${favorites.length === 1 ? "" : "s"} selected`}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
        {NBA_TEAMS.map((team) => {
          const isFav = favorites.includes(team.abbr);
          return (
            <button
              key={team.abbr}
              onClick={() => toggleTeam(team.abbr)}
              className={`group relative flex flex-col items-center gap-2 rounded-lg border p-4 transition-all hover:border-primary/50 ${
                isFav
                  ? "border-amber-400 bg-amber-50 dark:bg-amber-950/20"
                  : "border-border bg-card"
              }`}
            >
              {isFav && (
                <span className="absolute right-2 top-2 text-amber-500">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                    <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z" clipRule="evenodd" />
                  </svg>
                </span>
              )}
              <Image
                src={team.logo}
                alt={team.name}
                width={48}
                height={48}
                className="h-12 w-12 object-contain"
                unoptimized
              />
              <span className="text-xs font-medium text-center">{team.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
