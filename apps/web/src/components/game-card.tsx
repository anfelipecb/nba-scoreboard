import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Game } from "@/lib/types";

function formatTime(isoString: string) {
  const date = new Date(isoString);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
    timeZoneName: "short",
  });
}

export function GameCard({ game }: { game: Game }) {
  const isLive = game.status === "in_progress";
  const isFinal = game.status === "final";
  const isScheduled = game.status === "scheduled";

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4">
        {/* Status bar */}
        <div className="mb-3 flex items-center justify-center">
          {isLive && (
            <Badge variant="destructive" className="gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              {game.game_clock || "LIVE"}
            </Badge>
          )}
          {isFinal && (
            <Badge variant="secondary">Final</Badge>
          )}
          {isScheduled && (
            <span className="text-xs text-muted-foreground">
              {formatTime(game.start_time)}
            </span>
          )}
        </div>

        {/* Teams */}
        <div className="space-y-3">
          <TeamRow
            logo={game.away_logo}
            name={game.away_team}
            abbr={game.away_abbr}
            score={game.away_score}
            isWinning={!isScheduled && game.away_score > game.home_score}
            showScore={!isScheduled}
          />
          <TeamRow
            logo={game.home_logo}
            name={game.home_team}
            abbr={game.home_abbr}
            score={game.home_score}
            isWinning={!isScheduled && game.home_score > game.away_score}
            showScore={!isScheduled}
          />
        </div>
      </CardContent>
    </Card>
  );
}

function TeamRow({
  logo,
  name,
  abbr,
  score,
  isWinning,
  showScore,
}: {
  logo: string;
  name: string;
  abbr: string;
  score: number;
  isWinning: boolean;
  showScore: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Image
          src={logo}
          alt={name}
          width={32}
          height={32}
          className="h-8 w-8 object-contain"
          unoptimized
        />
        <div>
          <p className={`text-sm font-medium ${isWinning ? "text-foreground" : "text-muted-foreground"}`}>
            {name}
          </p>
          <p className="text-xs text-muted-foreground">{abbr}</p>
        </div>
      </div>
      {showScore && (
        <span className={`text-xl tabular-nums ${isWinning ? "font-bold text-foreground" : "text-muted-foreground"}`}>
          {score}
        </span>
      )}
    </div>
  );
}
