// El mensaje que la Administración le escribe a una persona desde su ficha (1-ene-2027, pedido de Luis;
// docs/mensajes-de-la-administracion.md): por dónde se va a enterar y unas ideas para empezar, que se cambian antes de enviarlas.
import { RUTA_APP, RUTA_DESCARGAR, RUTA_INSTALAR, yaPuedeInstalarla } from "./app-movil";
import { nombreCorto, type PersonaCorreo } from "./correos";

/** GET /api/admin/mensajes/:id. */
export interface AntesDeEscribirle {
  /** En cuántos aparatos tiene los avisos puestos, y si uno es la aplicación. */
  avisos: { aparatos: number; app: boolean };
  /** Le llega un correo cuando le escriben. */
  correo: boolean;
  /** Lo último que se dijeron los dos; `texto` vacío: se eliminó. */
  ultimo: { mio: boolean; texto: string; cuando: string; visto: boolean } | null;
  /** Mensajes suyos que esta cuenta no ha leído. */
  sinLeer: number;
}

const enLista = (x: string[]) => (x.length < 2 ? x.join("") : `${x.slice(0, -1).join(", ")} y ${x[x.length - 1]}`);
/** «Le sale en «Mensajes» y en la campana de la página, y le llega a su correo.» */
export function comoSeEntera({ avisos, correo }: Pick<AntesDeEscribirle, "avisos" | "correo">): string {
  const llega = [avisos.aparatos > 0 && (avisos.app ? "un aviso a su teléfono" : avisos.aparatos === 1 ? "un aviso al aparato donde los puso" : "un aviso a sus aparatos"), correo && "un correo"].filter((x): x is string => !!x);
  return `Le sale en «Mensajes» y en la campana de la página${llega.length ? `, y le llega ${enLista(llega)}` : ""}.`;
}

export type IdeaDeMensaje = { id: "app" | "saludo" | "ayuda" | "avisos" | "orar"; nombre: string; texto: string };
type Datos = {
  nombre: string;
  /** Quién le escribe. */
  yo: string;
  /** La dirección de la web. */
  base: string;
  /** Cómo va con la aplicación (no se sabe de una cuenta sin activar). */
  app?: PersonaCorreo["app"];
  /** Tiene los avisos puestos en algún aparato. */
  conAvisos: boolean;
};

/** La invitación a la aplicación, según en qué va la aplicación y esta persona. Quien ya la tiene, ninguna. */
function invitacionALaApp({ base, app }: Datos): string | null {
  if (!app || app.estado === "apagada" || app.usa) return null;
  const tiene = "la academia, la Biblia, la oración y la radio, que sigue sonando con la pantalla apagada";
  if (app.estado === "publicada") return `¿Ya tienes nuestra aplicación en tu teléfono? Es gratis y entras con tu misma cuenta: ${tiene}.\n\nDescárgala aquí: ${base}${RUTA_DESCARGAR}`;
  if (yaPuedeInstalarla({ agregada: app.prueba === "agregada", abierta: !!app.abierta })) {
    return `Ya puedes instalar nuestra aplicación en tu teléfono Android${app.gmail ? `, con tu cuenta de Google ${app.gmail}` : ""}. Abre este enlace en tu teléfono: ${base}${RUTA_INSTALAR}`;
  }
  if (app.prueba !== "no") return "Ya tengo tu correo para la aplicación. En cuanto la puedas instalar, te escribo por aquí.";
  return `¿Te gustaría llevarnos en tu teléfono? Es gratis y entras con tu misma cuenta: ${tiene}.\n\nEn esta página ves cómo ponerla, en Android o en iPhone: ${base}${RUTA_APP}`;
}

/** Por dónde empezar. La persona que escribe las cambia a su gusto: ninguna se envía sola. */
export function ideasParaEscribirle(d: Datos): IdeaDeMensaje[] {
  const hola = `Hola, ${nombreCorto(d.nombre)}. Te escribe ${nombreCorto(d.yo)}, de la Administración de Avivando el Fuego.`;
  const fin = "Si tienes alguna pregunta, contéstame por aquí.";
  const app = invitacionALaApp(d);
  const ideas: (IdeaDeMensaje | null)[] = [
    app ? { id: "app", nombre: "La aplicación", texto: `${hola}\n\n${app}\n\n${fin}` } : null,
    { id: "saludo", nombre: "Un saludo", texto: `${hola}\n\nMe alegra que estés con nosotros. ¿Cómo te ha ido en la página?` },
    { id: "ayuda", nombre: "¿Necesita ayuda?", texto: `${hola}\n\n¿Hay algo de la página o de la academia en lo que te pueda ayudar? Contéstame por aquí con toda confianza.` },
    d.conAvisos ? null : { id: "avisos", nombre: "Que active los avisos", texto: `${hola}\n\nPara enterarte en tu teléfono o en tu computadora cuando alguien te escribe o hay algo nuevo, activa los avisos aquí, en Mi perfil: ${d.base}/perfil?tab=notificaciones\n\n${fin}` },
    { id: "orar", nombre: "Orar por su vida", texto: `${hola}\n\nQueremos orar por ti y por tu familia. ¿Hay algo en especial por lo que quieras que oremos?` },
  ];
  return ideas.filter((x): x is IdeaDeMensaje => !!x);
}
