// Comunidad → Avisos (25-dic-2026): escribir algo corto que llega a la campana de la web y, a quien encendió los avisos, al
// teléfono. Se elige a quién va, se ve cómo queda y cuántas personas son; abajo, los que ya salieron y cuántas los vieron.
import { useState } from "react";
import { Bell, BellRing, Eye, Lightbulb, Link2, Loader2, Send, Smartphone, Users } from "lucide-react";
import { Campo, Cargando, Elegir, Linea, Parrafo, Vacio } from "@/components/admin/campos";
import { cuandoFue } from "@/components/admin/correos/piezas";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import type { Confirmacion } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import { IDEAS_DE_AVISO, LUGARES_AVISO, TOPE_TEXTO, TOPE_TITULO, leerAviso, nombreDelLugar, type Alcance, type AlcanceAvisos, type AQuien, type Aviso } from "@shared/avisos-panel";
import { withAccents } from "@shared/labels";
import { GRUPOS_DE_ROLES, ROLES } from "@shared/roles";
import { useAlcance, useAvisosEnviados, useMandarAviso } from "./api-comunidad";
import "./comunidad.css";

const EN_BLANCO: Aviso = { titulo: "", texto: "", ruta: "", aQuien: "todos" };
const NADIE: Alcance = { personas: 0, conAvisos: 0 };
const personasEn = (n: number) => `${n} ${n === 1 ? "persona" : "personas"}`;
const alcanceDe = (a: AlcanceAvisos | undefined, q: AQuien): Alcance =>
  !a ? NADIE : q === "todos" || q === "alumnos" ? a[q] : q.startsWith("rol:") ? a.roles[q.slice(4)] ?? NADIE : a.paises[q.slice(5)] ?? NADIE;

