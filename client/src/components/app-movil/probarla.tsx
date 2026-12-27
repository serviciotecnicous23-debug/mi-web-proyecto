// Probar la aplicación antes de que salga en Google Play: la persona deja el correo de Google de su teléfono, la Administración
// lo agrega en Google Play (panel → Sitio → Aplicación) y aquí mismo salen los pasos para instalarla.
import { useState, type FormEvent } from "react";
import { BadgeCheck, Loader2, LogIn, MailCheck, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { useConfirmar } from "@/components/confirmar";
import { useAuth } from "@/hooks/use-auth";
import { loginUrl, registroUrl } from "@/lib/login-redirect";
import { DIAS_QUE_PIDE_GOOGLE, ENLACE_PRUEBA, ENLACE_TIENDA, PERSONAS_QUE_PIDE_GOOGLE, RUTA_APP, quisoDecirGmail, yaPuedeInstalarla, type MiPrueba } from "@shared/app-movil";
import { useAnotarme, useMiPrueba, vieneAInstalar } from "./api-app";
import { Pasos } from "./pasos";

export function Probarla() {
  const { user, isLoading } = useAuth();
  const mia = useMiPrueba(!!user);
  if (isLoading || (user && mia.isLoading)) return <div className="ap-hueco" aria-hidden="true" />;
  if (user && mia.data?.correo) return yaPuedeInstalarla(mia.data) ? <YaPuedes correo={mia.data.correo} /> : <EnLaLista correo={mia.data.correo} abierta={mia.data.abierta} />;
  if (vieneAInstalar()) return <YaPuedes />;
  return (
    <section className="ap-tarjeta" aria-labelledby="ap-probar" data-testid="app-probar">
      <p className="ap-sello"><Sparkles aria-hidden="true" /> <span>Para teléfonos Android</span></p>
      <h2 id="ap-probar">Ayúdanos a estrenarla</h2>
      <p>{`Está casi lista. Antes de que salga en Google Play, ${PERSONAS_QUE_PIDE_GOOGLE} personas tienen que probarla durante ${DIAS_QUE_PIDE_GOOGLE} días.`}</p>
      {user ? <Anotarse sugerido={user.email ?? ""} /> : (
        <>
          <Link href={loginUrl(RUTA_APP)} className="boton-dorado mt-4" data-testid="app-entrar"><LogIn aria-hidden="true" /> <span>Entrar para anotarme</span></Link>
          <p className="ap-nota"><span>¿Todavía no tienes cuenta?</span> <Link href={registroUrl(RUTA_APP)} data-testid="app-registro">Crear mi cuenta gratis</Link></p>
        </>
      )}
    </section>
  );
}

/** El correo de Google del teléfono. `alTerminar`: ya se guardó (o no se cambió). */
function Anotarse({ sugerido, alTerminar }: { sugerido: string; alTerminar?: () => void }) {
  const [correo, setCorreo] = useState(() => (/@(gmail|googlemail)\.com$/i.test(sugerido) || alTerminar ? sugerido : ""));
  const anotar = useAnotarme();
  const quiso = quisoDecirGmail(correo.trim().toLowerCase());
  const mandar = (e: FormEvent) => {
    e.preventDefault();
    anotar.mutate(correo, { onSuccess: alTerminar });
  };
  return (
    <form className="ap-forma" onSubmit={mandar}>
      <label htmlFor="ap-correo">El correo de Google de tu teléfono</label>
      <input id="ap-correo" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required maxLength={254} value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="nombre@gmail.com" aria-describedby="ap-correo-ayuda" data-testid="app-correo" />
      {quiso ? (
        <p className="ap-quiso" role="alert"><span>¿Quisiste decir</span> <b translate="no">{quiso}</b><span>?</span> <button type="button" onClick={() => setCorreo(quiso)}>Sí, cambiarlo</button></p>
      ) : <small id="ap-correo-ayuda">Es el correo con el que entras a la Play Store. Solo lo usamos para darte acceso ahí.</small>}
      {anotar.isError && <p className="ap-mal" role="alert">{anotar.error.message}</p>}
      <button type="submit" className="boton-dorado" disabled={anotar.isPending} data-testid="app-anotarme">
        {anotar.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <BadgeCheck aria-hidden="true" />} <span>{alTerminar ? "Guardar el correo" : "Quiero probarla"}</span>
      </button>
      {alTerminar && <button type="button" className="ap-suave" onClick={alTerminar}>Dejarlo como estaba</button>}
    </form>
  );
}

/** Ya se anotó: falta que Google apruebe la prueba o que la Administración la agregue en Google Play. */
function EnLaLista({ correo, abierta }: { correo: string; abierta: MiPrueba["abierta"] }) {
  const [cambiando, setCambiando] = useState(false);
  return (
    <section className="ap-tarjeta" aria-labelledby="ap-lista" data-testid="app-en-la-lista">
      <p className="ap-sello" data-bien=""><MailCheck aria-hidden="true" /> <span>Ya estás en la lista</span></p>
      <h2 id="ap-lista">¡Gracias por ayudarnos!</h2>
      {abierta ? <p>Te escribimos en cuanto puedas instalarla.</p> : <p>Google está revisando la aplicación. Puede tardar hasta una semana. Te escribimos en cuanto puedas instalarla: no tienes que hacer nada más.</p>}
      {cambiando ? <Anotarse sugerido={correo} alTerminar={() => setCambiando(false)} /> : <ConEsteCorreo correo={correo} alCambiar={() => setCambiando(true)} />}
    </section>
  );
}

function ConEsteCorreo({ correo, alCambiar }: { correo: string; alCambiar: () => void }) {
  const salirse = useAnotarme();
  const { pedir, ventana } = useConfirmar();
  return (
    <>
      <p className="ap-correo"><span>El correo de tu teléfono:</span> <b translate="no">{correo}</b></p>
      {salirse.isError && <p className="ap-mal" role="alert">{salirse.error.message}</p>}
      <div className="ap-dos">
        <button type="button" className="ap-suave" onClick={alCambiar} data-testid="app-cambiar">Cambiarlo</button>
        <button type="button" className="ap-suave" disabled={salirse.isPending} data-testid="app-salirme"
          onClick={() => pedir({ titulo: "¿Ya no quieres probarla?", detalle: "Te quitamos de la lista. Puedes volver a anotarte cuando quieras.", boton: "Sí, quitarme", accion: () => salirse.mutate(null) })}>Ya no quiero</button>
      </div>
      {ventana}
    </>
  );
}

/** Ya la agregaron y Google aprobó la prueba: los pasos para instalarla. Sin `correo`, llegó desde su correo y sin su cuenta. */
function YaPuedes({ correo }: { correo?: string }) {
  const [cambiando, setCambiando] = useState(false);
  return (
    <section className="ap-tarjeta" aria-labelledby="ap-ya" data-testid="app-ya-puedes">
      <p className="ap-sello" data-bien=""><BadgeCheck aria-hidden="true" /> <span>Tu acceso está listo</span></p>
      <h2 id="ap-ya">Ya puedes instalarla</h2>
      <p>Hazlo desde tu teléfono Android, en este orden:</p>
      <Pasos pasos={[
        { titulo: "Acepta la invitación", texto: "Google te pide confirmar que quieres probarla. Entra con el mismo correo que nos diste.", boton: { texto: "Aceptar la invitación", href: ENLACE_PRUEBA } },
        { titulo: "Instálala desde Google Play", texto: "Si todavía no aparece, espera unos minutos y vuelve a tocar.", boton: { texto: "Abrirla en Google Play", href: ENLACE_TIENDA } },
        { titulo: `Déjala instalada ${DIAS_QUE_PIDE_GOOGLE} días`, texto: "Úsala cuando puedas: es lo que Google necesita para publicarla." },
      ]} />
      {correo && (cambiando ? <Anotarse sugerido={correo} alTerminar={() => setCambiando(false)} /> : <ConEsteCorreo correo={correo} alCambiar={() => setCambiando(true)} />)}
      <p className="ap-nota"><span>¿Algo no funciona?</span> <Link href="/contacto">Cuéntanos y lo arreglamos</Link></p>
    </section>
  );
}
