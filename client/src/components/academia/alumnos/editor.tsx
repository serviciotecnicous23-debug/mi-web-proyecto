import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Award, Check, ChevronLeft, ChevronRight, CircleUserRound, Glasses, GraduationCap, Lock,
  PersonStanding, RotateCcw, Shirt, Smile, UsersRound, X,
} from "lucide-react";
import { abiertosDe, guardarAspecto } from "@/components/academia/logros";
import { loginUrl } from "@/lib/login-redirect";
import type { RespuestaLogros } from "@shared/academia-logros";
import {
  COLORES_OJOS_3D, COLORES_PELO_3D, MAX_PECHO, PIELES_3D, PRENDAS_3D, aspectoInicial,
  comoSeAbre, conPrendas, prendaAbierta, vestirSolo3D,
  type Aspecto, type Base, type Requisito3D,
} from "@shared/academia-personaje";
import { RETRATOS_ALUMNO, conRetratoAlumno, retratoAlumno, type RetratoAlumno } from "@shared/academia-retratos";
import { COLECCION, CONJUNTOS_ALUMNO, avanceConjunto, premioAbierto, progresoColeccion, requisitoPremio } from "@shared/academia-coleccion";
import { MiniaturaAccesorio } from "./accesorios";
import { IlustracionAlumno } from "./ilustracion";
import { TEJIDOS } from "./materiales";
import "./editor.css";

const PESTANAS = [
  { id: "personaje", nombre: "Personaje", icono: UsersRound },
  { id: "rasgos", nombre: "Rasgos", icono: Smile },
  { id: "trajes", nombre: "Trajes", icono: Shirt },
  { id: "accesorios", nombre: "Accesorios", icono: Glasses },
  { id: "prendedores", nombre: "Prendedores", icono: Award },
] as const;
const VISTAS = [
  { id: "cuerpo", nombre: "De pie", icono: PersonStanding },
  { id: "busto", nombre: "Con Bernabé", icono: GraduationCap },
  { id: "cara", nombre: "Rostro", icono: CircleUserRound },
] as const;
type Pestana = typeof PESTANAS[number]["id"];
type Vista = typeof VISTAS[number]["id"];
type Eleccion = { aspecto: Aspecto; auto: boolean };
type Requisito = { texto: string; pct: number | null };
type Opcion = Requisito & {
  id: string; nombre: string; muestra: ReactNode; abierta: boolean; activa: boolean;
  cambio: Partial<Aspecto>; manual?: boolean; avance?: string;
};
type Props = {
  r?: RespuestaLogros;
  baseInicial?: Base;
  requisito: (req: Requisito3D, r: RespuestaLogros) => Requisito;
};

const ORIGEN = "/personajes/alumno/v3/";

