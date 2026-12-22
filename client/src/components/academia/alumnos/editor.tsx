import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  Check, CircleUserRound, GraduationCap, Lock,
  PersonStanding, X,
} from "lucide-react";
import { abiertosDe, guardarAspecto } from "@/components/academia/logros";
import { loginUrl } from "@/lib/login-redirect";
import type { RespuestaLogros } from "@shared/academia-logros";
import {
  MAX_PECHO, PRENDAS_3D, aspectoInicial,
  comoSeAbre, conPrendas, prendaAbierta, vestirSolo3D,
  type Aspecto, type Base, type Requisito3D,
} from "@shared/academia-personaje";
import { RETRATOS_ALUMNO, conRetratoAlumno, retratoAlumno, type RetratoAlumno } from "@shared/academia-retratos";
import { COLECCION, CONJUNTOS_ALUMNO, avanceConjunto, premioAbierto, progresoColeccion, requisitoPremio } from "@shared/academia-coleccion";
import { MiniaturaAccesorio } from "./adornos";
import { RetratoTaller } from "./retrato-taller";
import { Medallon } from "../medallon";
import { TEJIDOS } from "./tintas";
import { Personalizar } from "./personalizar";
import { Visor } from "./visor";
import "./editor.css";

const PESTANAS = [
  { id: "personaje", nombre: "Personaje" },
  { id: "rasgos", nombre: "Rasgos" },
  { id: "trajes", nombre: "Trajes" },
  { id: "accesorios", nombre: "Accesorios" },
  { id: "prendedores", nombre: "Prendedores" },
] as const;
const VISTAS = [
  { id: "cuerpo", nombre: "De pie", icono: PersonStanding },
  { id: "busto", nombre: "Busto", icono: GraduationCap },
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

function Muestra({ a, vista }: { a: Aspecto; vista: string }) {
  return <span className="ed-miniatura"><RetratoTaller a={a} vista={vista}/></span>;
}

function conBase(a: Aspecto, modelo: RetratoAlumno): Aspecto {
  return { ...conRetratoAlumno(a, modelo), ilustracion: modelo.id, peinado: 0, cejas: 0, formaOjos: 0 };
}

/** Antes de v4, los tonos del perfil elegían una ilustración entera. Partimos de lo que el alumno veía.
 * La identidad elegida queda fija al cambiar el pelo, la piel o los ojos. Aquí nunca se guarda. */
function inicializar(r: RespuestaLogros | undefined, base?: Base): Eleccion {
  const modelo = retratoAlumno(r?.aspecto ?? (base && aspectoInicial(base))) ?? RETRATOS_ALUMNO[1];
  const a: Aspecto = r?.aspecto ? (r.aspecto.ilustracion ? r.aspecto : conBase(r.aspecto, modelo))
    : {...aspectoInicial(modelo.base), ilustracion:modelo.id, rostro:modelo.id, estilo3d:0, edadVisual:0, lentes:false};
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
        <Visor aspecto={aspecto} vista={vista} />
      </div>
      {vista === "cuerpo" && <img className="ed-leon" src="/personajes/v1/leon/reposo.webp" alt="León, compañero de prácticas" />}
    </div>
  );
}

type Cambio = (parche: Partial<Aspecto>, manual?: boolean) => void;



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

