import { Eye, Flame, Target } from "lucide-react";
import { LogoIcon } from "@/components/LogoIcon";
import { Pagina, Portada } from "@/components/pagina/pagina";
import { useTexto } from "@/hooks/use-textos-web";

const timeline = [
  { year: "2017", title: "El llamado", desc: "Nacimiento del ministerio en Ciudad Bolívar, Venezuela. Un grupo de jóvenes apasionados por Dios recibe el mandato de llevar el fuego del evangelio a las naciones." },
  { year: "2018", title: "Expansión nacional", desc: "Primeras campañas evangelísticas masivas. Formación de equipos de alcance y evangelismo. Cientos de vidas alcanzadas en Venezuela." },
  { year: "2020", title: "Nuevos horizontes", desc: "Expansión a Perú bajo la cobertura de Misión Perú. Adaptación a medios digitales durante la pandemia. Radio y transmisiones en vivo." },
  { year: "2022", title: "Traslado a USA", desc: "Nueva sede en Austin, Texas. Consolidación del ministerio internacional. Formación de líderes y estructura organizativa." },
  { year: "2024", title: "Plataforma digital", desc: "Lanzamiento de la plataforma ministerial global. Conexión de obreros de todas las naciones. Escuela de ministerio en línea." },
];

const missionPoints = [
  "Evangelismo integral y alcance en comunidades",
  "Medios digitales y radio 24/7",
  "Campañas y cruzadas",
  "Obras sociales y ayuda humanitaria",
  "Capacitación de obreros",
];

export default function Historia() {
  const introduccion = useTexto("historia_intro").texto;
  return (
    <Pagina>
      <Portada icono={Flame} titulo="Un legado de fe y fuego" texto={introduccion} testId="text-history-title" />

      <ol className="pg-camino">
        {timeline.map((item) => (
          <li key={item.year} data-testid={`timeline-${item.year}`}>
            <b>{item.year}</b>
            <div className="pg-tarjeta">
              <h2 className="pg-h2">{item.title}</h2>
              <p>{item.desc}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="pg-tarjeta">
        <h2 className="pg-h2"><Target aria-hidden /> Nuestra misión</h2>
        <p>
          Obedecer el mandato de nuestro Señor Jesucristo de ir por todo el mundo y predicar
          el evangelio a toda criatura (Marcos 16:15-16), alcanzando vidas para Cristo y
          guiándolas al arrepentimiento genuino, la restauración espiritual y la transformación personal.
        </p>
        <ul className="mt-3 grid gap-2">
          {missionPoints.map((p) => (
            <li key={p} className="flex items-start gap-2.5 text-[15.5px]/6 font-semibold"><Flame className="mt-0.5 h-5 w-5 shrink-0 text-(--pg-pri-texto)" aria-hidden /> <span>{p}</span></li>
          ))}
        </ul>
      </section>
      <section className="pg-tarjeta">
        <h2 className="pg-h2"><Eye aria-hidden /> Nuestra visión</h2>
        <p>
          Ser un ministerio evangelístico internacional guiado por el Espíritu Santo, que
          enciende el fuego del avivamiento en las naciones mediante la proclamación del
          evangelio con poder, compasión y verdad.
        </p>
        <blockquote className="pg-frase mt-4">
          "Levantar una generación comprometida, apasionada y capacitada para alcanzar su
          ciudad, su nación y el mundo."
        </blockquote>
      </section>
      <figure className="pg-cierre">
        <LogoIcon className="h-12 w-12" />
        <blockquote className="pg-frase">"No apaguéis el Espíritu"</blockquote>
        <figcaption>1 Tesalonicenses 5:19</figcaption>
      </figure>
    </Pagina>
  );
}
