/**
 * El «Basta» bíblico en la pantalla (shared/mesa/basta.ts): la letra que gira como en una tómbola, las cuatro
 * casillas (personaje, lugar, libro y objeto), lo que lleva cada uno, el sello de «¡BASTA!» con su cuenta regresiva,
 * y la revisión de la ronda con los puntos que suben. De los demás solo se ve lo que está en la lista.
 */
import { useEffect, useRef, useState } from "react";
import { Hand } from "lucide-react";
import { BASTA, CATEGORIAS_BASTA, LETRAS_BASTA, NOMBRE_CAT_BASTA, limpiarRespuestaBasta, type CatBasta } from "@shared/mesa/basta-reglas";
import type { BastaVista, JugadaBasta } from "@shared/mesa/basta";
import { mesaSonido } from "./mesa-sonido";
import { Asiento, AvisoMesa, BotonSonido, Cara, Confeti, RelojAnillo, Sello, quedaMs, useAhora, useAvisoCorto, useEventosNuevos, useMusicaDeJuego, useGolpeFinal, sinRobot, type PropsMesa } from "./vida";
import { MARCO, pintada } from "./pintado";
import { useIdioma } from "@/idioma/contexto";
import { IDIOMA_ORIGINAL } from "@shared/idioma";

type Resp = Record<CatBasta, string>;
/** El dibujo de cada casilla (las mismas pinturas de la lotería). */
const DIBUJO: Record<CatBasta, string> = { personaje: "lo-david", lugar: "lo-templo", libro: "lo-rollo", objeto: "lo-cantaro" };
const vacio = (): Resp => ({ personaje: "", lugar: "", libro: "", objeto: "" });

/** La letra que gira y cae (como una tómbola). */
function Letra({ letra, n }: { letra: string | null; n: number }) {
  const [vista, setVista] = useState(letra ?? "?");
  const [gira, setGira] = useState(false);
  useEffect(() => {
    if (!letra) return;
    let k = 0;
    setGira(true);
    const id = setInterval(() => {
      k++;
      setVista(LETRAS_BASTA[Math.floor(Math.random() * LETRAS_BASTA.length)]);
      if (k % 2 === 0) mesaSonido.tic();
      if (k > 14) {
        clearInterval(id);
        setVista(letra);
        setGira(false);
        mesaSonido.campana();
      }
    }, 75);
    return () => clearInterval(id);
  }, [letra, n]);
  return (
    <div className={`relative h-24 w-24 shrink-0 rounded-3xl p-2 sm:h-28 sm:w-28 ${gira ? "" : "mesa-pop"}`} style={MARCO} data-testid="basta-letra">
      <span className="grid h-full w-full place-items-center overflow-hidden rounded-2xl" style={{ background: `url(${pintada("tx-miel")}) center/300% #d9a45a`, boxShadow: "var(--mesa-hueco)" }}>
        <span key={vista} className={`font-serif text-6xl font-black text-[#5c1f10] sm:text-7xl ${gira ? "mesa-letra" : ""}`} style={{ textShadow: "0 2px 0 rgba(255,236,190,.75)" }}>
          {vista}
        </span>
      </span>
    </div>
  );
}