export function PanelAvisos({ inicial, confirmar }: { /** Un aviso ya empezado (el de un evento). */ inicial?: Partial<Aviso>; confirmar: (c: Confirmacion) => void }) {
  const { toast } = useToast();
  const [a, setA] = useState<Aviso>({ ...EN_BLANCO, ...inicial });
  const alcance = useAlcance();
  const enviados = useAvisosEnviados();
  const mandar = useMandarAviso();
  const poner = (c: Partial<Aviso>) => setA((x) => ({ ...x, ...c }));
  const llega = alcanceDe(alcance.data, a.aQuien);
  const problema = leerAviso(a);
  const falta = typeof problema === "string" ? problema : null;
  const paises = Object.entries(alcance.data?.paises ?? {}).sort(([x], [y]) => x.localeCompare(y, "es"));
  const enviar = () => confirmar({
    titulo: `¿Mandar este aviso a ${personasEn(llega.personas)}?`,
    detalle: `«${a.titulo.trim()}». Le llega a la campana de la web${llega.conAvisos ? ` y suena en el teléfono de ${llega.conAvisos === 1 ? "1 persona" : `${llega.conAvisos} personas`}` : ""}. Después de mandarlo no se puede quitar.`,
    boton: "Sí, mandarlo", tono: "normal",
    accion: () => mandar.mutate(a, {
      onSuccess: ({ personas }) => {
        toast({ title: "Aviso enviado", description: `Le llegó a ${personasEn(personas)}.` });
        setA(EN_BLANCO);
      },
    }),
  });
  return (
    <section className="pa pa-sitio space-y-3" aria-label="Avisos a los miembros" data-testid="panel-avisos">
      <header className="ps-parte">
        <i aria-hidden="true"><BellRing /></i>
        <div>
          <h2>Avisos</h2>
          <p>A la campana de la web y al teléfono</p>
        </div>
      </header>

      <div className="cm-dos">
        <div className="ps-tarjeta grid content-start gap-3.5">
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-[13px] font-bold"><Lightbulb className="h-4 w-4 text-[var(--ac-pri-texto)]" aria-hidden="true" /> Empieza con uno</p>
            <div className="mi-chips">
              {IDEAS_DE_AVISO.map((i) => <button key={i.id} type="button" aria-pressed={a.titulo === i.titulo && a.texto === i.texto} onClick={() => poner({ titulo: i.titulo, texto: i.texto, ruta: i.ruta })} data-testid={`aviso-idea-${i.id}`}>{i.nombre}</button>)}
            </div>
          </div>
          <Campo id="aviso-titulo" nombre="Título" valor={a.titulo} tope={TOPE_TITULO}><Linea id="aviso-titulo" valor={a.titulo} alCambiar={(titulo) => poner({ titulo })} tope={TOPE_TITULO} pista="Hoy oramos juntos" testId="aviso-titulo" /></Campo>
          <Campo id="aviso-texto" nombre="Mensaje" valor={a.texto} tope={TOPE_TEXTO}><Parrafo id="aviso-texto" valor={a.texto} alCambiar={(texto) => poner({ texto })} tope={TOPE_TEXTO} lineas={3} pista="Qué pasa, a qué hora y dónde." testId="aviso-texto" /></Campo>
          <div className="ca-dos">
            <Campo id="aviso-ruta" nombre="Al tocarlo abre">
              <Elegir id="aviso-ruta" valor={a.ruta} alCambiar={(ruta) => poner({ ruta })} testId="aviso-ruta">{LUGARES_AVISO.map((l) => <option key={l.ruta} value={l.ruta}>{l.texto}</option>)}</Elegir>
            </Campo>
            <Campo id="aviso-quien" nombre="A quién va">
              <Elegir id="aviso-quien" valor={a.aQuien} alCambiar={(v) => poner({ aQuien: v as AQuien })} testId="aviso-quien">
                <option value="todos">Todos los que tienen cuenta</option>
                <option value="alumnos">Quienes estudian en la academia</option>
                {GRUPOS_DE_ROLES.map((g) => {
                  const suyos = g.roles.filter((r) => alcance.data?.roles[r.id]);
                  return suyos.length ? <optgroup key={g.nombre} label={g.nombre}>{suyos.map((r) => <option key={r.id} value={`rol:${r.id}`}>{`${ROLES[r.id]} (${alcance.data!.roles[r.id].personas})`}</option>)}</optgroup> : null;
                })}
                {paises.length > 0 && <optgroup label="Por país">{paises.map(([p, x]) => <option key={p} value={`pais:${p}`}>{`${withAccents(p)} (${x.personas})`}</option>)}</optgroup>}
              </Elegir>
            </Campo>
          </div>
        </div>

        <div className="grid content-start gap-3">
          <div className="ps-tarjeta grid gap-3">
            <TituloCuenta icono={Eye}>Así se ve</TituloCuenta>
            <div className="cm-telefono" data-testid="aviso-vista">
              <img src="/icons/icon-192.png?v=6" alt="" width={38} height={38} />
              <div>
                <small>Avivando el Fuego · ahora</small>
                <b>{a.titulo.trim() || "El título del aviso"}</b>
                <p>{a.texto.trim() || "Lo que quieres decir."}</p>
              </div>
            </div>
            <ul className="cm-alcance" data-testid="aviso-alcance">
              <li><Bell aria-hidden="true" /><span><b>{alcance.isLoading ? "…" : llega.personas}</b> en la campana de la web</span></li>
              <li><Smartphone aria-hidden="true" /><span><b>{alcance.isLoading ? "…" : llega.conAvisos}</b> {llega.conAvisos === 1 ? "lo recibe" : "lo reciben"} además en el teléfono</span></li>
            </ul>
            <p className="text-xs leading-snug text-muted-foreground">Al teléfono solo le llega a quien encendió los avisos en su perfil.</p>
            {(mandar.error || alcance.error) && <p className="text-sm text-ac-mal-t" role="alert" data-testid="aviso-error">{(mandar.error ?? alcance.error)!.message}</p>}
            <button type="button" className="ps-boton h-12! w-full text-base!" disabled={!!falta || !llega.personas || mandar.isPending} onClick={enviar} data-testid="aviso-mandar">
              {mandar.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />} {mandar.isPending ? "Mandando…" : `Mandar a ${personasEn(llega.personas)}`}
            </button>
            {falta && (a.titulo || a.texto) && <p className="-mt-1 text-center text-xs text-muted-foreground">{falta}</p>}
          </div>
        </div>
      </div>

      <h3 className="mi-dia pt-2">Los que ya salieron</h3>
      {enviados.isLoading ? <Cargando que="los avisos" /> : !enviados.data?.length ? (
        <Vacio icono={BellRing} testId="avisos-vacio"><b>Todavía no has mandado ninguno</b>Aquí verás a cuántas personas les llegó cada uno y cuántas lo vieron.</Vacio>
      ) : (
        <ol className="mi-historial" data-testid="avisos-enviados">
          {enviados.data.map((e) => (
            <li key={`${e.cuando}${e.titulo}`}>
              <i aria-hidden="true"><BellRing /></i>
              <div>
                <p>{e.titulo}</p>
                <p data-motivo="">{e.texto}</p>
                <small className="flex! flex-wrap items-center gap-x-3">
                  <span>{cuandoFue(e.cuando)}</span>
                  <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" aria-hidden="true" />{`${e.vistos} de ${e.personas} lo ${e.vistos === 1 ? "vio" : "vieron"}`}</span>
                  {e.ruta && <span className="inline-flex items-center gap-1"><Link2 className="h-3.5 w-3.5" aria-hidden="true" />{nombreDelLugar(e.ruta)}</span>}
                </small>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
