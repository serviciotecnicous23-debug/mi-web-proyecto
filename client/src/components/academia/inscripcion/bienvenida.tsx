// La bienvenida de la inscripción (rediseño del 25-dic-2026), para quien llega sin haber tocado antes «Inscribirme»: qué
// se lleva, cómo es y el botón dorado en la primera pantalla.
import { Link } from "wouter";
import { ArrowRight, Award, ClipboardCheck, Layers, ScrollText, Smartphone } from "lucide-react";
import { ETAPAS, LEMA, NIVELES_N } from "@shared/academia-base";
import { MuestraDocumentos } from "@/components/academia/inscripcion/carne-vivo";
import { enlaceInscripcion } from "@/components/academia/ui";
import { loginUrl, registroUrl } from "@/lib/login-redirect";

const RECIBES = [
  { Icono: Layers, titulo: `${NIVELES_N.length} niveles en ${ETAPAS.length} etapas`, texto: `${ETAPAS.map((e) => e.nombre).join(", ").replace(/, ([^,]*)$/, " y $1")}: del nuevo creyente al obrero, al maestro y al pastor.` },
  { Icono: Smartphone, titulo: "A tu ritmo, desde el teléfono", texto: "Lecciones de unos 6 a 25 minutos (cada una dice cuánto pide), con lectura, voz, video y prácticas. Es gratuita." },
  { Icono: ClipboardCheck, titulo: "Evaluación justa y al instante", texto: "Exámenes con corrección automática, también de lo que escribes. Si una nota no te parece, se revisa." },
  { Icono: Award, titulo: "Certificados verificables", texto: "Cada nivel y cada especialidad te dan su certificado con código QR; cada materia, su insignia. También recibes tu carné de estudiante." },
];

export function Bienvenida({ empezar, sinSesion, volver }: { empezar: () => void; sinSesion: boolean; volver: string | null }) {
  const destino = enlaceInscripcion(volver ?? undefined);
  const pasos: [string, string][] = [
    ...(sinSesion ? ([["Tu cuenta", "Gratis y en un minuto. Si ya tienes una, entra con ella."]] as [string, string][]) : []),
    ["Tus datos", "Tu nombre como saldrá en tus certificados, tu país y tu tiempo en la fe. Toma un minuto."],
    ["Confirmar", "Aceptas el reglamento y el código de honor, y recibes tu número de matrícula y tu carné."],
    ...(sinSesion ? [] : ([["Tu primera materia", "Te inscribes con un toque y se abre tu primera lección."]] as [string, string][])),
  ];
  // (22-dic) el botón va arriba, a la vista al entrar, y otra vez al final para quien lee todo
  const boton = (testId: string) =>
    sinSesion ? (
      <a href={registroUrl(destino)} className="campus-cta" data-testid={testId}><span>Crear mi cuenta gratis</span> <ArrowRight aria-hidden /></a>
    ) : (
      <button type="button" className="campus-cta" onClick={empezar} data-testid={testId}><span>Empezar mi inscripción</span> <ArrowRight aria-hidden /></button>
    );
  return (
    <div data-testid="inscripcion-bienvenida">
      <section className="sa-hero fi-entrada" data-nivel={0}>
        <div>
          <p className="sa-ante"><span>Gratis</span> · <span>1 minuto</span> · <span>Aprobada al instante</span></p>
          <h1 tabIndex={-1} data-testid="inscripcion-titulo">Inscríbete en la academia</h1>
          <p>Estudia la Biblia a tu ritmo, desde los primeros pasos de la fe hasta el ministerio.</p>
          <div className="fi-entrar">
            {boton(sinSesion ? "inscripcion-crear-cuenta" : "inscripcion-empezar")}
            {sinSesion && <a href={loginUrl(destino)} className="campus-enlace">Ya tengo cuenta: entrar</a>}
          </div>
        </div>
        <MuestraDocumentos certificado="Nivel 1 · Fundamentos de la fe" />
      </section>

      <div className="sa-titulo"><h2 id="fi-como">Cómo es la inscripción</h2></div>
      <ol className="sa-tarjeta fi-tres" aria-labelledby="fi-como">
        {pasos.map(([t, d], i) => (
          <li key={t}><i aria-hidden>{i + 1}</i> <div className="min-w-0"><strong>{t}</strong><p>{d}</p></div></li>
        ))}
      </ol>

      <div className="sa-titulo"><h2 id="fi-recibes">Lo que recibes</h2></div>
      <ul className="fi-recibes" aria-labelledby="fi-recibes">
        {RECIBES.map(({ Icono, titulo, texto }) => (
          <li key={titulo}><i aria-hidden><Icono /></i> <div className="min-w-0"><strong>{titulo}</strong><p>{texto}</p></div></li>
        ))}
      </ul>

      <blockquote className="fi-lema">«{LEMA.frase}» <cite>{LEMA.ref}</cite></blockquote>
      <div className="fi-final">
        {boton("inscripcion-empezar-abajo")}
        <Link href="/academia/reglamento" className="sa-boton min-h-12" data-tono="suave"><ScrollText aria-hidden /> <span>Leer el reglamento</span></Link>
      </div>
    </div>
  );
}
