// Lo que encuentra el buscador del panel: las partes y las herramientas (con otras palabras para pedirlas), las personas, los
// cursos, los eventos y los mensajes de contacto. Solo busca en lo que el panel ya tiene cargado.
import { useMemo } from "react";
import type { Course, Event as Evento, Message } from "@shared/schema";
import { ROLES, type RolId } from "@shared/roles";
import { withAccents } from "@shared/labels";
import { FotoDeCuenta, type CuentaPanel } from "@/components/admin/personas-piezas";
import { ASUNTOS_CONTACTO } from "@shared/contacto";
import type { Encontrable } from "./buscador";

/** Las partes del panel y las páginas de la Administración: el id es la parte (?tab=) o la dirección. */
const PARTES_DEL_PANEL: [id: string, titulo: string, detalle: string, mas: string][] = [
  ["pending", "Solicitudes", "Las cuentas nuevas por aprobar", "aprobar cuentas nuevas registro pendientes"],
  ["users", "Miembros", "Las personas con cuenta, sus roles y sus notas", "usuarios personas roles cuentas telefono notas seguimiento recordatorios excel descargar lista ultima vez"],
  ["actividad", "Actividad", "Quién entra, a qué hora y cuánto tiempo está", "quien entro visitas tiempo minutos horas conectados en linea ahora interesados activos interactivos participan seguimiento reporte"],
  ["correos", "Correos", "A quién escribirle y lo que ya se envió", "email correo enviar bienvenida recordatorio inscripcion"],
  ["alliance", "Alianzas", "Las iglesias que piden ser aliadas", "iglesia aliada pastor solicitud"],
  ["courses", "Cursos", "Los cursos, sus maestros y sus inscritos", "clases aula crear curso inscripciones certificados"],
  ["teacher-requests", "Maestros", "Quienes piden enseñar un curso", "obreros enseñar profesor solicitud"],
  ["fichas", "Fichas ministeriales", "Las fichas de los maestros", "ficha ministerial directorio obrero"],
  ["messages", "Mensajes de contacto", "Lo que escriben en Contacto", "contacto formulario responder contestar"],
  ["posts", "Publicaciones", "Lo que publican en la comunidad", "comunidad muro borrar moderar"],
  ["avisos", "Avisos", "Mandar algo a la campana y al teléfono", "notificacion notificar push celular campana mandar aviso a todos recordar"],
  ["denuncias", "Denuncias", "Lo que los miembros denunciaron", "reportar abuso moderar"],
  ["events", "Eventos", "Los eventos de la web", "calendario vigilia congreso crear evento culto"],
  ["content", "Textos de la web", "El anuncio, los textos y el grupo de WhatsApp", "anuncio portada historia versiculo pie de pagina cambiar texto grupo whatsapp enlace club"],
  ["app", "La aplicación", "Cómo va en Google Play, quién la prueba y cómo invitar", "aplicacion app android google play tienda descargar instalar celular telefono probadores probar invitar codigo qr"],
  ["historial", "Historial", "Lo que hace la Administración, quién y cuándo", "auditoria registro cambios quien hizo actividad administradores"],
  ["fallos", "Fallos de la web", "Lo que se rompió, para arreglarlo", "errores problemas fallas soporte no abre se cayo no carga blanco roto"],
  ["radio-library", "La radio", "Lo que suena, quién escucha y la programación", "canciones musica cuñas jingles oyentes azuracast programacion"],
  ["live", "En vivo", "La transmisión de la web", "transmision youtube facebook video directo"],
  ["/admin/academia", "Administración de la Academia", "Alumnos, notas, revisiones y contenido", "alumnos niveles materias mentores apertura"],
  ["/finanzas", "Finanzas", "Diezmos, ofrendas, gastos y suscripciones", "dinero ofrenda diezmo presupuesto gastos suscripciones pago mensual"],
  ["/planillas", "Planillas", "Las planillas para llenar e imprimir", "formularios imprimir documentos"],
  ["/reportes", "Reportes", "De un mes, un año o las fechas que quieras", "estadisticas graficos descargar excel csv informe imprimir compartir mes ano numeros"],
];

const fecha = (d: unknown) => (d ? new Date(d as string).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" }) : "");

export function useEncontrables({ personas, cursos, eventos, mensajes }: { personas?: CuentaPanel[]; cursos?: Course[]; eventos?: Evento[]; mensajes?: Message[] }): Encontrable[] {
  return useMemo<Encontrable[]>(
    () => [
      ...PARTES_DEL_PANEL.map(([id, titulo, detalle, mas]): Encontrable => ({ clase: "parte", id, titulo, detalle, mas })),
      ...(personas ?? []).map((u): Encontrable => ({
        clase: "persona", id: String(u.id), titulo: u.displayName || u.username,
        detalle: [u.pendienteRevision ? "Por aprobar" : ROLES[u.role as RolId] ?? u.role, u.country ? withAccents(u.country) : ""].filter(Boolean).join(" · "),
        mas: [u.username, u.email, u.phone, u.cargo].filter(Boolean).join(" "),
        dibujo: () => <FotoDeCuenta u={u} tam={38} />,
      })),
      ...(cursos ?? []).map((c): Encontrable => ({ clase: "curso", id: String(c.id), titulo: c.title, detalle: c.isActive ? "Abierto a los estudiantes" : "Oculto", mas: c.description })),
      ...(eventos ?? []).map((e): Encontrable => ({ clase: "evento", id: String(e.id), titulo: e.title, detalle: [fecha(e.eventDate), e.location].filter(Boolean).join(" · "), mas: e.description })),
      ...(mensajes ?? []).map((m): Encontrable => ({ clase: "mensaje", id: String(m.id), titulo: m.name, detalle: ASUNTOS_CONTACTO[m.subject] ?? m.subject, mas: `${m.email} ${m.content}` })),
    ],
    [personas, cursos, eventos, mensajes],
  );
}
