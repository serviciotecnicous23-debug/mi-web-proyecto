/**
 * El «Basta» bíblico en la pantalla (shared/mesa/basta.ts): la letra que gira como en una tómbola, las cuatro
 * casillas (personaje, lugar, libro y objeto), lo que lleva cada uno, el sello de «¡BASTA!» con su cuenta regresiva
 * (cae sobre la letra: no tapa lo que los demás todavía escriben), y la revisión de la ronda por partes: una casilla, los
 * puntos de cada quien, la que sigue, y al final quién ganó la ronda. De los demás solo se ve lo que está en la lista.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Hand, Star } from "lucide-react";
import { anillo, brasas, centro, chispas, chispasDe, quieto, vibra } from "@/games/chispa";
import { BASTA, CATEGORIAS_BASTA, LETRAS_BASTA, NOMBRE_CAT_BASTA, limpiarRespuestaBasta, normalizarBasta, type CatBasta } from "@shared/mesa/basta-reglas";
import type { BastaVista, JugadaBasta } from "@shared/mesa/basta";
import { batallaSonido, mesaSonido } from "./mesa-sonido";
import { Asiento, AvisoMesa, BotonSonido, Cara, Confeti, RelojAnillo, Sello, quedaMs, useAhora, useAvisoCorto, useEventosNuevos, useMusicaDeJuego, useGolpeFinal, sinRobot, type PropsMesa } from "./vida";
import { MARCO, pintada } from "./pintado";
import { useIdioma } from "@/idioma/contexto";
import { IDIOMA_ORIGINAL } from "@shared/idioma";
import "./grupo.css";

type Resp = Record<CatBasta, string>;
/** El dibujo de cada casilla (las mismas pinturas de la lotería). */
const DIBUJO: Record<CatBasta, string> = { personaje: "lo-david", lugar: "lo-templo", libro: "lo-rollo", objeto: "lo-cantaro" };
const vacio = (): Resp => ({ personaje: "", lugar: "", libro: "", objeto: "" });

const est = (x: Record<`--${string}`, string | number>) => x as CSSProperties;
/** Cómo va una casilla: vacía, con otra inicial, o bien. */
const comoVa = (texto: string, letra: string | null) => {
  const x = normalizarBasta(texto);
  return !letra || x.length < 2 ? undefined : x[0] === letra.toLowerCase() ? "bien" : x.length > 2 ? "otra" : undefined;
};

/** La letra: una ficha de madera que rueda cada vez más despacio, salta y cae en la mesa con todo su peso. */
function Letra({ letra, n, cae, pinta }: { letra: string | null; n: number; cae: () => void; /** En la revisión, la casilla que se mira. */ pinta: CatBasta | null }) {
  const [vista, setVista] = useState(letra ?? "?"), [gira, setGira] = useState(false), ficha = useRef<HTMLDivElement>(null), fin = useRef(cae);
  fin.current = cae;
  useEffect(() => {
    if (!letra || !n || quieto()) return setVista(letra ?? "?");
    let k = 0, id = 0;
    setGira(true);
    const paso = () => {
      if (++k <= 13) {
        setVista((a) => LETRAS_BASTA.filter((x) => x !== a)[Math.floor(Math.random() * (LETRAS_BASTA.length - 1))]);
        if (k % 2) mesaSonido.tic();
        id = window.setTimeout(paso, 45 + k * k * 0.8);
        return;
      }
      setVista(letra);
      setGira(false);
      ficha.current?.animate([
        { transform: "none", easing: "cubic-bezier(.2,.7,.4,1)" },
        { transform: "translateY(-34px) scale(1.34) rotate(-11deg)", offset: 0.42, easing: "cubic-bezier(.6,0,.9,.5)" },
        { transform: "translateY(3px) scale(1.08,.86)", offset: 0.66, easing: "ease-out" },
        { transform: "translateY(-5px) scale(.97,1.04) rotate(2deg)", offset: 0.82, easing: "ease-in" },
        { transform: "none" },
      ], { duration: 620 });
      id = window.setTimeout(() => {
        const f = ficha.current;
        if (!f) return;
        const [x, y] = centro(f);
        batallaSonido.golpazo(0.55);
        mesaSonido.campana();
        chispas(x, y, { n: 26, fuerza: 1.15 });
        anillo(x, y, 92);
        vibra(28);
        fin.current();
      }, 400);
    };
    paso();
    return () => clearTimeout(id);
  }, [letra, n]);
  return (
    <div ref={ficha} className="bl-ficha" style={MARCO} data-testid="basta-letra">
      <span style={{ backgroundImage: `url(${pintada("tx-miel")})` }}>
        {pinta ? <img key={pinta} src={pintada(DIBUJO[pinta])} alt="" width={120} height={120} className="mesa-pop" /> : <b key={gira ? vista : "ya"} className={gira ? "bl-pasa" : undefined} translate="no">{vista}</b>}
      </span>
    </div>
  );
}

