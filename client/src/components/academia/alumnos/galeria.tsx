import { useRef, useState } from "react";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, CircleUserRound, GalleryHorizontalEnd, GraduationCap, Moon, PersonStanding, SlidersHorizontal, Sun, X } from "lucide-react";
import { COLORES_OJOS_3D, COLORES_PELO_3D, PEINADOS_3D, PIELES_3D } from "@shared/academia-personaje";
import { RETRATOS_ALUMNO, retratoAlumno, type RasgosAlumno, type RetratoAlumno } from "@shared/academia-retratos";
import "./galeria.css";

const modos = [
  { id: "entero", nombre: "De pie", icono: PersonStanding },
  { id: "clase", nombre: "Con Bernabé", icono: GraduationCap },
  { id: "foto", nombre: "Perfil", icono: CircleUserRound },
] as const;
type Modo = typeof modos[number]["id"];
type Ruta = (archivo: string) => string;
type Props = {
  aspecto?: RasgosAlumno | null;
  inicial?: RasgosAlumno;
  alGuardar?: (retrato: RetratoAlumno) => Promise<void>;
  ruta?: Ruta;
  independiente?: boolean;
};
const baseWeb: Ruta = archivo => "/personajes/" + archivo + ".webp";
const archivoAlumno = (r: RetratoAlumno, foto = false) => "alumno/v3/" + r.id + (foto ? "-cara" : "");
const catalogo = RETRATOS_ALUMNO;

function Escena({ r, modo, ruta }: { r: RetratoAlumno; modo: Modo; ruta: Ruta }) {
  const figura = ruta(archivoAlumno(r));
  return (
    <div className={"al-escena al-" + modo}>
      {modo !== "foto" && <img className="al-patio" src={ruta("alumno/v3/patio")} alt="" />}
      {modo === "entero" && <>
        <div className="al-sombra" />
        <img className="al-estudiante" src={figura} alt="De pie" />
        <img className="al-leon" src={ruta("v1/leon/reposo")} alt="León, compañero de prácticas" />
      </>}
      {modo === "clase" && <>
        <img className="al-maestro" src={ruta("v1/bernabe/explica")} alt="Bernabé, tutor de la Academia" />
        <img className="al-busto" src={figura} alt="Con Bernabé" />
      </>}
      {modo === "foto" && <div className="al-fotos">
        <div className="al-grande"><img src={ruta(archivoAlumno(r, true))} alt="Perfil" /></div>
        <div className="al-muestras">
          {[[60,"Perfil"],[42,"Salón"],[36,"Honor"]].map(([tam, lugar]) =>
            <div key={lugar}><img src={ruta(archivoAlumno(r, true))} alt="" width={tam} height={tam} /><span>{lugar}</span></div>)}
        </div>
      </div>}
    </div>
  );
}

