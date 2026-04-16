import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TeamPicker } from "@/components/team-picker";

export default async function MyTeams() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in");
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">My Teams</h1>
        <p className="text-sm text-muted-foreground">
          Select teams to follow. Your scoreboard will show only their games.
        </p>
      </div>
      <TeamPicker userId={user.id} />
    </div>
  );
}
