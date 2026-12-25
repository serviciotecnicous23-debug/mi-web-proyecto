// La ventana para escribirle a una persona, o a un grupo, con un correo ya listo (24-dic-2026, pedido de Luis: «una
// especie de botón para yo enviarle un correo de varios tipos… y pueda seleccionar el enlace»). Se abre con el correo que
// le toca ya elegido y su enlace puesto: basta un toque en «Enviar». Si hace falta, se elige otro correo, otro destino
// para el botón, o se cambia el texto; la vista previa muestra lo que va a recibir. El mismo mensaje sale por WhatsApp.
import { useMemo, useState } from "react";
import { ChevronDown, Copy, Loader2, Mail, MailCheck, MailQuestion, PencilLine, RotateCcw, Users, X } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useConfirmar } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import { useCerrarConAtras } from "@/lib/navegacion";
import { htmlDeCorreo, textoDeCorreo } from "@shared/correo-html";
import {
  DATOS_TEXTO, DESTINOS, LIMITES_CORREO, MAXIMO_POR_ENVIO, NOMBRE_GRUPO_PLANTILLA, PLANTILLAS_CORREO,
  armarCorreo, completar, correoQueLeToca, correosPara, destinoFinal, noSePuedeEscribir, plantillaDe, repartir, textoWhatsapp, yaLoRecibio,
  type CorreosVista, type DestinoId, type PersonaCorreo, type PlantillaId,
} from "@shared/correos";
import { paraWhatsapp } from "@/lib/whatsapp";
import { useAnotarWhatsapp, useCorreos, useEnviarCorreo, useHistorialCorreos } from "./api-correos";
import { ChipEtapa, CorreoSinConectar, cuandoFue, FotoPersona, ListaRecibidos, VistaPrevia } from "./piezas";

const SELECT = "h-12 w-full rounded-lg border border-input bg-background px-3 text-[16px] font-medium focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";
const personasEn = (n: number) => `${n} ${n === 1 ? "persona" : "personas"}`;

type Datos = {
  ids: readonly number[];
  /** El correo que sale elegido; si falta, el que le toca a la persona. */
  plantilla?: PlantillaId;
  /** Cómo se llama el grupo («Tienen cuenta y no se han inscrito»). */
  grupo?: string;
  alCerrar: () => void;
};