export function BastaUI({ vista: v, nombres, bots, jugar, recibidaEn }: PropsMesa<BastaVista, JugadaBasta>) {
  useMusicaDeJuego("basta");
  const ahora = useAhora(250);
  const [aviso, setAviso] = useAvisoCorto();
  const [r, setR] = useState<Resp>(() => ({ ...vacio(), ...(v.mias ?? {}) }));
  const [sello, setSello] = useState<{ n: number; texto: string; sub?: string; color?: string } | null>(null);
  const [confeti, setConfeti] = useState(0);
  const [letraN, setLetraN] = useState(0);
  const { info } = useIdioma();
  const envio = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ultimoEnviado = useRef<string>("");
  const rRef = useRef(r);
  rRef.current = r;
  const yo = v.yo;
  const escribiendo = v.fase === "escribir" || v.fase === "basta";

  async function enviar(ya = false) {
    if (envio.current) clearTimeout(envio.current);
    envio.current = null;
    const datos = rRef.current;
    const clave = JSON.stringify(datos);
    if (clave === ultimoEnviado.current) return;
    const mandar = async () => {
      ultimoEnviado.current = clave;
      const x = await jugar({ t: "respuestas", r: datos });
      if (!x.ok && x.message && escribiendo) setAviso(x.message);
    };
    if (ya) await mandar();
    else envio.current = setTimeout(() => void mandar(), 700);
  }

  useEventosNuevos(v.eventos, (e) => {
    if (e.t === "letra") {
      setR(vacio());
      ultimoEnviado.current = JSON.stringify(vacio());
      setLetraN((x) => x + 1);
    } else if (e.t === "basta") {
      mesaSonido.campana();
      setSello({ n: e.n, texto: "¡BASTA!", sub: `Lo dijo ${nombres[e.a] ?? "alguien"}: ¡terminen!`, color: "#b8432f" });
      void enviar(true);
    } else if (e.t === "tiempo") {
      setSello({ n: e.n, texto: "¡Tiempo!", color: "#7a5230" });
    } else if (e.t === "ronda") {
      mesaSonido.bien();
    } else if (e.t === "fin") {
      setConfeti((x) => x + 1);
      mesaSonido.fiesta();
    }
  });
  // si la vista trae lo mío (al volver a abrir), lo pongo
  useEffect(() => {
    if (v.mias && !Object.values(rRef.current).some(Boolean)) setR({ ...vacio(), ...v.mias });
  }, [v.mias]);
  useEffect(() => () => {
    if (envio.current) clearTimeout(envio.current);
  }, []);

  useGolpeFinal(v.fase === "fin", yo != null && (v.puntos[yo] ?? 0) >= Math.max(...v.puntos), yo != null);
  const restante = quedaMs(v.restanteMs, recibidaEn, ahora);
  const llenas = CATEGORIAS_BASTA.every((c) => r[c].trim());
  const rev = v.revisada;

  async function basta() {
    await enviar(true);
    const x = await jugar({ t: "basta" });
    if (!x.ok && x.message) setAviso(x.message);
  }

  return (
    <div className="mesa-raiz space-y-3" data-testid="mesa-basta">
      <Confeti disparo={confeti} />
      {sello && <Sello llave={sello.n} texto={sello.texto} sub={sello.sub} color={sello.color} />}
      {/* los jugadores: en el teléfono, en una sola fila que se desliza de lado (así la mesa queda a la vista) */}
      <div className="flex items-center gap-1.5">
        <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-0.5 *:shrink-0 max-md:flex-nowrap md:flex-wrap" style={{ scrollbarWidth: "none" }}>
        {nombres.map((n, a) => (
          <Asiento
            key={a}
            a={a}
            nombre={n}
            bot={bots[a]}
            yo={a === yo}
            activo={v.dijoBasta === a}
            extra={escribiendo ? `lleva ${v.llevan[a] ?? 0} de 4` : `${v.puntos[a] ?? 0} puntos`}
            tam={28}
          />
        ))}
        </div>
        <span className="ml-auto shrink-0">
          <BotonSonido />
        </span>
      </div>

      <section className="mesa-papel mesa-hoja flex items-center gap-4 rounded-3xl p-3">
        <Letra letra={v.letra} n={letraN} />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold text-[#8a4a12]">
            Ronda {v.ronda} de {v.rondas}
          </p>
          <p className="font-serif text-[19px] font-black leading-tight text-[#3a2616]">
            {v.fase === "preparar"
              ? "¡Prepárense! Va a salir la letra…"
              : v.fase === "escribir"
                ? `Palabras de la Biblia con «${v.letra}»`
                : v.fase === "basta"
                  ? "¡Basta! Terminen de escribir…"
                  : v.fase === "revisar"
                    ? "Revisando las respuestas…"
                    : "¡Terminó el «Basta»!"}
          </p>
          {(v.fase === "escribir" || v.fase === "basta" || v.fase === "preparar") && (
            <div className="mt-1 flex items-center gap-2">
              <RelojAnillo ms={restante} total={v.fase === "basta" ? BASTA.bastaMs : v.fase === "preparar" ? BASTA.prepararMs : BASTA.escribirMs} tam={34} />
              {v.fase === "basta" && <span className="mesa-late font-serif text-2xl font-black text-red-700">{Math.ceil(restante / 1000)}</span>}
            </div>
          )}
        </div>
      </section>

      {/* En otra lengua: las palabras se validan con la lista en español (la Reina-Valera), así que se escriben en español. */}
      {info.codigo !== IDIOMA_ORIGINAL && (
        <p className="mesa-dice" data-testid="basta-en-espanol">
          Este juego es en español: escribe las palabras como en la Biblia en español (por ejemplo, Moisés o Jerusalén).
        </p>
      )}

      {escribiendo && yo != null && (
        <section className="grid gap-2.5 sm:grid-cols-2" aria-label="Tus respuestas">
          {CATEGORIAS_BASTA.map((c) => (
            <label key={c} className="mesa-papel mesa-hoja mesa-renglon">
              <img src={pintada(DIBUJO[c])} alt="" width={56} height={56} />
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-bold text-[#8a4a12]">{NOMBRE_CAT_BASTA[c].nombre}</span>
                <input
                  value={r[c]}
                  onChange={(e) => {
                    const t = limpiarRespuestaBasta(e.target.value);
                    setR((x) => ({ ...x, [c]: t }));
                    void enviar();
                  }}
                  onBlur={() => void enviar(true)}
                  placeholder={v.letra ? `${v.letra}…` : ""}
                  maxLength={BASTA.largoMax}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  autoCapitalize="words"
                  className="font-serif"
                  aria-label={`${NOMBRE_CAT_BASTA[c].nombre} con la letra ${v.letra ?? ""}`}
                  data-testid={`basta-${c}`}
                />
              </span>
            </label>
          ))}
        </section>
      )}

      {v.fase === "escribir" && yo != null && (
        <button
          type="button"
          onClick={() => void basta()}
          disabled={!llenas}
          className={`mesa-boton rojo w-full font-serif ${llenas ? "mesa-late" : ""}`}
          data-testid="basta-basta"
        >
          <Hand className="h-6 w-6" aria-hidden="true" /> ¡Basta!
        </button>
      )}

      {rev && (
        <section className="mesa-papel mesa-hoja rounded-3xl p-3 text-[#3a2616]" aria-label="La revisión de la ronda" data-testid="basta-revision">
          <p className="mb-2 px-1 font-serif text-[17px] font-black">
            La ronda de la «{rev.letra}»{rev.dijoBasta != null ? ` · «¡Basta!» de ${sinRobot(nombres[rev.dijoBasta] ?? "")}` : ""}
          </p>
          <ul className="space-y-2">
            {nombres
              .map((n, a) => ({ n, a }))
              .sort((x, y) => (rev.total[y.a] ?? 0) - (rev.total[x.a] ?? 0))
              .map(({ n, a }, k) => (
                <li key={a} className={`rounded-2xl p-2 ${a === yo ? "bg-[#f6b73c66]" : "bg-[#ffffff80]"}`}>
                  <div className="flex items-center gap-2">
                    <Cara nombre={n} n={a} tam={32} />
                    <b className="min-w-0 flex-1 truncate text-[15px]" translate="no">{sinRobot(n)}</b>
                    <b className="font-serif text-[20px] tabular-nums">+{rev.total[a] ?? 0}</b>
                  </div>
                  <div className="mt-1.5 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-x-2 gap-y-1.5 text-[14px]">
                    {CATEGORIAS_BASTA.map((c) => {
                      const cas = rev.casillas[a]?.[c];
                      const mia = a === yo ? rev.miCrudo?.[c] : null;
                      return (
                        <span key={c} className="flex items-center gap-1.5">
                          <img src={pintada(DIBUJO[c])} alt={NOMBRE_CAT_BASTA[c].nombre} width={26} height={26} className="h-[26px] w-[26px] shrink-0 rounded-lg object-cover" />
                          {cas?.canon ? (
                            <span className="mesa-pop flex min-w-0 items-center gap-1" style={{ animationDelay: `${k * 120}ms` }}>
                              <span className="min-w-0 truncate font-bold" translate="no">{cas.canon}</span>
                              <span className={`rounded-full px-1.5 text-[12px] font-black text-white ${cas.repetida ? "bg-[#9a5a08]" : "bg-[#1f7a48]"}`}>{cas.puntos}</span>
                            </span>
                          ) : mia ? (
                            <span className="min-w-0 truncate text-[#7a6650] line-through" title="No está en la lista o no empieza con la letra" translate="no">{mia}</span>
                          ) : (
                            <span className="text-[#7a6650]">—</span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                </li>
              ))}
          </ul>
          <p className="mt-2 px-1 text-[13px] text-[#6b5236]">Lo que nadie más puso vale {BASTA.unica}; repetido, {BASTA.repetida}. Solo se muestran las palabras que están en la lista.</p>
        </section>
      )}

      {v.historial.length > 0 && (
        <section className="mesa-papel mesa-hoja overflow-x-auto rounded-3xl p-3 text-[14px] text-[#3a2616]" aria-label="Los puntos de cada ronda">
          <table className="w-full">
            <thead>
              <tr className="text-[13px] text-[#8a4a12]">
                <th className="text-left font-bold">Quién</th>
                {v.historial.map((h, i) => (
                  <th key={i} className="text-center font-serif text-[16px]">
                    {h.letra}
                  </th>
                ))}
                <th className="text-right font-bold">Total</th>
              </tr>
            </thead>
            <tbody>
              {nombres.map((n, a) => (
                <tr key={a}>
                  <td className="max-w-[8rem] truncate py-1 font-bold" translate="no">
                    {sinRobot(n)}
                  </td>
                  {v.historial.map((h, i) => (
                    <td key={i} className="text-center tabular-nums">
                      {h.total[a] ?? 0}
                    </td>
                  ))}
                  <td className="text-right text-[16px] font-black tabular-nums">{v.puntos[a] ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      <AvisoMesa texto={aviso} />
    </div>
  );
}
