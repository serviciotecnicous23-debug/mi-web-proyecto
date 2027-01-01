/** La tabla de los mejores puntajes de un juego (la usa «El aprendiz del templo»). */
import { Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type Board = {
  top: { rank: number; name: string; avatarUrl: string | null; score: number; isMe: boolean }[];
  mine: { best: number; rank: number; plays: number } | null;
};

export function Leaderboard({ board, loading }: { board: Board | null; loading?: boolean }) {
  if (loading) {
    return (
      <div className="flex justify-center py-4">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!board?.top.length) return <p className="py-3 text-center text-sm text-muted-foreground">Todavía nadie está en la tabla. ¡Sé el primero!</p>;
  return (
    <div>
      <ol className="divide-y rounded-lg border">
        {board.top.map((r) => (
          <li key={r.rank} className={`flex items-center gap-3 px-3 py-2 text-sm ${r.isMe ? "bg-primary/10 font-semibold" : ""}`}>
            <span className={`w-6 text-center font-bold ${r.rank === 1 ? "text-yellow-500" : r.rank === 2 ? "text-slate-400" : r.rank === 3 ? "text-amber-700" : "text-muted-foreground"}`}>
              {r.rank}
            </span>
            <Avatar className="h-7 w-7">
              {r.avatarUrl && <AvatarImage src={r.avatarUrl} alt="" />}
              <AvatarFallback className="text-[10px]">{r.name.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="min-w-0 flex-1 truncate">{r.isMe ? `${r.name} (tú)` : r.name}</span>
            <span className="tabular-nums">{r.score.toLocaleString("es-419")}</span>
          </li>
        ))}
      </ol>
      {board.mine && !board.top.some((r) => r.isMe) && (
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Tu mejor puntaje: <b>{board.mine.best.toLocaleString("es-419")}</b> · puesto {board.mine.rank}
        </p>
      )}
    </div>
  );
}
