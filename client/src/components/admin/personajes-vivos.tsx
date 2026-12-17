// La galería de los personajes vivos (docs/academia-personajes-vivos.md): solo la ve la Administración, en su panel
// (?tab=personaje), encima del banco del 3D.
// - Cada figura en grande y viva, con un botón por estado para verlo moverse, y todos sus estados en fotos quietas.
// - La llama es una propuesta: los alumnos no la ven hasta que Luis apruebe su diseño.
import { useMemo, useState } from "react";
import { Flame, Sparkles } from "lucide-react";
import { aspectoInicial, type Aspecto } from "@shared/academia-personaje";
import { DEF, ESTADOS, NOMBRE_ESTADO, Personaje2D, retratoURL, type Estado, type Quien } from "@/components/academia/personaje2d";

type Muestra = { id: string; nombre: string; quien: Quien };

const MUESTRAS: Muestra[] = [
  { id: "llama", nombre: "La llama (propuesta)", quien: { tipo: "llama" } },
  { id: "h", nombre: "Alumno", quien: { tipo: "alumno", aspecto: aspectoInicial("h") } },
  { id: "m", nombre: "Alumna", quien: { tipo: "alumno", aspecto: { ...aspectoInicial("m"), piel: 6, colorPelo: 0, ojos: 2, torso: "torso:uniforme", piernas: "piernas:estudio-oscuro", mano: "mano:nada" } } },
  {
    id: "radio",
    nombre: "Uniforme de la radio",
    quien: { tipo: "alumno", aspecto: { ...aspectoInicial("h"), piel: 8, pelo: "rapado", colorPelo: 0, barba: true, torso: "torso:uniforme-radio", piernas: "piernas:estudio-oscuro", mano: "mano:nada" } },
  },
];

/** Los estados que se quedan (los demás son gestos que terminan solos). */
const DE_FONDO = new Set<Estado>(ESTADOS.filter((e) => !DEF[e].dura));

export default function PersonajesVivos() {
  const [muestra, setMuestra] = useState<Muestra>(MUESTRAS[0]);
  const [fondo, setFondo] = useState<Estado>("reposo");
  const [gesto, setGesto] = useState<{ estado: Estado; n: number } | null>(null);
  const aspecto: Aspecto | null = muestra.quien.tipo === "alumno" ? muestra.quien.aspecto : null;
  const fotos = useMemo(() => ESTADOS.map((e) => ({ e, url: retratoURL(muestra.quien, "medio", e) })), [muestra]);
  const tocar = (e: Estado) => {
    if (DE_FONDO.has(e)) {
      setFondo(e);
      setGesto(null);
    } else setGesto((g) => ({ estado: e, n: (g?.n ?? 0) + 1 }));
  };
  return (
    <section className="rounded-3xl border border-amber-300/60 bg-card p-4 space-y-4" data-testid="personajes-vivos">
      <div>
        <h2 className="font-display text-xl font-bold flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-amber-600" aria-hidden />
          Personajes vivos
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Así se ven ahora en la academia: respiran, parpadean, miran y reaccionan. Toca un estado para verlo moverse.
        </p>
        <p className="mt-1 text-sm text-amber-800 dark:text-amber-200 flex items-start gap-1.5">
          <Flame className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          La llama es una propuesta de mascota: los alumnos no la ven hasta que apruebes su diseño.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Qué personaje ver">
        {MUESTRAS.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={m.id === muestra.id}
            onClick={() => {
              setMuestra(m);
              setFondo("reposo");
              setGesto({ estado: "saluda", n: Date.now() });
            }}
            className={`h-10 rounded-full border-2 px-3.5 text-sm font-bold ${m.id === muestra.id ? "border-amber-500 bg-amber-50 dark:bg-amber-950/40" : "border-border"}`}
          >
            {m.nombre}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <Personaje2D
          key={muestra.id}
          aspecto={aspecto}
          figura={muestra.quien.tipo === "llama" ? "llama" : undefined}
          alto={340}
          llenar
          vivo
          girable
          estado={fondo}
          reaccion={gesto}
          className="w-full rounded-3xl"
          etiqueta={`${muestra.nombre}: ${NOMBRE_ESTADO[gesto?.estado ?? fondo]}`}
        />
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Estados</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {ESTADOS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => tocar(e)}
                className={`h-9 rounded-full border px-3 text-[13px] font-semibold ${e === fondo && !gesto ? "border-amber-500 bg-amber-50 dark:bg-amber-950/40" : "border-border hover:border-amber-400"}`}
                data-testid={`estado-${e}`}
              >
                {NOMBRE_ESTADO[e]}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Los que se quedan: {ESTADOS.filter((e) => DE_FONDO.has(e)).map((e) => NOMBRE_ESTADO[e]).join(" · ")}. Los demás son gestos que terminan solos.</p>
        </div>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Todos sus estados</p>
        <ul className="mt-1.5 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
          {fotos.map(({ e, url }) => (
            <li key={e} className="rounded-2xl border border-border bg-gradient-to-b from-amber-50 to-orange-100/60 dark:from-stone-800 dark:to-stone-900 p-1 text-center">
              <button type="button" onClick={() => tocar(e)} className="w-full" aria-label={`Ver «${NOMBRE_ESTADO[e]}»`}>
                <img src={url} alt="" className="mx-auto aspect-[4/5] w-full" draggable={false} />
                <span className="block truncate text-[11px] font-semibold">{NOMBRE_ESTADO[e]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
