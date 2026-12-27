// Mis acompañados (server/academia-mentores.ts; rediseñado el 25-dic-2026): las personas que acompaño como mentor en la
// academia, con su avance —su estatus, sus materias en curso y sus lecciones—, sin notas ni datos de contacto, quién se
// detuvo, y una palabra de ánimo ya escrita para mandarle con un toque.
import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, Check, Clock, HeartHandshake, Hourglass } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { useToast } from "@/hooks/use-toast";
import { loginUrl } from "@/lib/login-redirect";
import type { Acompanado } from "@shared/academia-escuela";
import { PALABRAS_DE_ANIMO, animoPara, diasDesde, rellenar } from "@shared/academia-mensajes";
import { mandarAnimo, noLlego, useAcompanados } from "@/components/academia/api";
import { NoCargo } from "@/components/academia/pagina-cerrada";
import { FotoPersonaje } from "@/components/academia/personaje2d";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { hace } from "@/components/academia/seguimiento";
import { enCorto } from "@/components/academia/honor/piezas";
import { Tramos } from "@/components/academia/salon/piezas";
import { Ventana } from "@/components/academia/salon/ventana";
import { Volver } from "@/components/volver";
import "@/components/academia/salon/salon.css";
import "@/components/academia/honor/honor.css";
import "@/components/academia/carne/carne.css";

/** La ventana para elegir qué decirle: se lee el mensaje tal como le va a llegar. */
function VentanaAnimo({ a, alCerrar }: { a: Acompanado; alCerrar: () => void }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [palabra, setPalabra] = useState(animoPara(a.detenido != null));
  const [mandando, setMandando] = useState(false);
  const datos = { nombre: a.nombre, materia: a.enCurso[0]?.titulo ?? null, dias: diasDesde(a.ultima) };
  const mandar = async (cerrar: () => void) => {
    setMandando(true);
    try {
      await mandarAnimo(a.userId, palabra);
      toast({ title: "Mensaje enviado", description: `${a.nombre} lo verá en sus mensajes y en la campana.` });
      await qc.invalidateQueries({ queryKey: ["academia", "acompanados"] });
      cerrar();
    } catch (e: any) {
      toast({ title: "No se pudo enviar", description: e?.message, variant: "destructive" });
      setMandando(false);
    }
  };
  return (
    <Ventana
      titulo="Mandar una palabra de ánimo"
      sobre={`Para ${a.nombre}`}
      testId="ventana-animo"
      alCerrar={alCerrar}
      pie={(v) => <button type="button" className="sa-boton" data-tono="oro" onClick={() => void mandar(v.cerrar)} disabled={mandando} data-testid="animo-mandar"><span>{mandando ? "Enviando…" : "Mandar"}</span></button>}
    >
      {() => (
        <div className="grid gap-2" role="radiogroup" aria-label="Qué decirle">
          {PALABRAS_DE_ANIMO.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={palabra === x.id} className="cn-dicho" onClick={() => setPalabra(x.id)} data-testid={`animo-${x.id}`}>
              <strong>{x.titulo}</strong>
              <small>{rellenar(x.texto, datos)}</small>
            </button>
          ))}
        </div>
      )}
    </Ventana>
  );
}

