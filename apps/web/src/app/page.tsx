import { createClient } from "@/lib/supabase/server";
import { Scoreboard } from "@/components/scoreboard";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let favoriteTeams: string[] | null = null;

  if (user) {
    const { data } = await supabase
      .from("favorites")
      .select("team_abbr")
      .eq("user_id", user.id);

    if (data && data.length > 0) {
      favoriteTeams = data.map((f) => f.team_abbr);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Scoreboard</h1>
        {user && favoriteTeams ? (
          <p className="text-sm text-muted-foreground">
            Showing games for your favorite teams
          </p>
        ) : user ? (
          <p className="text-sm text-muted-foreground">
            Pick favorite teams in My Teams to filter games
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Sign in to follow your favorite teams
          </p>
        )}
      </div>
      <Scoreboard favoriteTeams={favoriteTeams} />
    </div>
  );
}