// ------------------------------------------------------------ la revisión, por partes
/** Cuándo se destapa la primera casilla, cada cuánto sale la que sigue, y cuánto después se dice cuánto vale (ms). */
const ABRE = 900, CADA = 1550, VALE = 680;
const CUENTA = ABRE + CADA * CATEGORIAS_BASTA.length + 150;
type Revisada = NonNullable<BastaVista["revisada"]>;

function Revision({ rev, nombres, yo, lleva }: { rev: Revisada; nombres: string[]; yo: number | null; lleva: number }) {
  const caja = useRef<HTMLUListElement>(null), donde = useRef(new Map<number, number>()), visto = useRef(-9);
  const abierta = (i: number) => lleva >= ABRE + CADA * i, valen = CATEGORIAS_BASTA.filter((_, i) => lleva >= ABRE + CADA * i + VALE).length, cuenta = lleva >= CUENTA;
  const abiertas = CATEGORIAS_BASTA.filter((_, i) => abierta(i)).length, alto = Math.max(...rev.total), filas = nombres.map((n, a) => ({ n, a }));
  if (cuenta) filas.sort((x, y) => (rev.total[y.a] ?? 0) - (rev.total[x.a] ?? 0));
  // los sonidos de cada paso (al abrir la pantalla a mitad de la revisión, lo viejo no suena)
  const paso = abiertas * 10 + valen + (cuenta ? 100 : 0);
  useEffect(() => {
    const primera = visto.current === -9, antes = visto.current;
    visto.current = paso;
    if (primera || paso === antes) return;
    if (cuenta && antes < 100) {
      if (!alto) return;
      const suya = yo != null && rev.total[yo] === alto;
      suya ? mesaSonido.bien() : mesaSonido.sello();
      for (const li of caja.current?.querySelectorAll("[data-gana]") ?? []) chispasDe(li, { n: 30, espera: 520 });
      return;
    }
    if (Math.floor(antes / 10) < abiertas) return mesaSonido.carta();
    const c = yo == null ? null : rev.casillas[yo]?.[CATEGORIAS_BASTA[valen - 1]];
    if (!c?.canon) return yo != null && rev.miCrudo?.[CATEGORIAS_BASTA[valen - 1]] ? mesaSonido.mal() : mesaSonido.tic();
    mesaSonido.monedas(c.repetida ? 2 : 5);
    if (!c.repetida) chispasDe(caja.current?.querySelector(`[data-a="${yo}"] [data-c="${valen - 1}"]`), { n: 16 });
  }, [paso]);
  // al contar, cada quien se corre a su puesto
  useLayoutEffect(() => {
    for (const li of Array.from(caja.current?.children ?? []) as HTMLElement[]) {
      const a = Number(li.dataset.a), y = li.offsetTop, x = donde.current.get(a);
      if (x !== undefined && x !== y && !quieto()) li.animate([{ translate: `0 ${x - y}px` }, { translate: "0 0" }], { duration: 640, easing: "cubic-bezier(.35,1.25,.5,1)" });
      donde.current.set(a, y);
    }
  }, [cuenta]);
  return (
    <section className="mesa-papel mesa-hoja rounded-3xl p-3 text-[#3a2616]" aria-label="La revisión de la ronda" data-testid="basta-revision">
      <p className="mb-2 px-1 font-serif text-[17px] font-black">
        La ronda de la «{rev.letra}»{rev.dijoBasta != null ? ` · «¡Basta!» de ${sinRobot(nombres[rev.dijoBasta] ?? "")}` : ""}
      </p>
      <ul className="bl-filas" ref={caja}>
        {filas.map(({ n, a }, k) => {
          const suma = CATEGORIAS_BASTA.slice(0, valen).reduce((s, c) => s + (rev.casillas[a]?.[c]?.puntos ?? 0), 0);
          return (
            <li key={a} data-a={a} data-yo={a === yo || undefined} data-gana={(cuenta && alto > 0 && rev.total[a] === alto) || undefined} style={est({ "--k": k })}>
              <div className="flex items-center gap-2">
                <Cara nombre={n} n={a} tam={32} />
                <b className="min-w-0 flex-1 truncate text-[15px]" translate="no">{sinRobot(n)}</b>
                {cuenta && alto > 0 && rev.total[a] === alto && <Star className="bl-estrella" aria-hidden="true" />}
                <b key={suma} className={`font-serif text-[20px] tabular-nums ${suma ? "mesa-pop" : ""}`}>+{suma}</b>
              </div>
              <div className="bl-celdas">
                {CATEGORIAS_BASTA.map((c, i) => {
                  const cas = rev.casillas[a]?.[c], mia = a === yo ? rev.miCrudo?.[c] : null, ya = i < valen;
                  return (
                    <span key={c} data-c={i} data-abierta={abierta(i) || undefined} data-vale={ya ? (cas?.canon ? (cas.repetida ? "igual" : "sola") : "no") : undefined}>
                      <img src={pintada(DIBUJO[c])} alt={NOMBRE_CAT_BASTA[c].nombre} width={26} height={26} />
                      {abierta(i) && (cas?.canon ? <b translate="no">{cas.canon}</b> : mia ? <b translate="no" title="No está en la lista o no empieza con la letra">{mia}</b> : <i>—</i>)}
                      {ya && cas?.canon && <em>{cas.puntos}</em>}
                    </span>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 px-1 text-[13px] text-[#6b5236]">Lo que nadie más puso vale {BASTA.unica}; repetido, {BASTA.repetida}. Solo se muestran las palabras que están en la lista.</p>
    </section>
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
  const rRef = useRef(r), raiz = useRef<HTMLDivElement>(null), boton = useRef<HTMLButtonElement>(null);
  rRef.current = r;
  const yo = v.yo;
  const escribiendo = v.fase === "escribir" || v.fase === "basta";

  /** La mesa recibe un golpe: todo lo que está encima salta un poco. */
  const golpe = (f: number) => {
    if (quieto()) return;
    Array.from(raiz.current?.querySelectorAll<HTMLElement>(".mesa-hoja, .bl-basta") ?? []).forEach((x, i) =>
      x.animate([{ translate: "0 0" }, { translate: `0 ${-f}px`, rotate: `${(i % 2 ? 1 : -1) * f * 0.11}deg`, offset: 0.3 }, { translate: "0 2px", offset: 0.62 }, { translate: "0 0", rotate: "0deg" }], { duration: 380, delay: i * 22, easing: "ease-out" }));
  };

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
      batallaSonido.golpazo(1);
      mesaSonido.campana();
      vibra([40, 50, 70]);
      golpe(7);
      setSello({ n: e.n, texto: "¡BASTA!", color: "#b8432f" });
      void enviar(true);
    } else if (e.t === "tiempo") {
      setSello({ n: e.n, texto: "¡Tiempo!", color: "#7a5230" });
    } else if (e.t === "ronda") {
      // con el teclado, la pantalla quedó más abajo: la revisión se ve desde arriba
      raiz.current?.scrollIntoView({ block: "start", behavior: quieto() ? "auto" : "smooth" });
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
  const rev = v.revisada, lleva = v.fase === "revisar" ? BASTA.revisarMs - restante : Infinity, mira = v.fase === "revisar" && lleva < CUENTA ? CATEGORIAS_BASTA[Math.min(CATEGORIAS_BASTA.length - 1, Math.floor((lleva - ABRE) / CADA))] ?? null : null, conto = lleva >= CUENTA;
  useEffect(() => {
    if (!llenas || v.fase !== "escribir" || !boton.current) return;
    brasas(...centro(boton.current), { n: 18, ancho: boton.current.offsetWidth * 0.8 });
    vibra(18);
  }, [llenas, v.fase]);
  // «Siguiente» del teclado del teléfono: a la casilla que sigue, y en la última se esconde el teclado
  const sigue = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const todas = Array.from(raiz.current?.querySelectorAll<HTMLInputElement>(".mesa-renglon input") ?? []), k = todas.indexOf(e.currentTarget), otra = todas[k + 1];
    otra ? otra.focus() : e.currentTarget.blur();
  };

  const pasadas = conto ? v.historial : v.historial.slice(0, -1);

  async function basta() {
    await enviar(true);
    const x = await jugar({ t: "basta" });
    if (!x.ok && x.message) setAviso(x.message);
  }

  return (
    <div ref={raiz} className="mesa-raiz bl space-y-3" data-fase={v.fase} data-testid="mesa-basta">
      <Confeti disparo={confeti} />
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
            extra={escribiendo ? `lleva ${v.llevan[a] ?? 0} de 4` : `${(v.puntos[a] ?? 0) - (conto ? 0 : rev?.total[a] ?? 0)} puntos`}
            tam={28}
          />
        ))}
        </div>
        <span className="ml-auto shrink-0">
          <BotonSonido />
        </span>
      </div>

      <section className="mesa-papel mesa-hoja bl-cabeza rounded-3xl p-3">
        {sello && <div className="bl-sello" key={sello.n}><Sello llave={sello.n} texto={sello.texto} color={sello.color} /></div>}
        <Letra letra={v.letra} n={letraN} cae={() => golpe(5)} pinta={mira} />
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
                    ? mira ? <span key={mira} className="mesa-pop inline-block">{NOMBRE_CAT_BASTA[mira].nombre}</span> : conto ? "Así quedó la ronda" : "Revisando las respuestas…"
                    : "¡Terminó el «Basta»!"}
          </p>
          {(v.fase === "escribir" || v.fase === "preparar") && (
            <div className="mt-1 flex items-center gap-2">
              <RelojAnillo ms={restante} total={v.fase === "preparar" ? BASTA.prepararMs : BASTA.escribirMs} tam={34} />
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
          {CATEGORIAS_BASTA.map((c, i) => {
            const va = comoVa(r[c], v.letra);
            return (
            <label key={c} className="mesa-papel mesa-hoja mesa-renglon" data-va={va} style={est({ "--k": i })}>
              <img src={pintada(DIBUJO[c])} alt="" width={56} height={56} />
              <span className="min-w-0 flex-1">
                <span className="bl-nombre"><span>{NOMBRE_CAT_BASTA[c].nombre}</span>{va === "otra" && <em>{`Empieza con «${v.letra}»`}</em>}</span>
                <input
                  value={r[c]}
                  onChange={(e) => {
                    const t = limpiarRespuestaBasta(e.target.value);
                    setR((x) => ({ ...x, [c]: t }));
                    void enviar();
                  }}
                  onBlur={() => void enviar(true)}
                  onKeyDown={sigue}
                  enterKeyHint={i < CATEGORIAS_BASTA.length - 1 ? "next" : "done"}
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
              <i className="bl-visto" aria-hidden="true"><Check /></i>
            </label>
            );
          })}
        </section>
      )}

      {v.fase === "escribir" && yo != null && (
        <button ref={boton} type="button" onClick={() => void basta()} disabled={!llenas} className={`mesa-boton rojo bl-basta w-full font-serif ${llenas ? "mesa-late" : ""}`} data-testid="basta-basta">
          <span><Hand className="h-6 w-6" aria-hidden="true" /> ¡Basta!</span>
          <span className="bl-luces" aria-hidden="true">{CATEGORIAS_BASTA.map((c) => <i key={c} data-hay={!!r[c].trim() || undefined} />)}</span>
        </button>
      )}
      {v.fase === "basta" && (
        <div className="bl-mecha" role="status">
          <i style={est({ "--ms": `${restante}ms`, "--de": restante / BASTA.bastaMs })} key={`mecha ${v.ronda}`} />
          <span>{v.dijoBasta === yo ? "¡Lo dijiste tú primero!" : <><b translate="no">{sinRobot(nombres[v.dijoBasta ?? 0] ?? "")}</b> <span>dijo «¡Basta!»</span></>}</span>
          <strong key={Math.ceil(restante / 1000)} className="mesa-pop font-serif">{Math.ceil(restante / 1000)}</strong>
        </div>
      )}

      {rev && <Revision key={rev.letra} rev={rev} nombres={nombres} yo={yo} lleva={lleva} />}

      {v.historial.length > (conto ? 0 : 1) && (
        <section className="mesa-papel mesa-hoja overflow-x-auto rounded-3xl p-3 text-[14px] text-[#3a2616]" aria-label="Los puntos de cada ronda">
          <table className="w-full">
            <thead>
              <tr className="text-[13px] text-[#8a4a12]">
                <th className="text-left font-bold">Quién</th>
                {pasadas.map((h, i) => (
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
                  {pasadas.map((h, i) => (
                    <td key={i} className="text-center tabular-nums">
                      {h.total[a] ?? 0}
                    </td>
                  ))}
                  <td className="text-right text-[16px] font-black tabular-nums">{pasadas.reduce((x, h) => x + (h.total[a] ?? 0), 0)}</td>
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
