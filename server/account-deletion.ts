import { randomBytes } from "crypto";
import { sql } from "drizzle-orm";
import { db } from "./db";
import { borrarArchivosExternos } from "./file-storage";

// "Eliminar mi cuenta" (Perfil). Lo piden las tiendas de apps y es un derecho de cada persona.
//
// Se BORRA lo personal: lo que publicó en Comunidad, el Club, el muro de oración, las regiones, las iglesias
// y los grupos (con los comentarios y oraciones que otros dejaron en eso), sus mensajes privados, amistades,
// avisos, su ficha ministerial, su avance en la academia, su partida y su estudio personal (resaltados, notas,
// lectura). Lo mismo dice /eliminar-cuenta (client/src/pages/eliminar-cuenta.tsx): si cambia uno, cambia el otro.
// La fila de la cuenta queda ANÓNIMA ("Cuenta eliminada", sin correo, teléfono, foto ni redes
// y sin poder entrar): así no se rompen los registros que deben quedar, como diezmos y
// donaciones (contabilidad), certificados, asistencias y lo que enseñó como maestro.

// Orden importante: primero lo que apunta a las publicaciones, después las publicaciones.
// Los nombres de tabla son fijos (nunca vienen del usuario).
const BORRADOS: Array<[tabla: string, condicion: (id: number) => ReturnType<typeof sql>]> = [
  ["post_comments", (id) => sql`user_id = ${id} OR post_id IN (SELECT id FROM member_posts WHERE user_id = ${id})`],
  // lo que se sumó a la comunidad (server/comunidad.ts): sus «Amén», lo de sus publicaciones y su enlace para invitar
  ["comunidad_amen", (id) => sql`user_id = ${id} OR post_id IN (SELECT id FROM member_posts WHERE user_id = ${id})`],
  ["comunidad_publicaciones", (id) => sql`post_id IN (SELECT id FROM member_posts WHERE user_id = ${id})`],
  ["comunidad_invitaciones", (id) => sql`user_id = ${id}`],
  ["member_posts", (id) => sql`user_id = ${id}`],
  ["reading_club_post_likes", (id) => sql`user_id = ${id} OR post_id IN (SELECT id FROM reading_club_posts WHERE user_id = ${id})`],
  ["reading_club_comments", (id) => sql`user_id = ${id} OR post_id IN (SELECT id FROM reading_club_posts WHERE user_id = ${id})`],
  ["reading_club_posts", (id) => sql`user_id = ${id}`],
  ["prayer_request_prayers", (id) => sql`user_id = ${id} OR request_id IN (SELECT id FROM prayer_requests WHERE user_id = ${id})`],
  ["prayer_requests", (id) => sql`user_id = ${id}`],
  // lo que publicó en las regiones y las iglesias (con las reacciones y la encuesta de cada publicación) y en los grupos
  ["region_post_poll_votes", (id) => sql`user_id = ${id} OR option_id IN (SELECT id FROM region_post_poll_options WHERE poll_id IN (SELECT id FROM region_post_polls WHERE post_id IN (SELECT id FROM region_posts WHERE user_id = ${id})))`],
  ["region_post_poll_options", (id) => sql`poll_id IN (SELECT id FROM region_post_polls WHERE post_id IN (SELECT id FROM region_posts WHERE user_id = ${id}))`],
  ["region_post_polls", (id) => sql`post_id IN (SELECT id FROM region_posts WHERE user_id = ${id})`],
  ["region_post_reactions", (id) => sql`user_id = ${id} OR post_id IN (SELECT id FROM region_posts WHERE user_id = ${id})`],
  ["region_posts", (id) => sql`user_id = ${id}`],
  ["church_posts", (id) => sql`user_id = ${id}`],
  ["small_group_messages", (id) => sql`user_id = ${id}`],
  ["small_group_members", (id) => sql`user_id = ${id}`],
  ["direct_messages", (id) => sql`sender_id = ${id} OR receiver_id = ${id}`],
  ["friendships", (id) => sql`requester_id = ${id} OR addressee_id = ${id}`],
  ["notifications", (id) => sql`user_id = ${id}`],
  ["push_subscriptions", (id) => sql`user_id = ${id}`],
  ["radio_guiones", (id) => sql`user_id = ${id}`],
  ["radio_invitaciones", (id) => sql`user_id = ${id}`],
  // cuánto oyó la radio entrando con su cuenta (server/radio-escucha.ts)
  ["radio_escuchas", (id) => sql`user_id = ${id}`],
  // su lugar en el ministerio: la ficha, la iglesia, lo que pidió y a qué dijo que iba
  ["teacher_profiles", (id) => sql`user_id = ${id}`],
  ["teacher_requests", (id) => sql`user_id = ${id}`],
  ["church_memberships", (id) => sql`user_id = ${id}`],
  ["church_permissions", (id) => sql`user_id = ${id}`],
  ["member_channeling", (id) => sql`user_id = ${id}`],
  ["member_progress", (id) => sql`user_id = ${id}`],
  ["event_rsvps", (id) => sql`user_id = ${id}`],
  ["prayer_attendees", (id) => sql`user_id = ${id}`],
  ["game_avisos_pref", (id) => sql`user_id = ${id}`],
  ["game_avisos", (id) => sql`user_id = ${id}`],
  ["password_reset_tokens", (id) => sql`user_id = ${id}`],
  // la academia: su avance, sus exámenes y sus respuestas escritas (docs/academia.md)
  ["academia_respuestas", (id) => sql`user_id = ${id}`],
  ["academia_intentos", (id) => sql`user_id = ${id}`],
  ["academia_diagnosticos", (id) => sql`user_id = ${id}`],
  ["academia_apelaciones", (id) => sql`user_id = ${id}`],
  ["academia_pruebas", (id) => sql`user_id = ${id}`],
  ["academia_versiculos", (id) => sql`user_id = ${id}`],
  ["academia_niveles", (id) => sql`user_id = ${id}`],
  ["academia_certificados", (id) => sql`user_id = ${id}`],
  ["academia_lecciones", (id) => sql`user_id = ${id}`],
  ["academia_materias", (id) => sql`user_id = ${id}`],
  ["academia_inscripciones", (id) => sql`user_id = ${id}`],
  ["academia_alumnos", (id) => sql`user_id = ${id}`],
  ["academia_estudio", (id) => sql`user_id = ${id}`],
  ["academia_estudio_meta", (id) => sql`user_id = ${id}`],
  ["academia_actividades", (id) => sql`user_id = ${id}`],
  ["academia_laboratorio", (id) => sql`user_id = ${id}`],
  // el motor de prácticas de las lecciones (server/academia-practicas.ts) y lo que la Administración revisó en ellas
  ["academia_practicas_revisiones", (id) => sql`user_id = ${id}`],
  ["academia_practicas_respuestas", (id) => sql`user_id = ${id}`],
  ["academia_practicas_intentos", (id) => sql`user_id = ${id}`],
  ["academia_practicas_lecciones", (id) => sql`user_id = ${id}`],
  ["academia_practicas_items", (id) => sql`user_id = ${id}`],
  ["academia_practicas_marcas", (id) => sql`user_id = ${id}`],
  ["academia_practicas_medallas", (id) => sql`user_id = ${id}`],
  ["academia_metas_dia", (id) => sql`user_id = ${id}`],
  // el tutor virtual: los errores que esperan su repaso y los puntos que dio (server/academia-tutor.ts)
  ["academia_tutor_puntos", (id) => sql`user_id = ${id}`],
  ["academia_tutor_errores", (id) => sql`user_id = ${id}`],
  // los logros y el personaje de estudio (server/academia-logros.ts)
  ["academia_logros", (id) => sql`user_id = ${id}`],
  ["academia_personajes", (id) => sql`user_id = ${id}`],
  // la bitácora de seguimiento que la Administración lleva de este alumno
  ["academia_seguimiento", (id) => sql`alumno_id = ${id}`],
  // los mensajes y recordatorios que le escribieron (server/academia-mensajes.ts)
  ["academia_mensajes", (id) => sql`alumno_id = ${id}`],
  // los correos que le envió la Administración y si no quiere recordatorios (server/correos.ts)
  ["correos_enviados", (id) => sql`user_id = ${id}`],
  ["correos_solos", (id) => sql`user_id = ${id}`],
  ["correos_baja", (id) => sql`user_id = ${id}`],
  // los días en que entró a la web y cuánto tiempo estuvo (server/visitas.ts)
  ["visitas_miembros", (id) => sql`user_id = ${id}`],
  ["visitas_ratos", (id) => sql`user_id = ${id}`],
  // si prueba la aplicación, con qué correo, y cuándo la usó (server/app-movil.ts)
  ["app_probadores", (id) => sql`user_id = ${id}`],
  ["app_usos", (id) => sql`user_id = ${id}`],
  // las notas que la Administración lleva de esta persona (server/admin-miembros.ts)
  ["miembros_notas", (id) => sql`user_id = ${id}`],
  // y cómo llegó al ministerio (la categoría que anotó la Administración o la red de la que vino)
  ["miembros_origen", (id) => sql`user_id = ${id}`],
  ["academia_avisos_materia", (id) => sql`user_id = ${id}`],
  ["academia_ajustes", (id) => sql`user_id = ${id}`],
  ["academia_repaso_preguntas", (id) => sql`user_id = ${id}`],
  // el cuaderno de apuntes (server/cuaderno.ts)
  ["cuaderno_resaltados", (id) => sql`user_id = ${id}`],
  ["cuaderno_notas", (id) => sql`user_id = ${id}`],
  ["bible_highlights", (id) => sql`user_id = ${id}`],
  ["bible_notes", (id) => sql`user_id = ${id}`],
  ["sermon_notes", (id) => sql`user_id = ${id}`],
  ["bible_reading_log", (id) => sql`user_id = ${id}`],
  ["reading_plan_items", (id) => sql`plan_id IN (SELECT id FROM reading_plans WHERE user_id = ${id})`],
  ["reading_plans", (id) => sql`user_id = ${id}`],
  ["club_challenge_members", (id) => sql`user_id = ${id}`],
  ["club_memory_verses", (id) => sql`user_id = ${id}`],
  ["library_resource_likes", (id) => sql`user_id = ${id}`],
  ["game_scores", (id) => sql`user_id = ${id}`],
  ["game_saves", (id) => sql`user_id = ${id}`],
  ["game_scores_week", (id) => sql`user_id = ${id}`],
  ["game_event_cheers", (id) => sql`user_id = ${id} OR event_id IN (SELECT id FROM game_events WHERE user_id = ${id})`],
  ["game_events", (id) => sql`user_id = ${id}`],
  // Jerusalén en línea: primero lo que apunta a los personajes, después los personajes.
  ["game_question_log", (id) => sql`character_id IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_season_merit", (id) => sql`character_id IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_offices", (id) => sql`character_id IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_house_blessings", (id) => sql`visitor_user_id = ${id} OR house_character_id IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_houses", (id) => sql`character_id IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_studies", (id) => sql`character_id IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_barrio_aportes", (id) => sql`character_id IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_barrio_chat", (id) => sql`user_id = ${id} OR character_id IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_barrio_votos", (id) => sql`character_id IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_barrio_juntos", (id) => sql`titular IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_pueblo_dones", (id) => sql`titular IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_barrio_copa_premios", (id) => sql`titular IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_barrio_copa_aportes", (id) => sql`titular IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_sabio_duelos", (id) => sql`a_user = ${id} OR b_user = ${id}`],
  ["game_sabio_noches", (id) => sql`anfitrion_user = ${id} OR jugadores @> jsonb_build_array(jsonb_build_object('u', ${id}::int))`],
  ["game_sabio_partidas", (id) => sql`user_id = ${id} OR character_id IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_sabio_premios_semana", (id) => sql`character_id IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_sabio", (id) => sql`character_id IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_juegos_salas", (id) => sql`${id}::int = ANY(cuentas)`],
  ["game_juegos_jugadores", (id) => sql`titular IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["mesa_vitrina", (id) => sql`user_id = ${id}`],
  ["juego_avance", (id) => sql`user_id = ${id}`],
  ["game_juegos_grupo", (id) => sql`titular IN (SELECT id FROM game_characters WHERE user_id = ${id})`],
  ["game_aprendices", (id) => sql`aprendiz_user = ${id} OR mentor_user = ${id}`],
  ["game_mentores", (id) => sql`user_id = ${id}`],
  ["game_invitaciones", (id) => sql`invitado_user = ${id} OR invitador_user = ${id}`],
  ["game_invitar_codigos", (id) => sql`user_id = ${id}`],
  ["user_blocks", (id) => sql`blocker_id = ${id} OR blocked_id = ${id}`],
  ["game_characters", (id) => sql`user_id = ${id}`],
];

// Lo que se queda (contabilidad e historial), sin el nombre ni las notas de esa persona. Y su lugar a la vista: la página
// del equipo y la iglesia que pastoreaba. Los mensajes de Contacto van por correo: se borran los de su correo, menos el
// pedido de borrar la cuenta, que la Administración todavía tiene que contestar.
const SIN_SU_NOMBRE: Array<[tabla: string, orden: (id: number) => ReturnType<typeof sql>]> = [
  ["tithes", (id) => sql`UPDATE tithes SET donor_name = 'Cuenta eliminada', notes = NULL WHERE user_id = ${id}`],
  ["certificates", (id) => sql`UPDATE certificates SET student_name_override = NULL WHERE user_id = ${id}`],
  // el reporte de un programa es del ministerio: se queda, sin decir quién lo guardó
  ["radio_programas", (id) => sql`UPDATE radio_programas SET quien = 'Cuenta eliminada', user_id = NULL WHERE user_id = ${id}`],
  ["radio_hechos", (id) => sql`UPDATE radio_hechos SET quien = 'Cuenta eliminada', user_id = NULL WHERE user_id = ${id}`],
  ["enrollments", (id) => sql`UPDATE enrollments SET observations = NULL WHERE user_id = ${id}`],
  ["team_members", (id) => sql`UPDATE team_members SET user_id = NULL, is_active = false WHERE user_id = ${id}`],
  ["ministry_churches", (id) => sql`UPDATE ministry_churches SET pastor_user_id = NULL WHERE pastor_user_id = ${id}`],
  // si acompañaba a alguien en la academia como mentor, deja de hacerlo
  ["academia_alumnos", (id) => sql`UPDATE academia_alumnos SET mentor_user_id = NULL WHERE mentor_user_id = ${id}`],
  ["messages", (id) => sql`DELETE FROM messages WHERE subject <> 'cuenta' AND lower(email) = (SELECT lower(email) FROM users WHERE id = ${id})`],
];

/** Borra los datos personales de la cuenta y la deja anónima. Todo o nada (transacción). */
export async function eliminarCuentaPropia(userId: number, hashDeClaveImposible: string): Promise<void> {
  const alias = `eliminada-${userId}-${randomBytes(4).toString("hex")}`;
  // los archivos del almacenamiento S3/R2 que se van con la cuenta: se borran al terminar (fuera de la transacción)
  let externos: string[] = [];
  await db.transaction(async (tx) => {
    // Archivos que subió para sus publicaciones de Comunidad, su foto de perfil y la foto de su carné de la academia
    // (guardados en la base, /files/...): se borran, salvo que otra persona use el mismo archivo.
    const hayArchivos = await tx.execute(sql`SELECT to_regclass('public.stored_files') AS t`);
    if ((hayArchivos as unknown as { rows?: Array<{ t: string | null }> }).rows?.[0]?.t) {
      await tx.execute(sql`
        DELETE FROM stored_files f
        WHERE f.owner_id = ${userId}
          AND (f.folder IN ('comunidad', 'posts', 'avatars', 'chat', 'academia')
               OR EXISTS (SELECT 1 FROM users u WHERE u.id = ${userId} AND u.avatar_url LIKE '/files/' || f.id || '/%'))
          AND NOT EXISTS (
            SELECT 1 FROM member_posts p
            WHERE p.user_id <> ${userId}
              AND (p.file_url LIKE '/files/' || f.id || '/%' OR p.image_url LIKE '/files/' || f.id || '/%')
          )
      `);
    }
    // Los mismos archivos si están en el almacenamiento S3/R2 (con las mismas reglas): se quita su anotación aquí y el
    // archivo se borra al terminar la transacción.
    const hayExternos = await tx.execute(sql`SELECT to_regclass('public.archivos_externos') AS t`);
    if ((hayExternos as unknown as { rows?: Array<{ t: string | null }> }).rows?.[0]?.t) {
      const borrados = await tx.execute(sql`
        DELETE FROM archivos_externos e
        WHERE e.owner_id = ${userId}
          AND (e.folder IN ('comunidad', 'posts', 'avatars', 'chat', 'academia')
               OR EXISTS (SELECT 1 FROM users u WHERE u.id = ${userId} AND u.avatar_url = e.url))
          AND NOT EXISTS (
            SELECT 1 FROM member_posts p
            WHERE p.user_id <> ${userId} AND (p.file_url = e.url OR p.image_url = e.url)
          )
        RETURNING e.clave
      `);
      externos = ((borrados as unknown as { rows?: Array<{ clave: string }> }).rows ?? []).map((r) => String(r.clave));
    }
    // Una base vieja puede no tener alguna tabla todavía: se salta en lugar de fallar.
    const existe = async (tabla: string) =>
      !!((await tx.execute(sql`SELECT to_regclass(${`public.${tabla}`}) AS t`)) as unknown as { rows?: Array<{ t: string | null }> }).rows?.[0]?.t;
    for (const [tabla, condicion] of BORRADOS) {
      if (await existe(tabla)) await tx.execute(sql`DELETE FROM ${sql.raw(`"${tabla}"`)} WHERE ${condicion(userId)}`);
    }
    for (const [tabla, orden] of SIN_SU_NOMBRE) {
      if (await existe(tabla)) await tx.execute(orden(userId));
    }
    await tx.execute(sql`
      UPDATE users SET
        username = ${alias},
        password = ${hashDeClaveImposible},
        display_name = 'Cuenta eliminada',
        bio = NULL, avatar_url = NULL, email = NULL, phone = NULL, cargo = NULL, country = NULL,
        facebook = NULL, instagram = NULL, youtube = NULL, tiktok = NULL, twitter = NULL, website = NULL,
        is_active = false, pendiente_revision = false, desactivada_en = now(), email_verified = false, email_verify_token = NULL, email_verify_expires = NULL,
        email_notify_account_approved = false, email_notify_direct_message = false,
        email_notify_new_course = false, email_notify_event_reminder = false
      WHERE id = ${userId}
    `);
  });
  if (externos.length) await borrarArchivosExternos(externos);
}

const cuantas = (n: number, una: string, varias: string) => (n === 1 ? `1 ${una}` : `${n} ${varias}`);

/** Lo que esa persona tiene en la web, en frases cortas: la Administración lo ve antes de borrar una cuenta con vida. */
export async function loQueTiene(id: number): Promise<string[]> {
  const { rows } = (await db.execute(sql`
    SELECT (SELECT count(*)::int FROM academia_materias WHERE user_id = ${id}) AS materias,
           (SELECT count(*)::int FROM enrollments WHERE user_id = ${id}) AS cursos,
           (SELECT count(*)::int FROM courses WHERE teacher_id = ${id}) AS ensena,
           (SELECT count(*)::int FROM certificates WHERE user_id = ${id}) AS certificados,
           (SELECT count(*)::int FROM member_posts WHERE user_id = ${id}) + (SELECT count(*)::int FROM region_posts WHERE user_id = ${id})
             + (SELECT count(*)::int FROM church_posts WHERE user_id = ${id}) AS publicaciones,
           (SELECT count(*)::int FROM direct_messages WHERE sender_id = ${id} OR receiver_id = ${id}) AS mensajes,
           (SELECT count(*)::int FROM tithes WHERE user_id = ${id}) AS ofrendas
  `)) as unknown as { rows: Array<Record<string, number>> };
  const c = rows[0];
  return [
    c.materias && cuantas(c.materias, "materia de la academia", "materias de la academia"),
    c.cursos && cuantas(c.cursos, "inscripción a un curso", "inscripciones a cursos"),
    c.ensena && cuantas(c.ensena, "curso que enseña", "cursos que enseña"),
    c.certificados && cuantas(c.certificados, "certificado", "certificados"),
    c.publicaciones && cuantas(c.publicaciones, "publicación", "publicaciones"),
    c.mensajes && cuantas(c.mensajes, "mensaje privado", "mensajes privados"),
    c.ofrendas && cuantas(c.ofrendas, "ofrenda anotada", "ofrendas anotadas"),
  ].filter((x): x is string => !!x);
}

/** Borra la cuenta de otra persona: primero lo personal, y luego la fila. Si algo que debe quedar todavía la nombra (una ofrenda, un certificado, un curso que enseñó), la fila se queda, ya anónima. */
export async function eliminarCuentaDeOtro(userId: number, hashDeClaveImposible: string): Promise<void> {
  await eliminarCuentaPropia(userId, hashDeClaveImposible);
  try {
    await db.execute(sql`DELETE FROM users WHERE id = ${userId}`);
  } catch (err) {
    const codigo = (err as { cause?: { code?: string }; code?: string })?.cause?.code ?? (err as { code?: string })?.code;
    if (codigo !== "23503") throw err;
  }
}