/** Muestras de los dos cortes de ropa. El tinte se comparte con la ilustración. */
function MiniaturaTraje({ id }: { id: string }) {
  const tela = useId();
  const color = id === "mision" ? "#164844" : TEJIDOS[id];
  const uniforme = ["mision", "radio", "honor", "graduacion"].includes(id);
  const ribete = id === "estudio" ? "#243754" : "#fdb746";
  return <svg className="ed-camisa" viewBox="0 0 72 72" aria-hidden="true" strokeLinejoin="round">
    <defs>
      <linearGradient id={tela} x1="0" x2=".8" y1="0" y2="1">
        <stop stopColor="#fff7dd" stopOpacity=".45" />
        <stop offset=".42" stopColor="#fff7dd" stopOpacity="0" />
        <stop offset="1" stopColor="#190f21" stopOpacity=".35" />
      </linearGradient>
    </defs>
    <path fill="#342338" d="M25 10Q36 3 47 10V28H25Z" />
    <path fill="#fff5d7" d="M25 11Q36 18 47 11L36 41Z" />
    {[false, true].map(derecha =>
      <g key={String(derecha)} transform={derecha ? "translate(72 0) scale(-1 1)" : undefined}>
        <path fill={color} stroke="#301d32" strokeWidth="1.35"
          d="M25 10 13 15Q9 17 8 24L3 53 13 56 19 33 16 62Q25 65 36 64V31Z" />
        <path fill={"url(#" + tela + ")"} d="M25 10 13 15Q9 17 8 24L3 53 13 56 19 33 16 62Q25 65 36 64V31Z" />
        <path fill="#201627" opacity=".4" d="M11 53 18 25 20 35 16 44 13 55Z" />
        <path fill="none" stroke={ribete} strokeWidth="2" d="M5 49 14 52M18 59 35 61" />
        {uniforme ? <>
          <path fill={color} stroke="#ffce74" strokeWidth="1.2" d="M25 8 18 20 24 20 22 24 36 33Z" />
          <path stroke={ribete} strokeWidth="2.8" d="M11 17 21 13" />
          <path fill="#3c221c" stroke="#db9848" d="M17 47 36 49 36 55 17 53Z" />
          <path fill={color} stroke="#f3c785" d="M22 33 30 34 29 42 21 41Z" />
          <circle cx="25.5" cy="36" r="1.5" fill="#ffce74" />
        </> : <>
          <path fill={color} stroke={ribete} strokeWidth="1.6" d="M26 9Q15 6 17 17L36 30Z" />
          <path stroke="#f9efd9" strokeWidth="1.4" d="M29 25V38" />
          <path stroke={ribete} strokeWidth="2.5" d="M21 52 28 46" />
        </>}
      </g>)}
    <path stroke={ribete} strokeWidth="1.7" d="M36 31V63" />
    {uniforme && <>
      <path fill="none" stroke="#ffce74" strokeWidth="2" d="M32 49H40V55H32Z" />
      <circle cx="36" cy="39" r="2" fill="#ffce74" />
    </>}
  </svg>;
}

function conBase(a: Aspecto, modelo: RetratoAlumno): Aspecto {
  return { ...conRetratoAlumno(a, modelo), ilustracion: modelo.id, peinado: 0, cejas: 0 };
}

/** Antes de v4, los tonos del perfil elegían una ilustración entera. Partimos de lo que el alumno veía.
 * La identidad elegida queda fija al cambiar el pelo, la piel o los ojos. Aquí nunca se guarda. */
function inicializar(r: RespuestaLogros | undefined, base?: Base): Eleccion {
  const modelo = retratoAlumno(r?.aspecto ?? (base && aspectoInicial(base))) ?? RETRATOS_ALUMNO[1];
  const a = r?.aspecto?.ilustracion ? r.aspecto : conBase(r?.aspecto ?? aspectoInicial(modelo.base), modelo);
  const auto = r?.aspecto ? r.aspectoAuto : true;
  const inicial = r && !r.aspecto && auto ? vestirSolo3D(a, abiertosDe(r)) : a;
  return {
    aspecto: { ...inicial, peinado: inicial.peinado ?? 0, cejas: inicial.cejas ?? 0,
      traje: inicial.traje ?? "original", accesorio: inicial.accesorio ?? "nada" },
    auto,
  };
}

function Escena({ aspecto, vista }: { aspecto: Aspecto; vista: Vista }) {
  return (
    <div className={"ed-escena ed-" + vista} data-testid="editor-escena">
      <img className="ed-patio" src={ORIGEN + "patio.webp"} alt="" />
      {vista === "cuerpo" && <div className="ed-sombra" />}
      {vista === "busto" && <img className="ed-bernabe" src="/personajes/v1/bernabe/explica.webp" alt="Bernabé, tutor de la Academia" />}
      <div className="ed-figura">
        <IlustracionAlumno aspecto={aspecto} vista={vista} etiqueta="Tu personaje de estudio" />
      </div>
      {vista === "cuerpo" && <img className="ed-leon" src="/personajes/v1/leon/reposo.webp" alt="León, compañero de prácticas" />}
    </div>
  );
}

