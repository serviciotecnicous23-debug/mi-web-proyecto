// Invitar a alguien: el enlace propio de cada miembro (/bienvenida?invita=…). Quien crea su cuenta con él queda anotado en el
// panel de la Administración como «Invitado» por medio de quien lo invitó (server/comunidad.ts → miembros_origen). Al miembro
// solo se le dice cuántos se unieron, nunca quiénes.
import { useState } from "react";
import { Check, ChevronDown, Copy, Share2, UserPlus, UsersRound } from "lucide-react";
import { enlaceInvitacion } from "@shared/comunidad";
import { useToast } from "@/hooks/use-toast";
import { t } from "@/idioma/contexto";
import { useInvitacion } from "./api-comunidad";

const PLEGADA = "avivando-invitar-plegada-v1";

export function Invitar() {
  const { toast } = useToast();
  const { data, isError } = useInvitacion(true);
  const [abierta, setAbierta] = useState(() => {
    try {
      return localStorage.getItem(PLEGADA) !== "1";
    } catch {
      return true;
    }
  });
  const [copiado, setCopiado] = useState(false);
  const enlace = data ? enlaceInvitacion(window.location.origin, data.codigo) : "";

  function plegar() {
    const v = !abierta;
    setAbierta(v);
    try {
      if (v) localStorage.removeItem(PLEGADA);
      else localStorage.setItem(PLEGADA, "1");
    } catch {
      // sin almacenamiento: solo por esta vez
    }
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      toast({ title: "No se pudo copiar el enlace", description: enlace });
    }
  }

  async function compartir() {
    if (navigator.share) {
      try {
        await navigator.share({ text: t("Te invito a la comunidad del Ministerio Avivando el Fuego. Crea tu cuenta gratis con este enlace:"), url: enlace });
        return;
      } catch (e) {
        if ((e as Error)?.name === "AbortError") return;
      }
    }
    copiar();
  }

  if (isError) return null;
  return (
    <section className="ct-invitar" aria-label="Invitar a alguien" data-testid="card-invitar">
      <button type="button" aria-expanded={abierta} onClick={plegar}>
        <i aria-hidden="true"><UserPlus /></i>
        <span><b>Invita a alguien</b><small>Quien se una con tu enlace llega como tu invitado.</small></span>
        <ChevronDown aria-hidden="true" />
      </button>
      {abierta && (data ? (
        <>
          <p className="ct-enlace"><span translate="no" data-testid="text-enlace-invitar">{enlace.replace(/^https?:\/\//, "")}</span></p>
          <div className="ct-invitar-botones">
            <button type="button" className="ps-boton" onClick={compartir} data-testid="button-compartir-invitacion"><Share2 aria-hidden="true" />Compartir</button>
            <button type="button" className="ps-suave" onClick={copiar} data-testid="button-copiar-invitacion">{copiado ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copiado ? "Copiado" : "Copiar"}</button>
          </div>
          <p className="ct-unidos">
            <UsersRound aria-hidden="true" />
            {data.unidos === 0 ? "Todavía nadie se unió con tu enlace." : data.unidos === 1 ? "1 persona se unió con tu enlace." : `${data.unidos} personas se unieron con tu enlace.`}
          </p>
        </>
      ) : <p className="ct-nota" role="status">Preparando tu enlace…</p>)}
    </section>
  );
}