function Premios({ seccion, a, r, prueba, requisito, cambiar, probar, verVista }: Props & {
  seccion: "trajes" | "accesorios" | "prendedores";
  verVista: (v:Vista)=>void; a: Aspecto; prueba: Opcion | null; cambiar: Cambio; probar: (p: Opcion | null) => void;
}) {
  const progreso = progresoColeccion(r ?? null);
  const abiertos = r ? abiertosDe(r) : { rangos: {}, especiales: [], fuego: 0 };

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
        pct, muestra: <Muestra a={{ ...a, traje: traje.id, accesorio: accesorio.id }} vista="busto"/>,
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
        muestra: <Muestra a={{ ...a, [tipo]: p.id }} vista={tipo==="traje" ? "torso" : p.id==="insignia" ? "busto" : "cara"}/>,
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
        ...detalle, id: "prenda-" + p.id, nombre: origen ? "Original" : p.nombre, activa, cambio, manual: true,
        abierta: prendaAbierta(p, abiertos),
        muestra: tipo === "pecho" ? <MiniaturaAccesorio id={p.id} tam={56} />
          : <Muestra a={{ ...a, ...cambio }} vista="piernas"/>,
      });
    }
  }
  const lleno = tipo === "pecho" && a.pecho.length >= MAX_PECHO;
  function elegir(op: Opcion) {
    if (tipo==="traje" || tipo==="conjuntos" || tipo==="piernas" || tipo==="pies") verVista("cuerpo");
    if (tipo==="accesorio") verVista(op.cambio.accesorio==="insignia" ? "busto" : "cara");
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
          {id === "traje" ? "Trajes" : id === "conjuntos" ? "Conjuntos" : id === "piernas" ? "Pantalón" : "Calzado"}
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
  const [vista, ver] = useState<Vista>("busto");
  const [estado, mensaje] = useState<"inicio" | "guardando" | "listo" | "error">("inicio");
  const enviando = useRef(false);
  const editor = useRef<HTMLFieldSetElement>(null);
  const { aspecto: a, auto } = borrador ?? inicial;


  const cambiado = !!borrador && JSON.stringify(borrador) !== JSON.stringify(inicial);
  const disponible = !prueba && (!r?.aspecto || cambiado);
  const aspectoVisible = useMemo(() => prueba ? { ...a, ...prueba.cambio } : a, [a, prueba]);

  function cambiar(parche: Partial<Aspecto>, manual = false) {
    if (enviando.current) return;
    editar({ aspecto: { ...a, ...parche }, auto: manual ? false : auto });
    mensaje("inicio");
    probar(null);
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
        <h1>Mi personaje</h1><p>Arrastra para girar · 360°</p>
        <div className="ed-tabs" role="group" aria-label="Qué quieres cambiar">
          {PESTANAS.map(({ id, nombre }) =>
            <button type="button" key={id} data-testid={"editor-tab-" + id} aria-pressed={pestana === id} onClick={() => {
              abrir(id); probar(null); ver(id === "personaje" ? "busto" : id === "rasgos" || id === "accesorios" ? "cara" : id === "prendedores" ? "busto" : "cuerpo");
            }}>
              <span className="ed-icono-tab" aria-hidden>
                {id==="prendedores" ? <Medallon motivo="Medal" tam={28}/> :
                 id==="accesorios" ? <MiniaturaAccesorio id="corona" tam={30}/> :
                 <RetratoTaller a={a} vista={id==="personaje"?"busto":id==="rasgos"?"cara":"torso"}/>}
              </span>{nombre}
            </button>)}
        </div>
        <div key={pestana} className="ed-herramientas">
        {pestana === "personaje" ? <Personalizar a={a} cambiar={cambiar} />
          : pestana === "rasgos" ? <Personalizar rasgos a={a} cambiar={cambiar} />
          : <>
            <Premios verVista={ver} key={pestana} seccion={pestana} r={r} a={a} prueba={prueba} requisito={requisito} cambiar={cambiar} probar={probar} />
            {r && <button type="button" role="switch" aria-checked={auto} data-testid="editor-auto" className="ed-auto" onClick={() => {
              editar({ aspecto: auto ? a : vestirSolo3D(a, abiertosDe(r)), auto: !auto });
              probar(null); mensaje("inicio");
            }}>
              <span><strong>Selección automática</strong><small>Usa los premios de tu colección clásica automáticamente.</small></span>
              <span className="ed-palanca" aria-hidden />
            </button>}
          </>}
        </div>
      </div>
    </fieldset>
  );
}
