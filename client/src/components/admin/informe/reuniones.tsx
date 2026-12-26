// Las reuniones en vivo del periodo; cada una se abre para ver quién estuvo y cuántos minutos.
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { SalaInforme } from "@shared/informe";
import { Cargando } from "../campos";
import { leer } from "../miembros/api-miembros";
import { FotoDeCuenta } from "../personas-piezas";

type Persona = { id: number; nombre: string; foto: string | null; minutos: number; entro: string };
const en = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString("es-US", { ...o, timeZone: "America/Chicago" });
const minutosDe = (n: number) => (n < 60 ? `${n} min` : `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ""}`);

function QuienesEstuvieron({ id }: { id: number }) {
  const q = useQuery<Persona[], Error>({ queryKey: ["admin", "informe", "sala", id], queryFn: () => leer(`/api/admin/informe/salas/${id}`), staleTime: 60_000 });
  if (q.isLoading) return <Cargando que="quién estuvo" />;
  if (!q.data) return <p className="text-sm">{q.error?.message ?? "No se pudo cargar."}</p>;
  if (!q.data.length) return <p className="text-sm text-muted-foreground">Nadie entró a esta reunión.</p>;
  return (
    <ul className="in-gente">
      {q.data.map((p) => (
        <li key={p.id}>
          <FotoDeCuenta u={{ username: p.nombre, displayName: p.nombre, avatarUrl: p.foto, role: "usuario" }} tam={34} />
          <span>
            <b translate="no">{p.nombre}</b>
            <small>Entró a las {en(p.entro, { hour: "numeric", minute: "2-digit" })}{p.minutos > 0 ? ` y estuvo ${minutosDe(p.minutos)}` : ""}</small>
          </span>
        </li>
      ))}
    </ul>
  );
}

const CORTA = 6;
export function Reuniones({ salas }: { salas: SalaInforme[] }) {
  const [abierta, setAbierta] = useState<number | null>(null);
  const [todas, setTodas] = useState(false);
  if (!salas.length) return null;
  return (
    <section className="space-y-2.5" aria-label="Las reuniones" data-testid="informe-salas">
      <h3 className="ig-h2">Cada reunión</h3>
      <ul className="pa-lista">
        {salas.slice(0, todas ? salas.length : CORTA).map((s) => {
          const si = abierta === s.id;
          return (
            <li key={s.id} className="pa-fila" data-abierta={si || undefined} data-testid={`sala-${s.id}`}>
              <div className="ps-cabeza">
                <button type="button" className="pa-toque" aria-expanded={si} aria-label={`Ver quién estuvo en ${s.titulo}`} onClick={() => setAbierta(si ? null : s.id)} />
                <div className="ps-renglon">
                  <span className="ig-dia">{en(s.fecha, { month: "short" })}<b>{en(s.fecha, { day: "numeric" })}</b></span>
                  <span className="pa-quien">
                    <span className="pa-nombre">{s.titulo}</span>
                    <span className="pa-pie">{s.tipo} · {s.personas === 1 ? "1 persona" : `${s.personas} personas`}{s.abierta ? " · está abierta ahora" : s.minutos != null ? ` · ${minutosDe(s.minutos)}` : ""}</span>
                  </span>
                  <ChevronDown className="ps-flecha" aria-hidden="true" />
                </div>
              </div>
              {si && (
                <div className="ps-abre">
                  <p className="mb-2 text-sm text-muted-foreground">La abrió <span translate="no">{s.quien}</span> el {en(s.fecha, { weekday: "long" })} a las {en(s.fecha, { hour: "numeric", minute: "2-digit" })}, hora de Texas.</p>
                  <QuienesEstuvieron id={s.id} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {salas.length > CORTA && !todas && <button type="button" className="ps-suave h-12! w-full" onClick={() => setTodas(true)}>Ver las otras {salas.length - CORTA}</button>}
    </section>
  );
}