function Galeria({ modelo, elegir }: { modelo: RetratoAlumno; elegir: (r: RetratoAlumno) => void }) {
  const [grupo, verGrupo] = useState(false);
  return <>
    <div className="ed-fila">
      <h2>Elige tu personaje</h2>
      <button type="button" className="ed-link" onClick={() => verGrupo(!grupo)}>
        {grupo ? <CircleUserRound /> : <UsersRound />}{grupo ? "Rostros" : "Ver grupo"}
      </button>
    </div>
    <div className={"ed-galeria" + (grupo ? " ed-grupo" : "")} role="group" aria-label="Elegir personaje">
      {RETRATOS_ALUMNO.map(r =>
        <button key={r.id} type="button" onClick={() => elegir(r)} aria-pressed={r.id === modelo.id} data-testid={"modelo-" + r.id}>
          <span className="ed-retrato"><img alt="" src={ORIGEN + r.id + (grupo ? ".webp" : "-cara.webp")} /></span>
          {r.id === modelo.id && <span className="ed-elegido"><Check /></span>}
          <span translate="no">{r.nombre}</span>
        </button>)}
    </div>
  </>;
}

type Cambio = (parche: Partial<Aspecto>, manual?: boolean) => void;

function Rasgos({ a, modelo, cambiar }: { a: Aspecto; modelo: RetratoAlumno; cambiar: Cambio }) {
  const paleta = (id: "piel" | "ojos" | "colorPelo", nombre: string, colores: readonly { color: string | null; nombre: string }[]) => (
    <div role="group" aria-label={nombre}>
      <h3>{nombre}<span>{colores[a[id]]?.nombre}</span></h3>
      <div className="ed-colores">
        {colores.map(({ color, nombre: tono }, i) =>
          <button type="button" key={i} onClick={() => cambiar({ [id]: i })} aria-pressed={a[id] === i}
            title={tono} aria-label={id === "piel" ? nombre + " " + (i + 1) : tono} data-testid={(id === "colorPelo" ? "color-pelo" : id) + "-" + i}>
            <span className={id === "ojos" ? "ed-iris" : ""} style={{ backgroundColor: color ?? "#734927" }} />
          </button>)}
      </div>
    </div>
  );
  const estilos = (id: "peinado" | "cejas", nombre: string, opciones: string[]) => (
    <div role="group" aria-label={nombre}>
      <h3>{nombre}</h3>
      <div className="ed-estilos">
        {opciones.map((opcion, i) =>
          <button key={i} type="button" aria-pressed={(a[id] ?? 0) === i} onClick={() => cambiar({ [id]: i })} data-testid={id + "-" + i}>
            {opcion}
          </button>)}
      </div>
    </div>
  );
  return <div className="ed-rasgos">
    <div className="ed-fila">
      <h2>Rasgos</h2>
      <button type="button" className="ed-link" onClick={() => cambiar(conBase(a, modelo))}><RotateCcw />Restaurar rasgos</button>
    </div>
    {paleta("piel", "Tono de piel", PIELES_3D.map((color, i) => ({ color, nombre: String(i + 1) })))}
    {paleta("ojos", "Color de los ojos", COLORES_OJOS_3D)}
    {estilos("cejas", "Cejas", ["Originales", "Suaves", "Marcadas", "Arqueadas"])}
    {estilos("peinado", "Peinado", ["Original", "Alternativo"])}
    {paleta("colorPelo", "Color de pelo", COLORES_PELO_3D)}
  </div>;
}

/** Las piezas bloqueadas se prueban en una capa temporal independiente del borrador. */
function Opciones({ opciones, prueba, elegir }: { opciones: Opcion[]; prueba: Opcion | null; elegir: (op: Opcion) => void }) {
  const abiertas = opciones.filter(p => p.abierta);
  const cerradas = opciones.filter(p => !p.abierta).sort((a, b) => (b.pct ?? 0) - (a.pct ?? 0));
  function seccion(lista: Opcion[], titulo: string) {
    if (!lista.length) return null;
    return <>
      <h3>{titulo}<span>{lista.length}</span></h3>
      <div className="ed-piezas">
        {lista.map(p =>
          <button type="button" key={p.id} aria-pressed={p.activa} data-prueba={prueba?.id === p.id}
            onClick={() => elegir(p)} data-testid={p.id}>
            <span className="ed-muestra">
              {p.muestra}
              {p.activa ? <span className="ed-elegido"><Check /></span> : !p.abierta && <span className="ed-candado"><Lock /></span>}
            </span>
            <strong>{p.nombre}</strong>
            {!p.abierta && <>
              <small>{p.texto}{p.avance && <b> · {p.avance}</b>}</small>
              {p.pct != null && <progress value={p.pct} max={1} aria-label={p.nombre} />}
            </>}
          </button>)}
      </div>
    </>;
  }
  return <>{seccion(abiertas, "Disponibles")}{seccion(cerradas, "Próximos premios")}</>;
}

