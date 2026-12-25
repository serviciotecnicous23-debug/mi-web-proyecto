// Mi cuaderno en la academia (/academia/cuaderno): el mismo cuaderno que en la Biblioteca (components/cuaderno). Con
// ?nota=<id> abre esa nota (lo usan los enlaces de las lecciones y de la Biblia) y con ?nueva=1, una nota nueva.
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cuaderno } from "@/components/cuaderno/cuaderno";
import { MenuAcademia } from "@/components/academia/menu-academia";
import { Volver } from "@/components/volver";
import { useEstudioAuto } from "@/components/academia/estudio-auto";
import "@/components/academia/campus.css";
import "@/components/academia/plan/plan.css";
import "@/components/academia/salon/salon.css";

export default function AcademiaCuaderno() {
  useEstudioAuto(); // (13-dic) el tiempo de estudio se cuenta solo
  const params = new URLSearchParams(window.location.search);
  const nota = Number(params.get("nota")) || null;
  const nueva = params.get("nueva") === "1";
  useTituloAcademia("Mi cuaderno");
  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 pt-6 pb-16">
        <div className="sa campus-pagina" data-nivel={0}>
          <Volver a="/academia/salon" texto="Mi salón" />
          <MenuAcademia actual="cuaderno" className="mt-3" />
          <header className="sa-hero pl-hero mb-4">
            <h1 tabIndex={-1}>Mi cuaderno</h1>
            <p>Tus notas, tus resaltados y lo que guardas de la Biblia. Solo tú lo ves, y se guarda solo.</p>
          </header>
        </div>
        <Cuaderno modo="academia" notaInicial={nota} nuevaAlAbrir={nueva} />
      </div>
    </Layout>
  );
}