/** Simulador local de las preferencias anteriores. Nunca escribe en el perfil. */
function Simulador({ inicial, ruta, elegir }: { inicial: RasgosAlumno; ruta: Ruta; elegir: (r: RetratoAlumno) => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [a, editar] = useState<RasgosAlumno>(inicial);
  const sugerido = retratoAlumno(a);
  return <>
    <button type="button" className="al-enlace" onClick={() => dialogo.current?.showModal()}>
      <SlidersHorizontal size={16} />Probar con mis rasgos
    </button>
    <dialog ref={dialogo} className="al-dialogo" aria-label="Probar con mis rasgos">
      <div className="al-seccion">
        <strong>El personaje más parecido</strong>
        <button type="button" className="al-icono" aria-label="Cerrar" onClick={() => dialogo.current?.close()}><X /></button>
      </div>
      <p>Prueba los rasgos de tu personaje anterior. Ningún cambio se guarda en tu cuenta.</p>
      <div className="al-campos">
        <label>Personaje<select value={a.base} onChange={e => {
          const base = e.target.value === "h" ? "h" : "m";
          editar({ ...a, base, pelo: base === "h" ? "raya" : "largo", barba: false });
        }}><option value="h">Hombre</option><option value="m">Mujer</option></select></label>
        <label>Peinado<select value={a.pelo} onChange={e => editar({ ...a, pelo: e.target.value })}>
          {PEINADOS_3D.filter(p => p.base === a.base).map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select></label>
        <label>Color de pelo<select value={a.colorPelo} onChange={e => editar({ ...a, colorPelo: Number(e.target.value) })}>
          {COLORES_PELO_3D.map((p, i) => <option key={i} value={i}>{p.nombre}</option>)}
        </select></label>
        <label>Ojos<select value={a.ojos ?? 0} onChange={e => editar({ ...a, ojos: Number(e.target.value) })}>
          {COLORES_OJOS_3D.map((p, i) => <option key={i} value={i}>{p.nombre}</option>)}
        </select></label>
      </div>
      {a.base === "h" && <label className="al-barba"><input type="checkbox" checked={a.barba} onChange={e => editar({ ...a, barba: e.target.checked })} /> Con barba</label>}
      <div className="al-nombre-tono">Tono de piel</div>
      <div className="al-tonos" role="group" aria-label="Tono de piel">
        {PIELES_3D.map((color, i) => <button type="button" key={i} aria-pressed={a.piel === i} aria-label={"Tono de piel " + (i+1)}
          style={{ backgroundColor: color }} onClick={() => editar({ ...a, piel: i })} />)}
      </div>
      {sugerido && <div className="al-resultado" aria-live="polite">
        <img src={ruta(archivoAlumno(sugerido, true))} alt="" />
        <strong translate="no">{sugerido.nombre}</strong>
        <button type="button" onClick={() => { elegir(sugerido); dialogo.current?.close(); }}>Ver diseño</button>
      </div>}
    </dialog>
  </>;
}

/** Solo la confirmación del alumno cambia los rasgos guardados. */
export function GaleriaAlumnos({ aspecto, inicial, alGuardar, ruta = baseWeb, independiente = false }: Props) {
  const sugerencia = retratoAlumno(aspecto);
  const [actual, seleccionar] = useState(sugerencia ?? retratoAlumno(inicial) ?? catalogo[1]);
  const [estado, guardarEstado] = useState<"inicio" | "guardando" | "listo" | "error">("inicio");
  const pendiente = useRef(false);
  const elegir = (r: RetratoAlumno) => {
    if (pendiente.current) return;
    seleccionar(r);
    guardarEstado("inicio");
  };
  const mismo = actual.id === sugerencia?.id;
  const confirmar = async () => {
    if (pendiente.current || !alGuardar || mismo) return;
    pendiente.current = true;
    guardarEstado("guardando");
    try {
      await alGuardar(actual);
      guardarEstado("listo");
    } catch {
      guardarEstado("error");
    } finally {
      pendiente.current = false;
    }
  };
  const [grupo, verGrupo] = useState(false);
  const [modo, verModo] = useState<Modo>("entero");
  const [oscuro, cambiarTema] = useState(false);
  const indice = catalogo.indexOf(actual);
  const avanzar = (paso: number) => elegir(catalogo[(indice + paso + catalogo.length) % catalogo.length]);
  const Tema = oscuro ? Sun : Moon;
  return (
    <section className={"alumnos-ac" + (independiente ? " al-sola" : "") + (oscuro ? " dark" : "")} aria-label="Alumnos de la Academia">
      <div className="al-contenido">
        <div className="al-seccion al-cabecera">
          <div className="al-marca">
            <img alt="" src={ruta("v1/llama/saluda")} />
            <div><strong>Academia</strong><span translate="no">Avivando el Fuego</span></div>
          </div>
          <div className="al-opciones">
            <button type="button" className="al-todos" onClick={() => verGrupo(!grupo)}>
              {grupo ? <ArrowLeft /> : <GalleryHorizontalEnd />}{grupo ? "Volver" : "Ver grupo"}
            </button>
            {independiente && <button type="button" className="al-icono" aria-label={oscuro ? "Modo claro" : "Modo oscuro"} onClick={() => cambiarTema(!oscuro)}><Tema /></button>}
          </div>
        </div>
        {grupo ? <div className="al-grupo">
          <h1>Alumnos de la Academia</h1>
          <div className="al-reparto">
            {catalogo.map(r => <button type="button" key={r.id} onClick={() => { elegir(r); verModo("entero"); verGrupo(false); }}>
              <img src={ruta(archivoAlumno(r))} alt="" /><span translate="no">{r.nombre}</span>
            </button>)}
          </div>
        </div> :
        <div className="al-visor">
          <div className="al-lamina">
            <Escena r={actual} modo={modo} ruta={ruta} />
            <div className="al-navegar">
              <button type="button" className="al-icono" aria-label="Personaje anterior" onClick={() => avanzar(-1)}><ChevronLeft /></button>
              <strong aria-live="polite" translate="no">{actual.nombre}</strong>
              <button type="button" className="al-icono" aria-label="Personaje siguiente" onClick={() => avanzar(1)}><ChevronRight /></button>
            </div>
          </div>
          <div className="al-selector">
            <h1>{!independiente && !aspecto ? "Elige tu personaje" : "Mi personaje"}</h1>
            <p>Elige a quien te gustaría ver en la Academia.</p>
            <div className="al-caras" role="group" aria-label="Elegir personaje">
              {catalogo.map(r => <button type="button" key={r.id} aria-pressed={r.id === actual.id} onClick={() => elegir(r)}>
                <span className="al-marco"><img src={ruta(archivoAlumno(r, true))} alt="" /></span>
                {actual.id === r.id && <span className="al-marca-activa"><Check size={14} strokeWidth={3.5}/></span>}
                <span translate="no">{r.nombre}</span>
              </button>)}
            </div>
            {alGuardar && <div className="al-confirmar" aria-live="polite">
              <button type="button" onClick={confirmar} disabled={estado === "guardando" || mismo} data-testid="guardar-personaje">
                {mismo && <Check />}
                {estado === "guardando" ? "Guardando…" : estado === "listo" && mismo ? "Tu personaje se ha guardado." : mismo ? "Personaje actual" : aspecto ? "Usar este personaje" : "Crear mi personaje"}
              </button>
              {estado === "error" && <p role="alert">No se pudo guardar. Inténtalo otra vez.</p>}
            </div>}
            <Simulador inicial={aspecto ?? inicial ?? actual} ruta={ruta} elegir={elegir} />
          </div>
          <div className="al-modos" role="group" aria-label="Vista del personaje">
            {modos.map(({ id, nombre, icono: Icono }) => <button type="button" key={id} aria-pressed={id === modo} onClick={() => verModo(id)}><Icono />{nombre}</button>)}
          </div>
        </div>}
      </div>
    </section>
  );
}