export function VentanaCorreo({ ids, plantilla, grupo, alCerrar }: Datos) {
  const cerrarYa = useCerrarConAtras(alCerrar);
  const q = useCorreos();
  const personas = useMemo(() => {
    const porId = new Map(q.data?.personas.map((p) => [p.id, p]));
    return ids.map((id) => porId.get(id)).filter((p): p is PersonaCorreo => !!p);
  }, [q.data, ids]);
  return (
    <Sheet open onOpenChange={(abierta) => { if (!abierta) cerrarYa(); }}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl [&>button.absolute]:hidden" onOpenAutoFocus={(e) => e.preventDefault()} data-testid="ventana-correo">
        {q.data && personas.length ? (
          <Escribir key={ids.join("-")} vista={q.data} personas={personas} inicial={plantilla} grupo={grupo} cerrar={() => cerrarYa()} />
        ) : (
          <>
            <Cabecera titulo={ids.length === 1 ? "Enviarle un correo" : "Escribirle a un grupo"} detalle="" cerrar={() => cerrarYa()} />
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              {q.isLoading ? <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-label="Cargando" /> : (
                <>
                  <p className="text-sm text-muted-foreground">{q.error?.message ?? "Esa cuenta no está activa: no se le puede escribir."}</p>
                  {q.error && <Button variant="outline" className="h-11" onClick={() => void q.refetch()}>Probar otra vez</Button>}
                </>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Cabecera({ titulo, detalle, cerrar, foto }: { titulo: string; detalle: string; cerrar: () => void; foto?: PersonaCorreo }) {
  return (
    <header className="flex shrink-0 items-center gap-3 border-b border-border px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] sm:px-5">
      {foto ? <FotoPersona p={foto} className="h-12 w-12" /> : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10"><Users className="h-5 w-5 text-primary" aria-hidden="true" /></span>}
      <div className="min-w-0 flex-1">
        <SheetTitle className="text-lg leading-tight" data-testid="correo-para">{titulo}</SheetTitle>
        <SheetDescription className="break-words text-xs leading-snug">{detalle}</SheetDescription>
      </div>
      <Button variant="outline" className="h-11 shrink-0 gap-1.5 rounded-full px-4" onClick={cerrar} data-testid="correo-cerrar"><X className="h-4 w-4" aria-hidden="true" /> Cerrar</Button>
    </header>
  );
}

function Escribir({ vista, personas, inicial, grupo, cerrar }: { vista: CorreosVista; personas: PersonaCorreo[]; inicial?: PlantillaId; grupo?: string; cerrar: () => void }) {
  const { toast } = useToast();
  const { pedir, ventana } = useConfirmar();
  const enviar = useEnviarCorreo();
  const anotar = useAnotarWhatsapp();
  const uno = personas.length === 1 ? personas[0] : null;
  const toca = uno ? correoQueLeToca(uno) : inicial ?? "inscribete";
  const [plantillaId, setPlantillaId] = useState<PlantillaId>(inicial ?? toca);
  const [destino, setDestino] = useState<DestinoId | null>(null);
  const [asunto, setAsunto] = useState<string | null>(null);
  const [texto, setTexto] = useState<string | null>(null);
  const [verLista, setVerLista] = useState(false);
  const [sin, setSin] = useState<ReadonlySet<number>>(new Set());
  const historial = useHistorialCorreos(uno?.id, !!uno);

  const t = plantillaDe(plantillaId)!;
  const propio = t.id === "propio";
  const editando = propio || texto !== null;
  const { van, fuera } = useMemo(() => repartir(t.id, personas.filter((p) => !sin.has(p.id))), [t.id, personas, sin]);
  const lista = van.slice(0, MAXIMO_POR_ENVIO);
  const ejemplo = uno ?? van[0] ?? personas[0];
  const base = vista.base;
  const cambios = { asunto, texto, destino };
  const correo = armarCorreo(t, ejemplo, base, cambios, { baja: base });
  const falta = propio && (!asunto?.trim() || !texto?.trim());
  const vistaPrevia = falta && !texto?.trim() ? { ...correo, parrafos: ["(Aquí va tu mensaje.)"] } : correo;
  const elegido = destinoFinal(t, destino);
  const personal = elegido === "verificar" || elegido === "clave";
  const deMateria = elegido.startsWith("materia:");

  const elegir = (id: PlantillaId) => {
    setPlantillaId(id);
    setDestino(null);
    setAsunto(id === "propio" ? "" : null);
    setTexto(id === "propio" ? "" : null);
    enviar.reset();
  };
  // para una persona se edita el texto ya completo; para un grupo, con los datos entre llaves
  const editar = () => {
    setAsunto(uno ? completar(t.asunto, uno) : t.asunto);
    setTexto(uno ? completar(t.texto, uno) : t.texto);
  };

  const opciones = uno ? correosPara(uno) : PLANTILLAS_CORREO.filter((x) => x.id !== "clave").map((x) => x.id);
  const impedimento = uno ? noSePuedeEscribir(t.id, uno) : null;
  const repetido = uno && yaLoRecibio(t.id, uno, 30) ? uno.recibidos[t.id]! : null;
  const numero = uno ? paraWhatsapp(uno.telefono, uno.pais) : null;
  const porWhatsapp = uno && !falta ? textoWhatsapp(correo, base, t.id) : null;
  const pedido = { plantilla: t.id, destino, asunto: asunto?.trim() || null, texto: texto?.trim() || null };

  const mandar = () => {
    enviar.mutate({ ...pedido, para: lista.map((p) => p.id) }, {
      onSuccess: (r) => {
        if (r.fallos.length) return; // el porqué queda junto al botón
        toast(uno
          ? { title: r.enviados ? "Correo enviado" : "Correo en camino", description: `«${correo.asunto}» para ${uno.nombre}.` }
          : { title: `${personasEn(r.enCola || r.enviados)}: correos en camino`, description: "En «Lo enviado» ves cómo va llegando cada uno." });
        cerrar();
      },
    });
  };
  const fallo = enviar.error?.message ?? enviar.data?.fallos[0]?.motivo ?? null;

  return (
    <>
      <Cabecera
        titulo={uno ? uno.nombre : `Correo para ${personasEn(personas.length)}`}
        detalle={uno ? uno.correo ?? "Sin correo en su cuenta" : grupo ?? ""}
        foto={uno ?? undefined}
        cerrar={cerrar}
      />
      <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
        {uno && (
          <div className="flex flex-wrap gap-2 text-xs" data-testid="correo-estado">
            <ChipEtapa etapa={uno.etapa} />
            <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-0.5">{uno.aprobada ? "Cuenta aprobada" : "Cuenta en revisión"}</span>
            {uno.correo && (
              <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-0.5">
                {uno.verificada ? <><MailCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> Correo confirmado</> : <><MailQuestion className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" /> Correo sin confirmar (le llega igual)</>}
              </span>
            )}
          </div>
        )}
        {!vista.configurado && <CorreoSinConectar />}

        <div className="space-y-1.5">
          <label htmlFor="correo-cual" className="text-sm font-semibold">Qué correo</label>
          <div className="relative">
            <select id="correo-cual" className={SELECT} value={t.id} onChange={(e) => elegir(e.target.value as PlantillaId)} data-testid="correo-plantilla">
              {(["cuenta", "academia", "propio"] as const).map((g) => {
                const suyas = PLANTILLAS_CORREO.filter((x) => x.grupo === g && opciones.includes(x.id));
                return suyas.length ? (
                  <optgroup key={g} label={NOMBRE_GRUPO_PLANTILLA[g]}>
                    {suyas.map((x) => <option key={x.id} value={x.id}>{x.nombre}{x.id === toca ? " (le toca)" : ""}</option>)}
                  </optgroup>
                ) : null;
              })}
            </select>
          </div>
          <p className="text-xs text-muted-foreground">{t.cuando}{repetido ? ` Ya lo recibió ${cuandoFue(repetido)}.` : ""}</p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="correo-destino" className="text-sm font-semibold">Adónde la lleva el botón</label>
          {personal ? (
            <p className="rounded-lg border border-border bg-muted/50 px-3 py-3 text-sm" id="correo-destino">{elegido === "clave" ? "Un enlace solo suyo para crear otra contraseña." : "Un enlace solo suyo para confirmar su correo."}</p>
          ) : (
            <>
              <select id="correo-destino" className={SELECT} value={deMateria ? "materia" : elegido} onChange={(e) => setDestino(e.target.value === "materia" ? (`materia:${ejemplo.materia?.id ?? vista.materias[0]?.id}` as DestinoId) : (e.target.value as DestinoId))} data-testid="correo-destino">
                {DESTINOS.map((d) => <option key={d.id} value={d.id}>{d.texto}{d.id === t.destino ? " (recomendado)" : ""}</option>)}
                <option value="materia">Una materia…</option>
              </select>
              {deMateria && (
                <select className={SELECT} aria-label="Qué materia" value={elegido.slice(8)} onChange={(e) => setDestino(`materia:${e.target.value}`)} data-testid="correo-materia">
                  {vista.materias.map((m) => <option key={m.id} value={m.id}>{m.titulo}</option>)}
                </select>
              )}
            </>
          )}
        </div>

        {editando && (
          <div className="space-y-2.5 rounded-xl border border-border bg-muted/30 p-3" data-testid="correo-editar">
            <div className="space-y-1">
              <label htmlFor="correo-asunto" className="text-sm font-medium">Asunto</label>
              <Input id="correo-asunto" className="h-11 bg-background text-[16px] sm:text-sm" maxLength={LIMITES_CORREO.asunto} value={asunto ?? ""} onChange={(e) => setAsunto(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label htmlFor="correo-texto" className="text-sm font-medium">Mensaje</label>
              <Textarea id="correo-texto" className="min-h-40 bg-background text-[16px] leading-relaxed sm:text-sm" maxLength={LIMITES_CORREO.texto} value={texto ?? ""} onChange={(e) => setTexto(e.target.value)} placeholder={propio ? "Escribe lo que quieres decirle. El saludo con su nombre ya va arriba." : undefined} />
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <span>Se completa solo:</span>
              {DATOS_TEXTO.map((d) => (
                <button key={d.clave} type="button" onClick={() => setTexto((x) => `${x ?? ""}${x && !/\s$/.test(x) ? " " : ""}${d.clave}`)} className="min-h-8 rounded-full border border-border bg-background px-2.5 font-medium text-foreground hover:border-primary" title={`Agregar ${d.que}`}>{d.que}</button>
              ))}
            </div>
            {!propio && <Button variant="ghost" className="h-10 gap-1.5 px-2 text-sm" onClick={() => { setAsunto(null); setTexto(null); }}><RotateCcw className="h-4 w-4" aria-hidden="true" /> Volver al texto listo</Button>}
          </div>
        )}

        {!uno && (
          <div className="rounded-xl border border-border">
            <button type="button" onClick={() => setVerLista((v) => !v)} aria-expanded={verLista} className="flex min-h-12 w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm" data-testid="correo-quienes">
              <span className="flex-1">
                <strong>{`Lo ${van.length === 1 ? "recibe" : "reciben"} ${personasEn(lista.length)}`}</strong>
                {fuera.length + sin.size > 0 && <span className="text-muted-foreground">{fuera.length + sin.size === 1 ? ", 1 queda fuera" : `, ${fuera.length + sin.size} quedan fuera`}</span>}
                {van.length > MAXIMO_POR_ENVIO && <span className="block text-xs text-muted-foreground">{`Son ${van.length}: salen ${MAXIMO_POR_ENVIO} en cada envío.`}</span>}
              </span>
              <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${verLista ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
            {verLista && (
              <ul className="max-h-72 divide-y divide-border overflow-y-auto border-t border-border">
                {personas.map((p) => {
                  const motivo = fuera.find((x) => x.id === p.id)?.motivo;
                  return (
                    <li key={p.id}>
                      <label className={`flex min-h-12 items-center gap-3 px-3.5 py-2 text-sm ${motivo ? "opacity-60" : "cursor-pointer"}`}>
                        <input type="checkbox" className="h-5 w-5 shrink-0 accent-primary" checked={!motivo && !sin.has(p.id)} disabled={!!motivo} onChange={(e) => setSin((x) => { const y = new Set(x); if (e.target.checked) y.delete(p.id); else y.add(p.id); return y; })} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{p.nombre}</span>
                          <span className="block truncate text-xs text-muted-foreground">{motivo ?? p.correo}</span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">{uno ? "Así lo va a recibir" : `Así lo recibe ${ejemplo.nombre}`}</h3>
            {!editando && <Button variant="ghost" className="h-10 gap-1.5 px-2 text-sm" onClick={editar} data-testid="correo-cambiar-texto"><PencilLine className="h-4 w-4" aria-hidden="true" /> Cambiar el texto</Button>}
          </div>
          <p className="rounded-lg bg-muted/60 px-3 py-2 text-sm"><span className="text-muted-foreground">Asunto: </span><strong data-testid="correo-asunto-listo">{correo.asunto || "(sin asunto)"}</strong></p>
          <VistaPrevia html={htmlDeCorreo(vistaPrevia, base)} texto={textoDeCorreo(vistaPrevia, base)} />
        </div>

        {uno && !!historial.data?.correos.length && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Lo que ya recibió</h3>
            <ListaRecibidos correos={historial.data.correos.slice(0, 6)} />
          </div>
        )}
      </div>

      <footer className="shrink-0 space-y-2 border-t border-border bg-background px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-5">
        {(impedimento || fallo) && <p className="text-sm text-rose-700 dark:text-rose-400" role="alert" data-testid="correo-aviso">{impedimento ?? fallo}</p>}
        <div className="flex gap-2">
          <Button
            className="fire-btn-primary h-12 min-w-0 flex-1 gap-2 text-base"
            disabled={!vista.configurado || !!impedimento || falta || !lista.length || enviar.isPending}
            onClick={() => uno ? mandar() : pedir({
              titulo: `¿Enviar este correo a ${personasEn(lista.length)}?`,
              detalle: `«${propio ? asunto?.trim() : t.nombre}». A cada una le llega con su nombre y con su enlace.`,
              boton: "Sí, enviarlo", accion: mandar, tono: "normal",
            })}
            data-testid="correo-enviar"
          >
            {enviar.isPending ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Mail className="h-5 w-5" aria-hidden="true" />}
            {enviar.isPending ? "Enviando…" : uno ? "Enviar correo" : lista.length ? `Enviar a ${personasEn(lista.length)}` : "Nadie por ahora"}
          </Button>
          {porWhatsapp && (numero ? (
            <Button asChild variant="outline" className="h-12 gap-2">
              <a href={`https://wa.me/${numero}?text=${encodeURIComponent(porWhatsapp)}`} target="_blank" rel="noopener noreferrer" onClick={() => anotar.mutate({ ...pedido, para: [uno!.id] })} data-testid="correo-whatsapp"><SiWhatsapp className="h-5 w-5 text-emerald-600" aria-hidden="true" /> WhatsApp</a>
            </Button>
          ) : (
            <Button variant="outline" className="h-12 gap-2" onClick={() => void navigator.clipboard?.writeText(porWhatsapp).then(() => toast({ title: "Mensaje copiado", description: "Pégalo donde quieras enviarlo." }))} data-testid="correo-copiar"><Copy className="h-4 w-4" aria-hidden="true" /> Copiar</Button>
          ))}
        </div>
      </footer>
      {ventana}
    </>
  );
}