function Persona({ a, alAnimar }: { a: Acompanado; alAnimar: () => void }) {
  const detenido = a.detenido != null;
  return (
    <li className="sa-tarjeta cn-persona" data-nivel={Math.min(5, Math.max(1, a.nivel))} data-testid="acompanado" data-detenido={detenido}>
      <div className="cn-persona-arriba">
        <FotoPersonaje aspecto={a.aspecto} nombre={a.nombre} tam={54} />
        <div>
          <h3>{a.nombre}</h3>
          <p>{enCorto(a.estatus.texto)}</p>
          {a.iglesia && <p>{a.iglesia}</p>}
        </div>
      </div>
      <div className="cn-persona-datos">
        {detenido ? (
          <span className="sa-chip" data-tono="oro" data-testid="acompanado-detenido"><Hourglass aria-hidden /> <span>{`Se detuvo hace ${a.detenido} días`}</span></span>
        ) : (
          a.ultima && <span className="sa-chip" data-tono="bien"><Clock aria-hidden /> <span>{`Estudió ${hace(a.ultima)}`}</span></span>
        )}
        <span className="sa-chip"><BookOpen aria-hidden /> <span>{a.lecciones === 1 ? "1 lección" : `${a.lecciones} lecciones`}</span></span>
        <span className="sa-chip"><Check aria-hidden /> <span>{a.aprobadas === 1 ? "1 materia aprobada" : `${a.aprobadas} materias aprobadas`}</span></span>
      </div>
      {a.enCurso.length > 0 && (
        <ul className="cn-materias">
          {a.enCurso.map((m) => (
            <li key={m.materiaId}>
              <b><span>{m.titulo}</span> <span>{m.lecciones}/{m.de}</span></b>
              <Tramos hechos={m.lecciones} de={m.de} sigue etiqueta={`${m.lecciones} de ${m.de} lecciones`} />
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="sa-boton" data-tono={detenido ? undefined : "suave"} onClick={alAnimar} disabled={a.animado} style={a.animado ? { cursor: "default" } : undefined} data-testid="acompanado-animar">
        {a.animado ? <Check aria-hidden /> : <HeartHandshake aria-hidden />} <span>{a.animado ? "Ya le escribiste hoy" : "Mandar una palabra de ánimo"}</span>
      </button>
    </li>
  );
}

export default function AcademiaAcompanados() {
  const q = useAcompanados();
  useTituloAcademia("Mis acompañados");
  const [animar, setAnimar] = useState<Acompanado | null>(null);
  if (q.isLoading) return <Cargando />;
  if (noLlego(q)) return <NoCargo q={q} volver={{ a: "/academia", texto: "Academia" }} />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (!q.data) {
    return (
      <Layout>
        <div className="sa max-w-xl mx-auto px-4 pt-6 pb-16">
          <Volver a="/academia" texto="Academia" />
          <div className="sa-tarjeta mt-4 p-6 text-center">
            <h1 className="titulo-academia text-2xl">Mis acompañados</h1>
            <p className="mt-3 font-semibold">{q.error?.message ?? "No se pudo cargar."}</p>
            {q.error?.status === 401 && <a href={loginUrl("/academia/acompanados")} className="sa-boton mt-4"><span>Entrar</span></a>}
          </div>
        </div>
      </Layout>
    );
  }
  const { acompanados, umbral } = q.data;
  const detenidos = acompanados.filter((a) => a.detenido != null).length;
  return (
    <Layout>
      <div className="sa max-w-5xl mx-auto px-4 pt-6 pb-14">
        <div className="mb-3"><Volver a="/academia/salon" texto="Mi salón" /></div>
        <header className="sa-hero" data-nivel={2}>
          <div className="sa-hero-yo">
            <span className="ho-puesto" aria-hidden><HeartHandshake /></span>
            <div className="flex-1 min-w-0">
              <h1 tabIndex={-1} data-testid="acompanados-titulo">Mis acompañados</h1>
              <p className="sa-hero-nivel">{!acompanados.length ? "Las personas que acompañas como mentor en la academia." : acompanados.length === 1 ? "Acompañas a 1 persona en la academia" : `Acompañas a ${acompanados.length} personas en la academia`}</p>
              {detenidos > 0 && <span className="ho-sube" role="status" data-testid="acompanados-detenidos"><Hourglass aria-hidden /> <span>{detenidos === 1 ? "1 persona se detuvo" : `${detenidos} personas se detuvieron`}</span></span>}
            </div>
          </div>
        </header>
        {acompanados.length === 0 ? (
          <div className="sa-vacio mt-4" data-testid="acompanados-vacio">
            <p>Todavía no acompañas a nadie. La Administración de la academia te puede elegir como mentor de un alumno.</p>
            <p className="mt-2">Si estás en el Nivel 5, puedes pedir a quién acompañar.</p>
            <Link href="/academia/nivel/5" className="sa-boton mt-4" data-tono="suave"><span>Ver el Nivel 5</span></Link>
          </div>
        ) : (
          <>
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {acompanados.map((a) => <Persona key={a.userId} a={a} alAnimar={() => setAnimar(a)} />)}
            </ul>
            <p className="sa-ayuda !mt-5">{`Ves su avance, no sus notas ni sus datos de contacto. Quien lleva ${umbral} días o más sin estudiar aparece primero.`}</p>
          </>
        )}
      </div>
      {animar && <VentanaAnimo a={animar} alCerrar={() => setAnimar(null)} />}
    </Layout>
  );
}
