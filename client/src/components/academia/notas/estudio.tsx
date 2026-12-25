// Cómo estudio, en «Mis notas» (25-dic-2026): los minutos de las últimas doce semanas contra la meta, o los días en que
// estudié, y tres cifras. Una sola serie: el título dice qué se cuenta y al tocar una barra o un día arriba sale su cifra.
import { useState } from "react";
import type { MiAvance } from "@shared/academia-mi-avance";
import type { DiaEstudio, SemanaEstudio } from "@shared/academia-perfil";
import { horas } from "@/components/academia/salon/cabecera";

const corta = (dia: string) => new Date(`${dia}T12:00:00Z`).toLocaleDateString("es", { day: "numeric", month: "short", timeZone: "UTC" });
const larga = (dia: string) => new Date(`${dia}T12:00:00Z`).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

const lecciones = (n: number) => (n === 1 ? "1 lección terminada" : `${n} lecciones terminadas`);

function PorSemana({ semanas, meta, vista, alVer }: { semanas: SemanaEstudio[]; meta: number; vista: number; alVer: (i: number) => void }) {
  const tope = Math.max(meta * 1.15, 30, ...semanas.map((s) => s.minutos));
  return (
    <>
      <div className="no-barras" role="group" aria-label="Minutos de estudio de cada semana">
        {meta > 0 && (
          <span className="no-metalinea" style={{ bottom: `${(100 * meta) / tope}%` }} aria-hidden>
            <span>{`Meta: ${horas(meta)}`}</span>
          </span>
        )}
        {semanas.map((s, i) => (
          <button
            key={s.inicio}
            type="button"
            data-vacia={s.minutos === 0 || undefined}
            data-vista={i === vista || undefined}
            aria-pressed={i === vista}
            aria-label={`Semana del ${corta(s.inicio)}: ${horas(s.minutos)}`}
            onClick={() => alVer(i)}
            onFocus={() => alVer(i)}
            onMouseEnter={() => alVer(i)}
          >
            <i style={{ height: `${(100 * s.minutos) / tope}%` }} />
          </button>
        ))}
      </div>
      <p className="no-eje" aria-hidden><span>{corta(semanas[0].inicio)}</span><span>Esta semana</span></p>
    </>
  );
}

/** Sin estudio, menos de 15 minutos, menos de 30, menos de 45 y 45 o más: un solo tono, de claro a fuerte. */
const tono = (m: number) => (m <= 0 ? 0 : m < 15 ? 1 : m < 30 ? 2 : m < 45 ? 3 : 4);

function PorDia({ dias, vista, alVer }: { dias: DiaEstudio[]; vista: string; alVer: (d: string) => void }) {
  // cada columna es una semana, de lunes a domingo
  const lunes = (new Date(`${dias[0].dia}T12:00:00Z`).getUTCDay() + 6) % 7;
  return (
    <>
      <div className="no-dias" role="group" aria-label="Los días en que estudiaste">
        {Array.from({ length: lunes }, (_, i) => <span key={`f${i}`} data-fuera="" aria-hidden />)}
        {dias.map((d) => (
          <button
            key={d.dia}
            type="button"
            data-t={tono(d.minutos) || undefined}
            data-vista={d.dia === vista || undefined}
            aria-label={`${larga(d.dia)}: ${d.minutos} min`}
            onClick={() => alVer(d.dia)}
            onFocus={() => alVer(d.dia)}
            onMouseEnter={() => alVer(d.dia)}
          />
        ))}
      </div>
      <p className="no-escala" aria-hidden><span>Menos</span><i /><i data-t="1" /><i data-t="2" /><i data-t="3" /><i data-t="4" /><span>Más</span></p>
    </>
  );
}

export function MiEstudio({ a }: { a: MiAvance }) {
  const { semanas, dias, meta, diasActivos30, minutosTotal } = a.estudio;
  const [modo, setModo] = useState<"semana" | "dia">("semana");
  const [semana, setSemana] = useState(semanas.length - 1);
  const [dia, setDia] = useState(dias[dias.length - 1]?.dia ?? "");
  const s = semanas[semana];
  const d = dias.find((x) => x.dia === dia);
  if (!s || !d) return null;
  const hoy = dias[dias.length - 1].dia;
  return (
    <div className="sa-tarjeta no-estudio" data-testid="notas-estudio">
      <div className="no-estudio-arriba">
        <p className="no-dice" aria-live="polite">
          <b>{horas(modo === "semana" ? s.minutos : d.minutos)}</b>
          {modo === "semana" ? (
            <span>{semana === semanas.length - 1 ? "Esta semana" : `Semana del ${corta(s.inicio)}`}{s.lecciones > 0 && <> · <span>{lecciones(s.lecciones)}</span></>}</span>
          ) : (
            <span>{d.dia === hoy ? "Hoy" : larga(d.dia)}</span>
          )}
        </p>
        <span className="no-modo" role="group" aria-label="Cómo verlo">
          <button type="button" aria-pressed={modo === "semana"} onClick={() => setModo("semana")}>Semanas</button>
          <button type="button" aria-pressed={modo === "dia"} onClick={() => setModo("dia")}>Días</button>
        </span>
      </div>
      {modo === "semana" ? <PorSemana semanas={semanas} meta={meta} vista={semana} alVer={setSemana} /> : <PorDia dias={dias} vista={dia} alVer={setDia} />}
      <ul className="no-datos">
        <li><b>{minutosTotal >= 600 ? `${Math.round(minutosTotal / 60)} h` : horas(minutosTotal)}</b><span>en total</span></li>
        <li><b>{diasActivos30}</b><span>{diasActivos30 === 1 ? "día en el último mes" : "días en el último mes"}</span></li>
        {a.porLeccion ? (
          <li><b>{`${Math.max(1, Math.round(a.porLeccion.segundos / 60))} min`}</b><span>por lección</span></li>
        ) : (
          <li><b>{a.estudio.racha}</b><span>{a.estudio.racha === 1 ? "día seguido" : "días seguidos"}</span></li>
        )}
      </ul>
    </div>
  );
}