function Premios({ seccion, a, r, prueba, requisito, cambiar, probar }: Props & {
  seccion: "trajes" | "accesorios" | "prendedores";
  a: Aspecto; prueba: Opcion | null; cambiar: Cambio; probar: (p: Opcion | null) => void;
}) {
  const progreso = progresoColeccion(r ?? null);
  const abiertos = r ? abiertosDe(r) : { rangos: {}, especiales: [], fuego: 0 };
  const falda = ["ines","ruth","ester"].includes(a.ilustracion ?? "");
  const [categoria, ver] = useState<"traje" | "piernas" | "pies" | "conjuntos">("traje");
  const tipo = seccion === "trajes" ? categoria : seccion === "prendedores" ? "pecho" : "accesorio";
  const opciones: Opcion[] = [];
  if (tipo === "conjuntos") {
    for (const c of CONJUNTOS_ALUMNO) {
      const { traje, accesorio } = c;
      const { disponible, falta } = avanceConjunto(c, progreso);
      const activa = a.traje === traje.id && a.accesorio === accesorio.id;
      const pct = falta.length ? Math.min(...falta.map(p => progreso[p.unidad] / p.meta)) : 1;
      opciones.push({
        id: "conjunto-" + traje.id, activa, abierta: disponible,
        nombre: traje.nombre + " · " + accesorio.nombre,
        cambio: activa ? { traje: "original", accesorio: "nada" } : { traje: traje.id, accesorio: accesorio.id },
        texto: falta.map(p => requisitoPremio(p) + " (" + progreso[p.unidad] + " / " + p.meta + ")").join(" · "),
        pct, muestra: <><MiniaturaTraje id={traje.id} /><span className="ed-complemento"><MiniaturaAccesorio id={accesorio.id} tam={34} /></span></>,
      });
    }
  } else if (tipo === "traje" || tipo === "accesorio") {
    for (const p of COLECCION) {
      if (p.tipo !== tipo) continue;
      const abierta = premioAbierto(p, progreso);
      const avance = Math.min(progreso[p.unidad], p.meta);
      const activa = a[tipo] === p.id;
      const predeterminado = tipo === "traje" ? "original" : "nada";
      opciones.push({
        id: tipo + "-" + p.id, nombre: p.nombre, abierta, activa,
        cambio: { [tipo]: activa ? predeterminado : p.id },
        texto: abierta ? "" : requisitoPremio(p),
        pct: p.meta > 0 ? avance / p.meta : null,
        avance: avance + " / " + p.meta,
        muestra: tipo === "accesorio" ? <MiniaturaAccesorio id={p.id} tam={58} />
          : p.id === "original" ? <img src={ORIGEN + a.ilustracion + ".webp"} alt="" />
          : <MiniaturaTraje id={p.id} />,
      });
    }
  } else {
    for (const p of PRENDAS_3D) {
      if (p.ranura !== tipo) continue;
      const activa = tipo === "pecho" ? a.pecho.includes(p.id) : a[tipo] === p.id;
      const cambio = tipo === "pecho"
        ? { pecho: activa ? a.pecho.filter(id => id !== p.id) : conPrendas(a, [p.id]).pecho }
        : { [tipo]: p.id };
      const origen = tipo !== "pecho" && !TEJIDOS[p.id];
      const detalle = r ? requisito(p.req, r) : { texto: comoSeAbre(p.req), pct: null };
      opciones.push({
        ...detalle, id: "prenda-" + p.id, nombre: origen ? "Original" : falda && tipo === "piernas" ? p.nombre.replace("Pantalón", "Falda").replace("oscuro", "oscura") : p.nombre, activa, cambio, manual: true,
        abierta: prendaAbierta(p, abiertos),
        muestra: tipo === "pecho" ? <MiniaturaAccesorio id={p.id} tam={56} />
          : origen ? <RotateCcw aria-hidden /> : <span className="ed-tono" style={{ backgroundColor: TEJIDOS[p.id] }} />,
      });
    }
  }
  const lleno = tipo === "pecho" && a.pecho.length >= MAX_PECHO;
  function elegir(op: Opcion) {
    if (!op.abierta) return probar(op.id === prueba?.id ? null : op);
    if (op.activa && op.manual && tipo !== "pecho") return probar(null);
    if (lleno && !op.activa) return probar(null);
    cambiar(op.cambio, op.manual);
  }
  const retirar = tipo === "conjuntos" ? opciones.some(p => p.activa) : tipo === "accesorio" ? a.accesorio !== "nada" : tipo === "traje" ? a.traje !== "original"
    : tipo === "pecho" ? a.pecho.length > 0 : a[tipo] !== aspectoInicial(a.base)[tipo];
  function quitar() {
    if (tipo === "conjuntos") cambiar({ traje: "original", accesorio: "nada" });
    else if (tipo === "accesorio") cambiar({ accesorio: "nada" });
    else if (tipo === "traje") cambiar({ traje: "original" });
    else if (tipo === "pecho") cambiar({ pecho: [] }, true);
    else cambiar({ [tipo]: aspectoInicial(a.base)[tipo] }, true);
  }
  return <>
    <div className="ed-fila">
      <h2>{seccion === "trajes" ? "Vestuario" : seccion === "accesorios" ? "Accesorios" : "Prendedores"}</h2>
      {retirar && <button type="button" className="ed-link" onClick={quitar} data-testid="editor-retirar"><X />{tipo === "pecho" ? "Retirar todos" : "Retirar"}</button>}
    </div>
    {seccion === "trajes" && <div className="ed-estilos">
      {(["traje", "conjuntos", "piernas", "pies"] as const).map(id =>
        <button key={id} type="button" aria-pressed={categoria === id} onClick={() => { ver(id); probar(null); }} data-testid={"editor-" + id}>
          {id === "traje" ? "Trajes" : id === "conjuntos" ? "Conjuntos" : id === "piernas" ? (falda ? "Falda" : "Pantalón") : "Calzado"}
        </button>)}
    </div>}
    {tipo === "pecho" && <p className="ed-nota">{lleno ? "Retira un prendedor para elegir otro." : "Puedes llevar hasta tres prendedores."} <b>{a.pecho.length} / {MAX_PECHO}</b></p>}
    <Opciones opciones={opciones} prueba={prueba} elegir={elegir} />
  </>;
}

