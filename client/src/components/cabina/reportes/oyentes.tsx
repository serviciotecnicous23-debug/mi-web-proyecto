// «Oyentes»: quién escucha más, desde dónde, con qué aparato, a qué horas y quién está oyendo ahora.
import { Clock, Globe, Headphones, Radio, Smartphone, Users } from "lucide-react";
import { horaEnPalabras } from "@shared/admin-resumen";
import type { DefMedida } from "@shared/informe";
import { tiempoDe } from "@shared/ratos";
import { Cargando } from "@/components/admin/campos";
import { Barras } from "@/components/admin/inicio/barras";
import { GraficoTramos } from "@/components/admin/inicio/grafico-tramos";
import "@/components/admin/inicio/inicio.css";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import { Fallo, Vacio, cuantos, usePlazos } from "./comun";
import { useOyentes } from "./datos";
import { ListaDeOyentes } from "./reporte";

const HORAS = Array.from({ length: 24 }, (_, h) => horaEnPalabras(h));
const TIEMPO_OIDO: DefMedida = { id: "horas", texto: "Tiempo oído", uno: "", varios: "", que: "", tiempo: true };

export function Oyentes() {
  const { fechas, mandos } = usePlazos("oyentes", "semana");
  const q = useOyentes(fechas);
  const d = q.data;
  return (
    <div className="space-y-3">
      {d && (
        <section className="ps-tarjeta rp-ahora-mismo" data-testid="oyendo-ahora">
          <h3 data-hay={d.ahora.length > 0 || undefined}><i aria-hidden="true" />{d.ahora.length ? `Oyendo ahora: ${cuantos(d.ahora.length, "persona", "personas")}` : "Ahora mismo no se ve a nadie oyendo"}</h3>
          {d.ahora.length > 0 && <ul className="rp-veces">{d.ahora.map((o) => <li key={o.clave}>{o.quien}</li>)}</ul>}
        </section>
      )}
      {mandos}
      {q.isError && !d ? <Fallo error={q.error} alProbar={() => void q.refetch()} />
        : !d ? <Cargando que="los oyentes" />
          : d.personas.length === 0 ? (
            <Vacio icono={Headphones} titulo="Todavía no hay nadie anotado en esas fechas" testId="sin-oyentes">
              <p>Cada vez que alguien le da a oír la radio, aquí sale de qué país es, con qué aparato y cuánto la oyó.</p>
              {!d.primero && <p>Se empieza a anotar desde ahora.</p>}
            </Vacio>
          ) : (
            <div className="space-y-3 transition-opacity" style={{ opacity: q.isPlaceholderData ? 0.55 : 1 }}>
              <dl className="ra-cifras rp-dos" data-testid="cifras-oyentes">
                <div><dt><Users aria-hidden="true" />Personas</dt><dd>{d.personas.length}</dd></div>
                <div><dt><Clock aria-hidden="true" />Tiempo oído</dt><dd>{tiempoDe(d.segundos)}</dd></div>
              </dl>
              <section className="ps-tarjeta" data-testid="quien-escucha">
                <TituloCuenta icono={Headphones}>Quién escucha más</TituloCuenta>
                <ListaDeOyentes key={`${d.desde}-${d.hasta}`} gente={d.personas} conDias />
              </section>
              <section className="ps-tarjeta" data-testid="oyentes-paises">
                <TituloCuenta icono={Globe} nota="Por la hora de su aparato">Desde dónde</TituloCuenta>
                <Barras filas={d.paises} de={d.personas.length} />
              </section>
              <section className="ps-tarjeta" data-testid="oyentes-aparatos">
                <TituloCuenta icono={Smartphone}>Con qué aparato</TituloCuenta>
                <Barras filas={d.aparatos} de={d.personas.length} />
              </section>
              <h3 className="ig-h2"><Radio aria-hidden="true" className="rp-junto" />A qué horas escuchan</h3>
              <GraficoTramos
                key={`${d.desde}-${d.hasta}`} id="horas" def={TIEMPO_OIDO} porCada="hora" serie={{ total: d.horas.reduce((a, b) => a + b, 0), antes: null, valores: d.horas, valoresAntes: [] }}
                nombres={HORAS.map((h, i) => `de ${h} a ${HORAS[(i + 1) % 24]}`)} ejes={HORAS} detalle="Lo oído en cada hora del día (hora de Texas)." ahora="" antes=""
              />
            </div>
          )}
    </div>
  );
}
