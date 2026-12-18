// La galería del elenco ilustrado (docs/academia-personajes-ilustrados.md): solo la ve la Administración, en su panel
// (?tab=personaje), encima del banco del 3D.
// - Todo el elenco en fotos quietas (la llama, los diez animales, los seis maestros y Bernabé); los que todavía no
//   tienen su dibujo dicen «En camino».
// - El elegido en grande y vivo, con un botón por estado para verlo moverse y otro para verlo hablar.
// - Todas sus poses pintadas, quietas (así el navegador no abre un lienzo por cada una).
import { useMemo, useState } from "react";
import { MessageCircle, Star } from "lucide-react";
import { DEF, ESTADOS, NOMBRE_ESTADO, type Estado } from "@/components/academia/personaje2d";
import { Actor, ELENCO, FotoActor, IDS_ANIMALES, IDS_MAESTROS, tieneDibujo, type IdActor } from "@/components/academia/actor";
import { datosDe, urlPose } from "@/components/academia/actor/elenco";
import type { Pose } from "@/components/academia/actor/tipos";

const GRUPOS: { titulo: string; ids: readonly IdActor[] }[] = [
  { titulo: "La anfitriona", ids: ["llama"] },
  { titulo: "Los compañeros de práctica", ids: IDS_ANIMALES },
  { titulo: "Los maestros", ids: IDS_MAESTROS },
  { titulo: "El tutor", ids: ["bernabe"] },
];

/** Los estados que se quedan (los demás son gestos que terminan solos). */
const DE_FONDO = new Set<Estado>(ESTADOS.filter((e) => !DEF[e].dura));

export default function PersonajesVivos() {
  const [id, setId] = useState<IdActor>("llama");
  const [fondo, setFondo] = useState<Estado>("reposo");
  const [gesto, setGesto] = useState<{ estado: Estado; n: number } | null>(null);
  const [habla, setHabla] = useState(false);
  const datos = datosDe(id);
  const poses = useMemo(() => (datos ? (Object.keys(datos.poses) as Pose[]) : []), [datos]);
  const listos = GRUPOS.flatMap((g) => g.ids).filter(tieneDibujo).length;
  const tocar = (e: Estado) => {
    if (DE_FONDO.has(e)) {
      setFondo(e);
      setGesto(null);
    } else setGesto((g) => ({ estado: e, n: (g?.n ?? 0) + 1 }));
  };
  return (
    <section className="ac-tarjeta space-y-4 p-4 font-ac-ui text-ac-texto" data-testid="personajes-vivos">
      <div>
        <h2 className="ac-h-seccion flex items-center gap-2">
          <Star className="h-5 w-5 text-ac-oro" fill="currentColor" fillOpacity={0.3} aria-hidden />
          Personajes ilustrados
        </h2>
        <p className="mt-1 text-sm text-ac-texto-2">
          El elenco de la academia: la llama, los diez compañeros de práctica, los seis maestros y Bernabé. Respiran, parpadean, hablan y
          reaccionan. Toca un personaje y después un estado para verlo moverse. Ya están pintados {listos} de 18.
        </p>
      </div>

      {GRUPOS.map((g) => (
        <div key={g.titulo}>
          <p className="ac-etiqueta uppercase text-ac-tenue">{g.titulo}</p>
          <div className="mt-1.5 flex flex-wrap gap-2" role="radiogroup" aria-label={g.titulo}>
            {g.ids.map((a) => {
              const listo = tieneDibujo(a);
              return (
                <button
                  key={a}
                  type="button"
                  role="radio"
                  aria-checked={a === id}
                  disabled={!listo}
                  onClick={() => {
                    setId(a);
                    setFondo("reposo");
                    setGesto({ estado: "saluda", n: Date.now() });
                  }}
                  className={`flex h-12 items-center gap-2 rounded-2xl border-[1.5px] pl-1.5 pr-3 text-sm font-bold transition-colors ${
                    a === id ? "border-ac-pri bg-ac-pri-suave" : "border-ac-borde bg-ac-sup hover:border-ac-borde-f"
                  } disabled:cursor-default disabled:opacity-55`}
                  data-testid={`actor-${a}`}
                >
                  {listo ? <FotoActor id={a} tam={36} /> : <span className="h-9 w-9 rounded-full bg-ac-sup-2" aria-hidden />}
                  <span className="text-left leading-tight">
                    {ELENCO[a].nombre}
                    {!listo && <span className="block text-[11px] font-semibold text-ac-tenue">En camino</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="grid gap-4 md:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <div className="ac-escena flex justify-center pt-6">
          <Actor
            key={id}
            id={id}
            alto={330}
            llenar
            principal
            tocable
            estado={fondo}
            reaccion={gesto}
            hablando={habla ? true : undefined}
            etiqueta={`${ELENCO[id].nombre}: ${NOMBRE_ESTADO[gesto?.estado ?? fondo]}`}
            className="w-full"
          />
        </div>
        <div>
          <p className="ac-h-tarjeta">{ELENCO[id].nombre}</p>
          <p className="text-sm text-ac-texto-2">{ELENCO[id].lema}</p>
          <button
            type="button"
            onClick={() => setHabla((h) => !h)}
            aria-pressed={habla}
            className={`mt-3 ac-btn-sec h-10 min-h-0 ${habla ? "!border-ac-pri !bg-ac-pri-suave" : ""}`}
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            {habla ? "Dejar de hablar" : "Hacerlo hablar"}
          </button>
          <p className="mt-4 ac-etiqueta uppercase text-ac-tenue">Estados</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {ESTADOS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => tocar(e)}
                className={`h-9 rounded-full border px-3 text-[13px] font-semibold ${
                  e === fondo && !gesto ? "border-ac-pri bg-ac-pri-suave" : "border-ac-borde bg-ac-sup hover:border-ac-borde-f"
                }`}
                data-testid={`estado-${e}`}
              >
                {NOMBRE_ESTADO[e]}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-ac-tenue">
            Los que se quedan: {ESTADOS.filter((e) => DE_FONDO.has(e)).map((e) => NOMBRE_ESTADO[e]).join(" · ")}. Los demás son gestos que terminan
            solos. Tocar al personaje también lo hace reaccionar.
          </p>
        </div>
      </div>

      {datos && (
        <div>
          <p className="ac-etiqueta uppercase text-ac-tenue">Sus poses pintadas ({poses.length})</p>
          <ul className="mt-1.5 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
            {poses.map((p) => (
              <li key={p} className="rounded-2xl border border-ac-borde bg-ac-sup-2 p-1 text-center">
                <img src={urlPose(id, p, datos.poses[p]!)} alt="" loading="lazy" className="mx-auto aspect-square w-full object-contain" draggable={false} />
                <span className="block truncate text-[11px] font-semibold text-ac-texto-2">{p}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