export function EditorAlumno({ r, baseInicial, requisito }: Props) {
  const inicial = useMemo(() => inicializar(r, baseInicial), [r, baseInicial]);
  const [borrador, editar] = useState<Eleccion | null>(null);
  const [prueba, probar] = useState<Opcion | null>(null);
  const [pestana, abrir] = useState<Pestana>("personaje");
  const [vista, ver] = useState<Vista>("cuerpo");
  const [estado, mensaje] = useState<"inicio" | "guardando" | "listo" | "error">("inicio");
  const enviando = useRef(false);
  const editor = useRef<HTMLFieldSetElement>(null);
  const { aspecto: a, auto } = borrador ?? inicial;
  const modelo = retratoAlumno(a)!;
  const indice = RETRATOS_ALUMNO.indexOf(modelo);
  const cambiado = !!borrador && JSON.stringify(borrador) !== JSON.stringify(inicial);
  const disponible = !prueba && (!r?.aspecto || cambiado);
  const aspectoVisible = useMemo(() => prueba ? { ...a, ...prueba.cambio } : a, [a, prueba]);

  function cambiar(parche: Partial<Aspecto>, manual = false) {
    if (enviando.current) return;
    editar({ aspecto: { ...a, ...parche }, auto: manual ? false : auto });
    mensaje("inicio");
    probar(null);
  }
  function elegir(m: RetratoAlumno) {
    if (m.id !== modelo.id) cambiar(conBase(a, m));
  }
  function avanzar(n: number) {
    elegir(RETRATOS_ALUMNO[(indice + n + RETRATOS_ALUMNO.length) % RETRATOS_ALUMNO.length]);
  }
  function cancelar() {
    editar(null);
    probar(null);
    mensaje("inicio");
  }
  async function guardar() {
    if (!r || !disponible || enviando.current) return;
    enviando.current = true;
    mensaje("guardando");
    try {
      await guardarAspecto({ aspecto: a, auto });
      editar(null);
      abrir("personaje");
      ver("cuerpo");
      mensaje("listo");
      if (editor.current && editor.current.getBoundingClientRect().top < 0) {
        editor.current.scrollIntoView({ block: "start", behavior: "instant" });
      }
    } catch {
      mensaje("error");
    } finally {
      enviando.current = false;
    }
  }

  return (
    <fieldset ref={editor} disabled={estado === "guardando"} className="ed-alumno" aria-label="Mi personaje">
      <div className="ed-panel">
        <div className="ed-lamina">
          <Escena aspecto={aspectoVisible} vista={vista} />
          {pestana === "personaje" && <>
            <button className="ed-prev" type="button" aria-label="Personaje anterior" onClick={() => avanzar(-1)}><ChevronLeft /></button>
            <button className="ed-next" type="button" aria-label="Personaje siguiente" onClick={() => avanzar(1)}><ChevronRight /></button>
          </>}
          <strong className="ed-nombre" translate="no" aria-live="polite">{modelo.nombre}</strong>
        </div>
        <div role="group" aria-label="Vista del personaje" className="ed-vistas">
          {VISTAS.map(({ id, nombre, icono: Icono }) =>
            <button type="button" key={id} data-testid={"editor-vista-" + id} aria-pressed={vista === id} onClick={() => ver(id)}><Icono />{nombre}</button>)}
        </div>
        <div className="ed-acciones" aria-live="polite">
          {prueba && <div className="ed-prueba" data-testid="editor-prueba">
            <Lock /><div><strong>{prueba.nombre}</strong><span>{prueba.texto}</span></div>
            <button type="button" onClick={() => probar(null)} aria-label="Quitar la prueba" data-testid="editor-quitar-prueba"><X /></button>
          </div>}
          {cambiado && !prueba && <button type="button" onClick={cancelar} data-testid="editor-cancelar">Cancelar</button>}
          {r ? <button className="ed-guardar" type="button" onClick={guardar} disabled={!disponible || estado === "guardando"} data-testid="guardar-personaje">
            {prueba ? <><Lock />Solo prueba</> : estado === "guardando" ? "Guardando…" : !r.aspecto ? "Crear mi personaje"
              : cambiado ? "Guardar cambios" : <><Check />{estado === "listo" ? "Guardado" : "Personaje actual"}</>}
          </button> : !prueba && <a className="ed-guardar" href={loginUrl("/academia/personaje")}>Entra para guardar tu personaje.</a>}
        </div>
        {estado === "error" && <p role="alert" className="ed-error">No se pudo guardar. Inténtalo otra vez.</p>}
      </div>
      <div className="ed-opciones">
        <h1>Mi personaje</h1>
        <div className="ed-tabs" role="group" aria-label="Qué quieres cambiar">
          {PESTANAS.map(({ id, nombre, icono: Icono }) =>
            <button type="button" key={id} data-testid={"editor-tab-" + id} aria-pressed={pestana === id} onClick={() => {
              abrir(id); probar(null); ver(id === "rasgos" ? "cara" : id === "prendedores" ? "busto" : "cuerpo");
            }}><Icono />{nombre}</button>)}
        </div>
        {pestana === "personaje" ? <Galeria modelo={modelo} elegir={elegir} />
          : pestana === "rasgos" ? <Rasgos a={a} modelo={modelo} cambiar={cambiar} />
          : <>
            <Premios key={pestana} seccion={pestana} r={r} a={a} prueba={prueba} requisito={requisito} cambiar={cambiar} probar={probar} />
            {r && <button type="button" role="switch" aria-checked={auto} data-testid="editor-auto" className="ed-auto" onClick={() => {
              editar({ aspecto: auto ? a : vestirSolo3D(a, abiertosDe(r)), auto: !auto });
              probar(null); mensaje("inicio");
            }}>
              <span><strong>Selección automática</strong><small>Usa los premios de tu colección clásica automáticamente.</small></span>
              <span className="ed-palanca" aria-hidden />
            </button>}
          </>}
      </div>
    </fieldset>
  );
}
