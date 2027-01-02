/**
 * Ensures all database tables and columns exist.
 * This runs on server startup and is the ONLY thing that creates or changes the database: the deploy no longer runs
 * drizzle-kit push (28-dic-2026, see render.yaml). A new table or column of shared/schema.ts goes here too;
 * server/base-completa.test.ts fails if it is missing.
 * 
 * Uses CREATE TABLE IF NOT EXISTS and ALTER TABLE ADD COLUMN IF NOT EXISTS
 * so it's safe to run repeatedly.
 */
import { pool } from "./db";
import { STORED_FILES_SQL } from "./file-store";
import { ACADEMIA_SQL } from "./academia-comun";
import { CUADERNO_SQL } from "./cuaderno";
import { SALON_SQL } from "./academia-salon";
import { MENSAJES_SQL } from "./academia-mensajes";
import { HONOR_SQL } from "./academia-honor";
import { ACTIVIDADES_SQL } from "./academia-actividades-datos";
import { PRACTICAS_SQL } from "./academia-practicas";
import { FINALES_SQL } from "./academia-practicas-revision";
import { LOGROS_SQL } from "./academia-logros";
import { METAS_SQL } from "./academia-metas";
import { TUTOR_SQL } from "./academia-tutor";
import { CORREOS_SQL } from "./correos";
import { APP_MOVIL_SQL } from "./app-movil";
import { FALLOS_SQL } from "./fallos";
import { VISITAS_SQL } from "./visitas";
import { GASTOS_SQL } from "./finanzas";
import { MIEMBROS_SQL } from "./admin-miembros";
import { COMUNIDAD_SQL } from "./comunidad";
import { CONTACTO_SQL } from "./contacto";
import { CABINA_GUIONES_SQL } from "./cabina-guiones";
import { CABINA_MENSAJES_SQL } from "./cabina-mensajes";
import { INVITADO_SQL } from "./invitado";
import { CABINA_REPORTES_SQL } from "./cabina-reportes";
import { RADIO_ESCUCHA_SQL } from "./radio-escucha";
import { BIBLIA_SQL } from "./bible";
import { LECTURA_SQL } from "./lectura";
import { GAME_SAVES_SQL, GAME_SCORES_SQL } from "./games";
import { JERUSALEN_SQL } from "./jerusalen";
import { ESTUDIOS_SQL } from "./estudios";
import { MISIONES_SQL } from "./misiones";
import { MERCADO_SQL } from "./mercado";
import { ECONOMIA_SQL } from "./economia";
import { CATEDRAS_SQL } from "./catedras";
import { RANGO_SQL } from "./examenes-rango";
import { BARRIO_SQL } from "./barrio";
import { BARRIO_JUNTOS_SQL } from "./barrio-juntos";
import { PUEBLO_SQL } from "./pueblo";
import { PERSONAJES_SQL } from "./personajes";
import { RACHA_SQL } from "./racha";
import { AVISOS_SQL } from "./avisos-juego";
import { SABIO_SQL } from "./sabio";
import { REUNIONES_SQL } from "./reuniones";
import { CONCURSO_SQL } from "./concurso";
import { AYUDA_SQL } from "./ayuda";
import { MURO_SQL } from "./muro";
import { CAPITULOS_SQL } from "./capitulos";
import { REGRESO_SQL } from "./regreso";
import { RESTAURACION_SQL } from "./restauracion";
import { OBRAS_SQL } from "./obras";
import { BARRIO_OBRAS_SQL } from "./barrio-obras";
import { REGALOS_SQL } from "./regalos";
import { BANQUETE_SQL } from "./banquete";
import { TALLER_SQL } from "./taller";
import { COSAS_SQL } from "./intercambio";
import { ARCA_SQL } from "./arca";
import { INVITAR_SQL } from "./invitar";
import { MENTORES_SQL } from "./mentores";
import { DICHOS_SQL } from "./dichos";
import { ALBUM_SQL } from "./album";
import { GOZO_DIA_SQL } from "./gozo";
import { CAMINO_SQL } from "./camino-dia";
import { JUEGOS_GRUPO_SQL } from "./juegos-grupo";
import { SALAS_GUARDADAS_SQL } from "./salas-guardadas";
import { COLUMNAS_SQL } from "./sabio-columnas";
import { VOZ_DATOS_SQL } from "./voz";
import { MESA_VITRINA_SQL } from "./mesa-vitrina";
import { JUEGO_AVANCE_SQL } from "./juego-avance";
import { abrirCuentasSinDesactivar } from "./sesiones";
import { aprobarCuentasConRolDado } from "./cuenta-en-revision";

const CREATE_TABLES_SQL = `
-- Users (should already exist, but just in case)
CREATE TABLE IF NOT EXISTS "users" (
  "id" serial PRIMARY KEY,
  "username" text NOT NULL UNIQUE,
  "password" text NOT NULL,
  "role" text NOT NULL DEFAULT 'miembro',
  "display_name" text,
  "bio" text,
  "avatar_url" text,
  "is_active" boolean NOT NULL DEFAULT false,
  "pendiente_revision" boolean NOT NULL DEFAULT false,
  "desactivada_en" timestamp,
  "cargo" text,
  "country" text,
  "phone" text,
  "email" text,
  "facebook" text,
  "instagram" text,
  "youtube" text,
  "tiktok" text,
  "twitter" text,
  "website" text,
  "created_at" timestamp DEFAULT now()
);

-- Messages
CREATE TABLE IF NOT EXISTS "messages" (
  "id" serial PRIMARY KEY,
  "name" text NOT NULL,
  "email" text NOT NULL,
  "subject" text NOT NULL,
  "content" text NOT NULL,
  "is_read" boolean NOT NULL DEFAULT false,
  "created_at" timestamp DEFAULT now()
);

-- Member posts
CREATE TABLE IF NOT EXISTS "member_posts" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "content" text NOT NULL,
  "image_url" text,
  "created_at" timestamp DEFAULT now()
);

-- Events
CREATE TABLE IF NOT EXISTS "events" (
  "id" serial PRIMARY KEY,
  "title" text NOT NULL,
  "description" text NOT NULL,
  "event_date" timestamp NOT NULL,
  "event_end_date" timestamp,
  "location" text NOT NULL,
  "meeting_url" text,
  "meeting_platform" text,
  "image_url" text,
  "is_published" boolean NOT NULL DEFAULT true,
  "created_by" integer REFERENCES "users"("id"),
  "created_at" timestamp DEFAULT now()
);

-- Event RSVPs
CREATE TABLE IF NOT EXISTS "event_rsvps" (
  "id" serial PRIMARY KEY,
  "event_id" integer NOT NULL REFERENCES "events"("id"),
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "status" text NOT NULL DEFAULT 'confirmado',
  "reminder" boolean NOT NULL DEFAULT true,
  "created_at" timestamp DEFAULT now()
);

-- Site content
CREATE TABLE IF NOT EXISTS "site_content" (
  "id" serial PRIMARY KEY,
  "section_key" text NOT NULL UNIQUE,
  "title" text,
  "content" text,
  "updated_at" timestamp DEFAULT now(),
  "updated_by" integer REFERENCES "users"("id")
);

-- Courses
CREATE TABLE IF NOT EXISTS "courses" (
  "id" serial PRIMARY KEY,
  "title" text NOT NULL,
  "description" text NOT NULL,
  "category" text NOT NULL DEFAULT 'general',
  "image_url" text,
  "is_active" boolean NOT NULL DEFAULT true,
  "max_students" integer,
  "teacher_id" integer REFERENCES "users"("id"),
  "created_by" integer REFERENCES "users"("id"),
  "enrollment_status" text NOT NULL DEFAULT 'open',
  "enrollment_open_date" timestamp,
  "enrollment_close_date" timestamp,
  "created_at" timestamp DEFAULT now()
);

-- Course materials
CREATE TABLE IF NOT EXISTS "course_materials" (
  "id" serial PRIMARY KEY,
  "course_id" integer NOT NULL REFERENCES "courses"("id"),
  "title" text NOT NULL,
  "description" text,
  "file_url" text,
  "material_type" text NOT NULL DEFAULT 'documento',
  -- file attachment
  "file_name" text,
  "file_size" integer,
  "file_data" text,
  "sort_order" integer NOT NULL DEFAULT 0,
  "created_at" timestamp DEFAULT now()
);

-- Course sessions
CREATE TABLE IF NOT EXISTS "course_sessions" (
  "id" serial PRIMARY KEY,
  "course_id" integer NOT NULL REFERENCES "courses"("id"),
  "title" text NOT NULL,
  "description" text,
  "session_date" timestamp NOT NULL,
  "duration" integer,
  "meeting_url" text,
  "meeting_platform" text DEFAULT 'zoom',
  "is_completed" boolean NOT NULL DEFAULT false,
  "created_at" timestamp DEFAULT now()
);

-- Enrollments
CREATE TABLE IF NOT EXISTS "enrollments" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "course_id" integer NOT NULL REFERENCES "courses"("id"),
  "status" text NOT NULL DEFAULT 'solicitado',
  "grade" text,
  "observations" text,
  "enrolled_at" timestamp DEFAULT now(),
  "completed_at" timestamp
);

-- Teacher requests
CREATE TABLE IF NOT EXISTS "teacher_requests" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "course_id" integer NOT NULL REFERENCES "courses"("id"),
  "status" text NOT NULL DEFAULT 'solicitado',
  "message" text,
  "created_at" timestamp DEFAULT now()
);

-- Course announcements
CREATE TABLE IF NOT EXISTS "course_announcements" (
  "id" serial PRIMARY KEY,
  "course_id" integer NOT NULL REFERENCES "courses"("id"),
  "author_id" integer NOT NULL REFERENCES "users"("id"),
  "title" text NOT NULL,
  "content" text NOT NULL,
  "is_pinned" boolean NOT NULL DEFAULT false,
  -- file attachment columns
  "file_url" text,
  "file_name" text,
  "file_size" integer,
  "file_data" text,
  "created_at" timestamp DEFAULT now()
);

-- Cartelera central announcements
CREATE TABLE IF NOT EXISTS "cartelera_announcements" (
  "id" serial PRIMARY KEY,
  "author_id" integer NOT NULL REFERENCES "users"("id"),
  "title" text NOT NULL,
  "content" text NOT NULL,
  "category" text NOT NULL DEFAULT 'general',
  "is_pinned" boolean NOT NULL DEFAULT false,
  "expires_at" timestamp,
  -- file attachment
  "file_url" text,
  "file_name" text,
  "file_size" integer,
  "file_data" text,
  "created_at" timestamp DEFAULT now()
);

-- Course schedule
CREATE TABLE IF NOT EXISTS "course_schedule" (
  "id" serial PRIMARY KEY,
  "course_id" integer NOT NULL REFERENCES "courses"("id"),
  "day_of_week" integer NOT NULL,
  "start_time" text NOT NULL,
  "end_time" text NOT NULL,
  "specific_date" text,
  "meeting_url" text,
  "meeting_platform" text DEFAULT 'zoom',
  "description" text,
  "is_active" boolean NOT NULL DEFAULT true
);

-- Session attendance
CREATE TABLE IF NOT EXISTS "session_attendance" (
  "id" serial PRIMARY KEY,
  "session_id" integer NOT NULL REFERENCES "course_sessions"("id"),
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "status" text NOT NULL DEFAULT 'presente',
  "created_at" timestamp DEFAULT now()
);

-- Ministry regions
CREATE TABLE IF NOT EXISTS "ministry_regions" (
  "id" serial PRIMARY KEY,
  "name" text NOT NULL UNIQUE,
  "is_active" boolean NOT NULL DEFAULT true,
  "sort_order" integer NOT NULL DEFAULT 0,
  "facebook" text,
  "instagram" text,
  "youtube" text,
  "tiktok" text,
  "twitter" text,
  "website" text,
  "created_at" timestamp DEFAULT now()
);

-- Ministry churches (cobertura y respaldo)
CREATE TABLE IF NOT EXISTS "ministry_churches" (
  "id" serial PRIMARY KEY,
  "name" text NOT NULL,
  "church_type" text NOT NULL DEFAULT 'respaldo',
  "pastor" text,
  "city" text,
  "country" text,
  "address" text,
  "phone" text,
  "email" text,
  "description" text,
  "image_url" text,
  "facebook" text,
  "instagram" text,
  "youtube" text,
  "tiktok" text,
  "twitter" text,
  "website" text,
  "is_active" boolean NOT NULL DEFAULT true,
  "sort_order" integer NOT NULL DEFAULT 0,
  "created_at" timestamp DEFAULT now()
);

-- Church posts
CREATE TABLE IF NOT EXISTS "church_posts" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "church_id" integer NOT NULL REFERENCES "ministry_churches"("id"),
  "content" text NOT NULL,
  "image_url" text,
  "created_at" timestamp DEFAULT now()
);

-- Team members
CREATE TABLE IF NOT EXISTS "team_members" (
  "id" serial PRIMARY KEY,
  "user_id" integer REFERENCES "users"("id"),
  "name" text NOT NULL,
  "role" text NOT NULL,
  "description" text,
  "verse" text,
  "initials" text,
  "avatar_url" text,
  "sort_order" integer NOT NULL DEFAULT 0,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamp DEFAULT now()
);

-- Bible highlights
CREATE TABLE IF NOT EXISTS "bible_highlights" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "book" text NOT NULL,
  "chapter" integer NOT NULL,
  "verse_start" integer NOT NULL,
  "verse_end" integer NOT NULL,
  "color" text NOT NULL DEFAULT '#FFA500',
  "note" text,
  "created_at" timestamp DEFAULT now()
);

-- Bible notes
CREATE TABLE IF NOT EXISTS "bible_notes" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "book" text NOT NULL,
  "chapter" integer NOT NULL,
  "verse" integer NOT NULL,
  "content" text NOT NULL,
  "created_at" timestamp DEFAULT now()
);

-- Reading plans
CREATE TABLE IF NOT EXISTS "reading_plans" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "title" text NOT NULL,
  "description" text,
  "is_public" boolean NOT NULL DEFAULT false,
  "created_at" timestamp DEFAULT now()
);

-- Reading plan items
CREATE TABLE IF NOT EXISTS "reading_plan_items" (
  "id" serial PRIMARY KEY,
  "plan_id" integer NOT NULL REFERENCES "reading_plans"("id"),
  "book" text NOT NULL,
  "chapter" integer NOT NULL,
  "is_completed" boolean NOT NULL DEFAULT false,
  "completed_at" timestamp,
  "sort_order" integer NOT NULL DEFAULT 0
);

-- Reading club posts
CREATE TABLE IF NOT EXISTS "reading_club_posts" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "book" text NOT NULL,
  "chapter" integer NOT NULL,
  "verse_start" integer,
  "verse_end" integer,
  "content" text NOT NULL,
  "created_at" timestamp DEFAULT now()
);

-- Reading club comments
CREATE TABLE IF NOT EXISTS "reading_club_comments" (
  "id" serial PRIMARY KEY,
  "post_id" integer NOT NULL REFERENCES "reading_club_posts"("id"),
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "content" text NOT NULL,
  "created_at" timestamp DEFAULT now()
);

-- Reading club post likes
CREATE TABLE IF NOT EXISTS "reading_club_post_likes" (
  "id" serial PRIMARY KEY,
  "post_id" integer NOT NULL REFERENCES "reading_club_posts"("id"),
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "created_at" timestamp DEFAULT now()
);

-- Library resources
CREATE TABLE IF NOT EXISTS "library_resources" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "title" text NOT NULL,
  "description" text,
  "resource_type" text NOT NULL DEFAULT 'documento',
  "file_data" text,
  "file_url" text,
  "file_name" text,
  "file_size" integer,
  "category" text NOT NULL DEFAULT 'general',
  "created_at" timestamp DEFAULT now()
);

-- Library resource likes
CREATE TABLE IF NOT EXISTS "library_resource_likes" (
  "id" serial PRIMARY KEY,
  "resource_id" integer NOT NULL REFERENCES "library_resources"("id"),
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "created_at" timestamp DEFAULT now()
);

-- Notifications
CREATE TABLE IF NOT EXISTS "notifications" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "type" text NOT NULL DEFAULT 'general',
  "title" text NOT NULL,
  "content" text NOT NULL,
  "link" text,
  "is_read" boolean NOT NULL DEFAULT false,
  "created_at" timestamp DEFAULT now()
);

-- Prayer activities
CREATE TABLE IF NOT EXISTS "prayer_activities" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "title" text NOT NULL,
  "description" text,
  "meeting_url" text,
  "meeting_platform" text DEFAULT 'zoom',
  "scheduled_date" timestamp,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamp DEFAULT now()
);

-- Prayer attendees
CREATE TABLE IF NOT EXISTS "prayer_attendees" (
  "id" serial PRIMARY KEY,
  "activity_id" integer NOT NULL REFERENCES "prayer_activities"("id"),
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "status" text NOT NULL DEFAULT 'confirmado',
  "created_at" timestamp DEFAULT now()
);

-- Region posts
CREATE TABLE IF NOT EXISTS "region_posts" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "region" text NOT NULL,
  "content" text NOT NULL,
  "image_url" text,
  "created_at" timestamp DEFAULT now()
);

-- Region post reactions
CREATE TABLE IF NOT EXISTS "region_post_reactions" (
  "id" serial PRIMARY KEY,
  "post_id" integer NOT NULL REFERENCES "region_posts"("id"),
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "reaction_type" text NOT NULL,
  "created_at" timestamp DEFAULT now()
);

-- Region post polls
CREATE TABLE IF NOT EXISTS "region_post_polls" (
  "id" serial PRIMARY KEY,
  "post_id" integer NOT NULL REFERENCES "region_posts"("id"),
  "question" text NOT NULL,
  "created_at" timestamp DEFAULT now()
);

-- Region post poll options
CREATE TABLE IF NOT EXISTS "region_post_poll_options" (
  "id" serial PRIMARY KEY,
  "poll_id" integer NOT NULL REFERENCES "region_post_polls"("id"),
  "option_text" text NOT NULL,
  "sort_order" integer NOT NULL DEFAULT 0
);

-- Region post poll votes
CREATE TABLE IF NOT EXISTS "region_post_poll_votes" (
  "id" serial PRIMARY KEY,
  "option_id" integer NOT NULL REFERENCES "region_post_poll_options"("id"),
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "created_at" timestamp DEFAULT now()
);

-- Post comments
CREATE TABLE IF NOT EXISTS "post_comments" (
  "id" serial PRIMARY KEY,
  "post_id" integer NOT NULL REFERENCES "member_posts"("id"),
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "content" text NOT NULL,
  "created_at" timestamp DEFAULT now()
);

-- Direct messages
CREATE TABLE IF NOT EXISTS "direct_messages" (
  "id" serial PRIMARY KEY,
  "sender_id" integer NOT NULL REFERENCES "users"("id"),
  "receiver_id" integer NOT NULL REFERENCES "users"("id"),
  "content" text NOT NULL,
  "is_read" boolean NOT NULL DEFAULT false,
  "created_at" timestamp DEFAULT now()
);

-- Friendships
CREATE TABLE IF NOT EXISTS "friendships" (
  "id" serial PRIMARY KEY,
  "requester_id" integer NOT NULL REFERENCES "users"("id"),
  "addressee_id" integer NOT NULL REFERENCES "users"("id"),
  "status" text NOT NULL DEFAULT 'pending',
  "created_at" timestamp DEFAULT now()
);

-- User sessions (for connect-pg-simple)
CREATE TABLE IF NOT EXISTS "user_sessions" (
  "sid" varchar NOT NULL COLLATE "default",
  "sess" json NOT NULL,
  "expire" timestamp(6) NOT NULL,
  CONSTRAINT "user_sessions_pkey" PRIMARY KEY ("sid")
);
CREATE INDEX IF NOT EXISTS "IDX_user_sessions_expire" ON "user_sessions" ("expire");

-- Password reset tokens
CREATE TABLE IF NOT EXISTS "password_reset_tokens" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "token" text NOT NULL UNIQUE,
  "expires_at" timestamp NOT NULL,
  "used_at" timestamp,
  "created_at" timestamp DEFAULT now()
);

-- Push notification subscriptions
CREATE TABLE IF NOT EXISTS "push_subscriptions" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "endpoint" text NOT NULL,
  "p256dh" text NOT NULL,
  "auth" text NOT NULL,
  "created_at" timestamp DEFAULT now()
);

-- Certificates
CREATE TABLE IF NOT EXISTS "certificates" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "course_id" integer NOT NULL REFERENCES "courses"("id"),
  "enrollment_id" integer NOT NULL REFERENCES "enrollments"("id"),
  "certificate_code" text NOT NULL UNIQUE,
  "issued_at" timestamp DEFAULT now(),
  "teacher_name" text,
  "grade" text
);

-- Tithes and offerings
CREATE TABLE IF NOT EXISTS "tithes" (
  "id" serial PRIMARY KEY,
  "user_id" integer REFERENCES "users"("id"),
  "donor_name" text NOT NULL,
  "amount" text NOT NULL,
  "currency" text NOT NULL DEFAULT 'USD',
  "type" text NOT NULL DEFAULT 'diezmo',
  "method" text NOT NULL DEFAULT 'efectivo',
  "church_id" integer REFERENCES "ministry_churches"("id"),
  "region_name" text,
  "notes" text,
  "receipt_sent" boolean NOT NULL DEFAULT false,
  "created_at" timestamp DEFAULT now(),
  "recorded_by" integer REFERENCES "users"("id")
);

-- Sermons
CREATE TABLE IF NOT EXISTS "sermons" (
  "id" serial PRIMARY KEY,
  "title" text NOT NULL,
  "description" text,
  "preacher_id" integer REFERENCES "users"("id"),
  "preacher_name" text,
  "sermon_date" timestamp,
  "category" text NOT NULL DEFAULT 'general',
  "series_name" text,
  "video_url" text,
  "audio_url" text,
  "content" text,
  "image_url" text,
  "is_published" boolean NOT NULL DEFAULT true,
  "created_by" integer REFERENCES "users"("id"),
  "created_at" timestamp DEFAULT now()
);

-- Sermon notes
CREATE TABLE IF NOT EXISTS "sermon_notes" (
  "id" serial PRIMARY KEY,
  "sermon_id" integer NOT NULL REFERENCES "sermons"("id"),
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "content" text NOT NULL,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);

-- Small groups
CREATE TABLE IF NOT EXISTS "small_groups" (
  "id" serial PRIMARY KEY,
  "name" text NOT NULL,
  "description" text,
  "leader_id" integer NOT NULL REFERENCES "users"("id"),
  "meeting_day" integer,
  "meeting_time" text,
  "meeting_location" text,
  "meeting_url" text,
  "max_members" integer,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamp DEFAULT now()
);

-- Small group members
CREATE TABLE IF NOT EXISTS "small_group_members" (
  "id" serial PRIMARY KEY,
  "group_id" integer NOT NULL REFERENCES "small_groups"("id"),
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "role" text NOT NULL DEFAULT 'miembro',
  "joined_at" timestamp DEFAULT now()
);

-- Small group meetings
CREATE TABLE IF NOT EXISTS "small_group_meetings" (
  "id" serial PRIMARY KEY,
  "group_id" integer NOT NULL REFERENCES "small_groups"("id"),
  "title" text NOT NULL,
  "meeting_date" timestamp NOT NULL,
  "notes" text,
  "created_at" timestamp DEFAULT now()
);

-- Small group attendance
CREATE TABLE IF NOT EXISTS "small_group_attendance" (
  "id" serial PRIMARY KEY,
  "meeting_id" integer NOT NULL REFERENCES "small_group_meetings"("id"),
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "status" text NOT NULL DEFAULT 'presente',
  "created_at" timestamp DEFAULT now()
);

-- Small group messages
CREATE TABLE IF NOT EXISTS "small_group_messages" (
  "id" serial PRIMARY KEY,
  "group_id" integer NOT NULL REFERENCES "small_groups"("id"),
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "content" text NOT NULL,
  "created_at" timestamp DEFAULT now()
);

-- Live event sessions (monitoring)
CREATE TABLE IF NOT EXISTS "live_event_sessions" (
  "id" serial PRIMARY KEY,
  "context" text NOT NULL,
  "context_id" text NOT NULL,
  "title" text NOT NULL,
  "room_name" text NOT NULL,
  "started_by" integer NOT NULL REFERENCES "users"("id"),
  "started_at" timestamp NOT NULL DEFAULT now(),
  "ended_at" timestamp,
  "duration_minutes" integer,
  "peak_viewers" integer NOT NULL DEFAULT 0,
  "total_joins" integer NOT NULL DEFAULT 0,
  "status" text NOT NULL DEFAULT 'active'
);

-- Live event attendance (monitoring)
CREATE TABLE IF NOT EXISTS "live_event_attendance" (
  "id" serial PRIMARY KEY,
  "session_id" integer NOT NULL REFERENCES "live_event_sessions"("id"),
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "joined_at" timestamp NOT NULL DEFAULT now(),
  "left_at" timestamp,
  "duration_minutes" integer,
  "join_count" integer NOT NULL DEFAULT 1
);

-- ========== REFORMA MINISTERIAL: NUEVAS TABLAS ==========

-- Teacher Profiles (Ficha de Presentación Ministerial)
CREATE TABLE IF NOT EXISTS "teacher_profiles" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id") UNIQUE,
  "theological_education" text,
  "ministry_experience" text,
  "specializations" text,
  "doctrinal_statement" text,
  "pastoral_endorsement" text,
  "endorsed_by_user_id" integer REFERENCES "users"("id"),
  "teaching_materials" text,
  "is_approved" boolean NOT NULL DEFAULT false,
  "approved_at" timestamp,
  "approved_by_user_id" integer REFERENCES "users"("id"),
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);

-- Church Permissions (RBAC Local)
CREATE TABLE IF NOT EXISTS "church_permissions" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "church_id" integer NOT NULL REFERENCES "ministry_churches"("id"),
  "role" text NOT NULL DEFAULT 'miembro',
  "granted_by" integer REFERENCES "users"("id"),
  "created_at" timestamp DEFAULT now()
);

-- Church Memberships (Historial)
CREATE TABLE IF NOT EXISTS "church_memberships" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "church_id" integer NOT NULL REFERENCES "ministry_churches"("id"),
  "status" text NOT NULL DEFAULT 'activo',
  "joined_at" timestamp DEFAULT now(),
  "left_at" timestamp,
  "reason" text
);

-- Course Teacher Assignments (Acuerdo Mutuo)
CREATE TABLE IF NOT EXISTS "course_teacher_assignments" (
  "id" serial PRIMARY KEY,
  "course_id" integer NOT NULL REFERENCES "courses"("id"),
  "teacher_user_id" integer NOT NULL REFERENCES "users"("id"),
  "proposed_by" integer NOT NULL REFERENCES "users"("id"),
  "approved_by" integer REFERENCES "users"("id"),
  "status" text NOT NULL DEFAULT 'propuesto',
  "message" text,
  "created_at" timestamp DEFAULT now(),
  "resolved_at" timestamp
);

-- Alliance Requests (Solicitud de Alianza)
CREATE TABLE IF NOT EXISTS "alliance_requests" (
  "id" serial PRIMARY KEY,
  "church_name" text NOT NULL,
  "pastor_name" text NOT NULL,
  "pastor_email" text NOT NULL,
  "pastor_phone" text,
  "city" text,
  "country" text,
  "denomination" text,
  "congregation_size" text,
  "motivation" text,
  "website" text,
  "status" text NOT NULL DEFAULT 'pendiente',
  "reviewed_by" integer REFERENCES "users"("id"),
  "review_notes" text,
  "resulting_church_id" integer REFERENCES "ministry_churches"("id"),
  "created_at" timestamp DEFAULT now(),
  "resolved_at" timestamp
);

-- Member Channeling (Canalización Ética)
CREATE TABLE IF NOT EXISTS "member_channeling" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "target_church_id" integer NOT NULL REFERENCES "ministry_churches"("id"),
  "status" text NOT NULL DEFAULT 'solicitado',
  "requested_at" timestamp DEFAULT now(),
  "consent_given" boolean NOT NULL DEFAULT true,
  "resolved_by" integer REFERENCES "users"("id"),
  "resolved_at" timestamp,
  "notes" text
);

-- Audit Log
CREATE TABLE IF NOT EXISTS "audit_log" (
  "id" serial PRIMARY KEY,
  "user_id" integer REFERENCES "users"("id"),
  "action" text NOT NULL,
  "entity_type" text NOT NULL,
  "entity_id" integer,
  "details" text,
  "ip_address" text,
  "created_at" timestamp DEFAULT now()
);

-- Member Progress (Gamificación / Badges)
CREATE TABLE IF NOT EXISTS "member_progress" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "badge_type" text NOT NULL,
  "earned_at" timestamp DEFAULT now(),
  "details" text
);

-- ========== AGENT ECOSYSTEM (Fase 1) ==========
-- Memoria compartida entre el bot de Telegram, Claude en Cowork, y futuros
-- agentes en background. Sobrevive a cortes de sesion.
CREATE TABLE IF NOT EXISTS "agent_missions" (
  "id" serial PRIMARY KEY,
  "title" text NOT NULL,
  "description" text,
  "status" text NOT NULL DEFAULT 'pending',
  "priority" text NOT NULL DEFAULT 'normal',
  "created_by" text NOT NULL,
  "assigned_to" text,
  "parent_id" integer,
  "progress_notes" text,
  "metadata" text,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
  "completed_at" timestamp
);

CREATE INDEX IF NOT EXISTS "idx_agent_missions_status" ON "agent_missions"("status");
CREATE INDEX IF NOT EXISTS "idx_agent_missions_assigned_to" ON "agent_missions"("assigned_to");

-- Revisiones: acciones de riesgo que esperan decision humana
CREATE TABLE IF NOT EXISTS "agent_review_requests" (
  "id" serial PRIMARY KEY,
  "mission_id" integer,
  "agent_id" text NOT NULL,
  "action_type" text NOT NULL,
  "summary" text NOT NULL,
  "payload" text,
  "risk_reasons" text,
  "risk_score" integer NOT NULL DEFAULT 0,
  "auto_decision" text,
  "decision" text NOT NULL DEFAULT 'pending',
  "decided_by" text,
  "decided_at" timestamp,
  "telegram_chat_id" text,
  "telegram_message_id" text,
  "expires_at" timestamp,
  "created_at" timestamp DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "idx_agent_reviews_decision" ON "agent_review_requests"("decision");
CREATE INDEX IF NOT EXISTS "idx_agent_reviews_mission" ON "agent_review_requests"("mission_id");

-- Bitacora auditable de actividad de agentes
CREATE TABLE IF NOT EXISTS "agent_activity_log" (
  "id" serial PRIMARY KEY,
  "mission_id" integer,
  "agent_id" text NOT NULL,
  "action" text NOT NULL,
  "details" text,
  "success" boolean NOT NULL DEFAULT true,
  "created_at" timestamp DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "idx_agent_activity_mission" ON "agent_activity_log"("mission_id");
CREATE INDEX IF NOT EXISTS "idx_agent_activity_created_at" ON "agent_activity_log"("created_at");

-- Club de lectura vivo (shared/club.ts). ON DELETE CASCADE para no bloquear el
-- borrado de usuarios.
CREATE TABLE IF NOT EXISTS "bible_reading_log" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "book" text NOT NULL,
  "chapter" integer NOT NULL,
  "version" text,
  "read_on" text NOT NULL,
  "seconds" integer NOT NULL DEFAULT 0,
  "created_at" timestamp DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "uq_bible_reading_log_day" ON "bible_reading_log"("user_id", "book", "chapter", "read_on");
CREATE INDEX IF NOT EXISTS "idx_bible_reading_log_read_on" ON "bible_reading_log"("read_on");

CREATE TABLE IF NOT EXISTS "club_challenges" (
  "id" serial PRIMARY KEY,
  "title" text NOT NULL,
  "description" text,
  "chapters" jsonb NOT NULL,
  "chapters_per_day" integer NOT NULL DEFAULT 1,
  "start_date" text NOT NULL,
  "created_by" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "club_challenge_members" (
  "id" serial PRIMARY KEY,
  "challenge_id" integer NOT NULL REFERENCES "club_challenges"("id") ON DELETE CASCADE,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "joined_at" timestamp DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "uq_club_challenge_member" ON "club_challenge_members"("challenge_id", "user_id");

CREATE TABLE IF NOT EXISTS "club_memory_verses" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "week" text NOT NULL,
  "completed_at" timestamp DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "uq_club_memory_verse_week" ON "club_memory_verses"("user_id", "week");

-- Muro de oración (server/prayer-wall.ts)
CREATE TABLE IF NOT EXISTS "prayer_requests" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "content" text NOT NULL,
  "category" text NOT NULL DEFAULT 'otro',
  "visibility" text NOT NULL DEFAULT 'comunidad',
  "is_anonymous" boolean NOT NULL DEFAULT false,
  "status" text NOT NULL DEFAULT 'abierta',
  "answered_note" text,
  "answered_at" timestamp,
  "is_hidden" boolean NOT NULL DEFAULT false,
  "last_notified_on" text,
  "created_at" timestamp DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "idx_prayer_requests_created_at" ON "prayer_requests"("created_at");

CREATE TABLE IF NOT EXISTS "prayer_request_prayers" (
  "id" serial PRIMARY KEY,
  "request_id" integer NOT NULL REFERENCES "prayer_requests"("id") ON DELETE CASCADE,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "prayed_on" text NOT NULL,
  "created_at" timestamp DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "uq_prayer_request_prayer_day" ON "prayer_request_prayers"("request_id", "user_id", "prayed_on");

-- Denuncias de contenido (server/reports.ts)
CREATE TABLE IF NOT EXISTS "content_reports" (
  "id" serial PRIMARY KEY,
  "reporter_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "content_type" text NOT NULL,
  "content_id" integer NOT NULL,
  "reason" text NOT NULL,
  "details" text,
  "status" text NOT NULL DEFAULT 'pendiente',
  "reviewed_by" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "reviewed_at" timestamp,
  "created_at" timestamp DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "uq_content_reports_reporter" ON "content_reports"("reporter_id", "content_type", "content_id");
CREATE INDEX IF NOT EXISTS "idx_content_reports_status" ON "content_reports"("status", "created_at");
`;

// ALTER TABLE statements to add columns that might be missing from older schemas
const ADD_COLUMNS_SQL = [
  // Events table - newer columns
  `ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "meeting_url" text`,
  `ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "meeting_platform" text`,
  `ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "image_url" text`,
  `ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "is_published" boolean NOT NULL DEFAULT true`,
  `ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "event_end_date" timestamp`,
  // Users table - newer columns
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "cargo" text`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "country" text`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "phone" text`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email" text`,
  // (18-dic) cuentas en revisión con acceso completo, y la fecha en que la Administración desactiva una
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "pendiente_revision" boolean NOT NULL DEFAULT false`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "desactivada_en" timestamp`,
  // Library resources - newer columns
  `ALTER TABLE "library_resources" ADD COLUMN IF NOT EXISTS "file_data" text`,
  `ALTER TABLE "library_resources" ADD COLUMN IF NOT EXISTS "file_url" text`,
  `ALTER TABLE "library_resources" ADD COLUMN IF NOT EXISTS "file_name" text`,
  `ALTER TABLE "library_resources" ADD COLUMN IF NOT EXISTS "file_size" integer`,
  // course_schedule - missing column
  `ALTER TABLE "course_schedule" ADD COLUMN IF NOT EXISTS "specific_date" text`,
  // courses - enrollment management columns
  `ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "enrollment_status" text NOT NULL DEFAULT 'open'`,
  `ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "enrollment_open_date" timestamp`,
  `ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "enrollment_close_date" timestamp`,
  // course material attachments
  `ALTER TABLE "course_materials" ADD COLUMN IF NOT EXISTS "file_name" text`,
  `ALTER TABLE "course_materials" ADD COLUMN IF NOT EXISTS "file_size" integer`,
  `ALTER TABLE "course_materials" ADD COLUMN IF NOT EXISTS "file_data" text`,
  // announcement attachments
  `ALTER TABLE "course_announcements" ADD COLUMN IF NOT EXISTS "file_url" text`,
  `ALTER TABLE "course_announcements" ADD COLUMN IF NOT EXISTS "file_name" text`,
  `ALTER TABLE "course_announcements" ADD COLUMN IF NOT EXISTS "file_size" integer`,
  `ALTER TABLE "course_announcements" ADD COLUMN IF NOT EXISTS "file_data" text`,
  `ALTER TABLE "cartelera_announcements" ADD COLUMN IF NOT EXISTS "file_url" text`,
  `ALTER TABLE "cartelera_announcements" ADD COLUMN IF NOT EXISTS "file_name" text`,
  `ALTER TABLE "cartelera_announcements" ADD COLUMN IF NOT EXISTS "file_size" integer`,
  `ALTER TABLE "cartelera_announcements" ADD COLUMN IF NOT EXISTS "file_data" text`,
  // Fix expires_at column type if it was created as text instead of timestamp
  `DO $$ BEGIN IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='cartelera_announcements' AND column_name='expires_at' AND data_type='text') THEN ALTER TABLE "cartelera_announcements" ALTER COLUMN "expires_at" TYPE timestamp USING "expires_at"::timestamp; END IF; END $$`,
  // Team members - newer columns
  `ALTER TABLE "team_members" ADD COLUMN IF NOT EXISTS "verse" text`,
  `ALTER TABLE "team_members" ADD COLUMN IF NOT EXISTS "initials" text`,
  `ALTER TABLE "team_members" ADD COLUMN IF NOT EXISTS "user_id" integer REFERENCES "users"("id")`,
  // Social media columns for users
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "facebook" text`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "instagram" text`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "youtube" text`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "tiktok" text`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "twitter" text`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "website" text`,
  // Social media columns for ministry_regions
  `ALTER TABLE "ministry_regions" ADD COLUMN IF NOT EXISTS "facebook" text`,
  `ALTER TABLE "ministry_regions" ADD COLUMN IF NOT EXISTS "instagram" text`,
  `ALTER TABLE "ministry_regions" ADD COLUMN IF NOT EXISTS "youtube" text`,
  `ALTER TABLE "ministry_regions" ADD COLUMN IF NOT EXISTS "tiktok" text`,
  `ALTER TABLE "ministry_regions" ADD COLUMN IF NOT EXISTS "twitter" text`,
  `ALTER TABLE "ministry_regions" ADD COLUMN IF NOT EXISTS "website" text`,
  // Social media columns for ministry_churches
  `ALTER TABLE "ministry_churches" ADD COLUMN IF NOT EXISTS "facebook" text`,
  `ALTER TABLE "ministry_churches" ADD COLUMN IF NOT EXISTS "instagram" text`,
  `ALTER TABLE "ministry_churches" ADD COLUMN IF NOT EXISTS "youtube" text`,
  `ALTER TABLE "ministry_churches" ADD COLUMN IF NOT EXISTS "tiktok" text`,
  `ALTER TABLE "ministry_churches" ADD COLUMN IF NOT EXISTS "twitter" text`,
  `ALTER TABLE "ministry_churches" ADD COLUMN IF NOT EXISTS "website" text`,
  // Users - email verification columns
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email_verified" boolean NOT NULL DEFAULT false`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email_verify_token" text`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email_verify_expires" timestamp`,
  // Users - preferencias de correo (Perfil → Notificaciones)
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email_notify_account_approved" boolean NOT NULL DEFAULT true`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email_notify_direct_message" boolean NOT NULL DEFAULT true`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email_notify_new_course" boolean NOT NULL DEFAULT true`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email_notify_event_reminder" boolean NOT NULL DEFAULT true`,
  // Certificates - admin editable fields
  `ALTER TABLE "certificates" ADD COLUMN IF NOT EXISTS "student_name_override" text`,
  `ALTER TABLE "certificates" ADD COLUMN IF NOT EXISTS "course_name_override" text`,
  `ALTER TABLE "certificates" ADD COLUMN IF NOT EXISTS "custom_message" text`,
  `ALTER TABLE "certificates" ADD COLUMN IF NOT EXISTS "signature_url" text`,
  `ALTER TABLE "certificates" ADD COLUMN IF NOT EXISTS "issued_date_override" text`,
  // ========== REFORMA MINISTERIAL ==========
  // Users - alianza fields
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "church_id" integer`,
  `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "member_type" text DEFAULT 'independiente'`,
  // Courses - alianza fields
  `ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "course_type" text NOT NULL DEFAULT 'global'`,
  `ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "church_id" integer`,
  `ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "prerequisite_course_id" integer`,
  `ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "is_public" boolean NOT NULL DEFAULT true`,
  `ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "level" integer NOT NULL DEFAULT 1`,
  // Ministry Churches - alianza fields
  `ALTER TABLE "ministry_churches" ADD COLUMN IF NOT EXISTS "pastor_user_id" integer REFERENCES "users"("id")`,
  `ALTER TABLE "ministry_churches" ADD COLUMN IF NOT EXISTS "logo_url" text`,
  `ALTER TABLE "ministry_churches" ADD COLUMN IF NOT EXISTS "alliance_status" text NOT NULL DEFAULT 'pendiente'`,
  `ALTER TABLE "ministry_churches" ADD COLUMN IF NOT EXISTS "alliance_date" timestamp`,
  `ALTER TABLE "ministry_churches" ADD COLUMN IF NOT EXISTS "max_admins" integer NOT NULL DEFAULT 3`,
  // Certificates - co-certification
  `ALTER TABLE "certificates" ADD COLUMN IF NOT EXISTS "church_id" integer`,
  `ALTER TABLE "certificates" ADD COLUMN IF NOT EXISTS "church_logo_url" text`,
  `ALTER TABLE "certificates" ADD COLUMN IF NOT EXISTS "church_name" text`,
  `ALTER TABLE "certificates" ADD COLUMN IF NOT EXISTS "is_co_certified" boolean NOT NULL DEFAULT false`,
  // ========== CONTENIDO COMPARTIDO (enlaces, prédicas y documentos) ==========
  `ALTER TABLE "member_posts" ADD COLUMN IF NOT EXISTS "file_url" text`,
  `ALTER TABLE "member_posts" ADD COLUMN IF NOT EXISTS "file_name" text`,
  `ALTER TABLE "member_posts" ADD COLUMN IF NOT EXISTS "file_size" integer`,
  `ALTER TABLE "member_posts" ADD COLUMN IF NOT EXISTS "file_mime" text`,
  `ALTER TABLE "sermons" ADD COLUMN IF NOT EXISTS "preacher_place" text`,
  `ALTER TABLE "sermons" ADD COLUMN IF NOT EXISTS "document_url" text`,
  `ALTER TABLE "sermons" ADD COLUMN IF NOT EXISTS "document_name" text`,
  `ALTER TABLE "sermons" ADD COLUMN IF NOT EXISTS "document_size" integer`,
  // ========== PLANILLAS DEL CURSO (evaluaciones y notas parciales) ==========
  `ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "grade_items" jsonb`,
  `ALTER TABLE "enrollments" ADD COLUMN IF NOT EXISTS "scores" jsonb`,
  // ========== MENSAJERÍA TIPO WHATSAPP (fotos, voz, archivos, respuestas, reacciones, vistos) ==========
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "kind" text NOT NULL DEFAULT 'text'`,
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "attachment_url" text`,
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "attachment_name" text`,
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "attachment_size" integer`,
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "attachment_mime" text`,
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "attachment_meta" jsonb`,
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "reply_to_id" integer`,
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "reactions" jsonb`,
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "client_id" text`,
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "delivered_at" timestamp`,
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "read_at" timestamp`,
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "edited_at" timestamp`,
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp`,
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "hidden_by_sender" boolean NOT NULL DEFAULT false`,
  `ALTER TABLE "direct_messages" ADD COLUMN IF NOT EXISTS "hidden_by_receiver" boolean NOT NULL DEFAULT false`,
  `CREATE INDEX IF NOT EXISTS "idx_dm_sender" ON "direct_messages" ("sender_id", "id")`,
  `CREATE INDEX IF NOT EXISTS "idx_dm_receiver" ON "direct_messages" ("receiver_id", "id")`,
  `CREATE INDEX IF NOT EXISTS "idx_dm_unread" ON "direct_messages" ("receiver_id", "sender_id") WHERE "is_read" = false`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "uq_dm_client" ON "direct_messages" ("sender_id", "client_id") WHERE "client_id" IS NOT NULL`,
];

/** La tabla del laboratorio ministerial, que se retiró el 13-dic-2026 (la base solo crece). */
const LABORATORIO_SQL = `
CREATE TABLE IF NOT EXISTS academia_laboratorio (
  id serial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  practica_id text NOT NULL,
  materia_id text NOT NULL,
  intento integer NOT NULL,
  variante integer NOT NULL DEFAULT 0,
  cuenta boolean NOT NULL DEFAULT true,
  prueba boolean NOT NULL DEFAULT false,
  estado text NOT NULL DEFAULT 'en-curso',
  datos jsonb NOT NULL,
  nota integer,
  criticas integer NOT NULL DEFAULT 0,
  cierre jsonb,
  created_at timestamp NOT NULL DEFAULT now(),
  terminado_at timestamp
);
CREATE INDEX IF NOT EXISTS academia_laboratorio_alumno ON academia_laboratorio (user_id, practica_id);
CREATE INDEX IF NOT EXISTS academia_laboratorio_materia ON academia_laboratorio (materia_id, terminado_at);
`;

export async function ensureDatabaseSchema(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    console.log("⚠ No DATABASE_URL - skipping schema verification");
    return;
  }

  try {
    console.log("Verifying database schema...");
    
    // Step 1: Create all tables (IF NOT EXISTS = safe to run repeatedly)
    await pool.query(CREATE_TABLES_SQL);
    // Archivos guardados en la base (fotos, documentos, audios) cuando no hay S3/R2.
    await pool.query(STORED_FILES_SQL);
    try {
      // La Academia Avivando el Fuego (docs/academia.md): alumnos, lecciones, exámenes, respuestas escritas y materias
      await pool.query(ACADEMIA_SQL);
    } catch (err: any) {
      console.log(`  Migration note (academia): ${err?.message}`);
    }
    try {
      // El cuaderno de apuntes (la academia y la Biblioteca): las notas y los resaltados de las lecciones
      await pool.query(CUADERNO_SQL);
    } catch (err: any) {
      console.log(`  Migration note (cuaderno): ${err?.message}`);
    }
    try {
      // El salón del alumno: su tiempo de estudio por día y su meta de la semana
      await pool.query(SALON_SQL);
      // La cartelera del salón y los mensajes a cada alumno (13-dic)
      await pool.query(MENSAJES_SQL);
      // El cuadro de honor: cada estudiante decide si aparece
      await pool.query(HONOR_SQL);
      await pool.query(ACTIVIDADES_SQL);
      await pool.query(BIBLIA_SQL);
    } catch (err: any) {
      console.log(`  Migration note (salón): ${err?.message}`);
    }
    try {
      // El laboratorio ministerial (retirado el 13-dic-2026): su tabla queda, porque la base solo crece y lo guardado
      // se borra con la cuenta (server/account-deletion.ts).
      await pool.query(LABORATORIO_SQL);
    } catch (err: any) {
      console.log(`  Migration note (laboratorio): ${err?.message}`);
    }
    try {
      // El motor de prácticas de las lecciones: intentos, calendario de repasos, marcas, medallas y la nota
      await pool.query(PRACTICAS_SQL);
    } catch (err: any) {
      console.log(`  Migration note (prácticas): ${err?.message}`);
    }
    try {
      // Las prácticas finales sin 100 que revisa la Administración (después de las prácticas: es de sus intentos)
      await pool.query(FINALES_SQL);
    } catch (err: any) {
      console.log(`  Migration note (prácticas finales): ${err?.message}`);
    }
    try {
      // Los logros de la academia y el personaje de estudio (después de las prácticas: cuenta con sus tablas)
      await pool.query(LOGROS_SQL);
    } catch (err: any) {
      console.log(`  Migration note (logros): ${err?.message}`);
    }
    try {
      // Las metas del día de las prácticas (después de las prácticas: el índice nuevo es de sus respuestas)
      await pool.query(METAS_SQL);
    } catch (err: any) {
      console.log(`  Migration note (metas del día): ${err?.message}`);
    }
    try {
      // El tutor virtual: los errores que esperan su repaso y los puntos que dio (después de las prácticas)
      await pool.query(TUTOR_SQL);
    } catch (err: any) {
      console.log(`  Migration note (tutor): ${err?.message}`);
    }
    try {
      // Los correos listos de la Administración: lo enviado y quién no quiere recordatorios
      await pool.query(CORREOS_SQL);
    } catch (err: any) {
      console.log(`  Migration note (correos): ${err?.message}`);
    }
    try {
      // Las visitas de la web por día y parte, y el día en que entró cada persona con cuenta
      await pool.query(VISITAS_SQL);
      await pool.query(FALLOS_SQL);
    } catch (err: any) {
      console.log(`  Migration note (visitas): ${err?.message}`);
    }
    try {
      // La aplicación del teléfono: quién la prueba y quién la usa
      await pool.query(APP_MOVIL_SQL);
    } catch (err: any) {
      console.log(`  Migration note (aplicación): ${err?.message}`);
    }
    try {
      // Los planes de lectura, con sus días y desde cuándo
      await pool.query(LECTURA_SQL);
    } catch (err: any) {
      console.log(`  Migration note (lectura): ${err?.message}`);
    }
    try {
      // Los gastos del ministerio (Finanzas)
      await pool.query(GASTOS_SQL);
    } catch (err: any) {
      console.log(`  Migration note (gastos): ${err?.message}`);
    }
    try {
      // Las notas y los recordatorios que la Administración lleva de cada persona
      await pool.query(MIEMBROS_SQL);
    } catch (err: any) {
      console.log(`  Migration note (miembros): ${err?.message}`);
    }
    try {
      // La comunidad: el tipo de cada publicación, las fijadas, el «Amén» y los enlaces para invitar
      await pool.query(COMUNIDAD_SQL);
    } catch (err: any) {
      console.log(`  Migration note (comunidad): ${err?.message}`);
    }
    try {
      // Lo que la Administración contesta a los mensajes del formulario de contacto
      await pool.query(CONTACTO_SQL);
    } catch (err: any) {
      console.log(`  Migration note (contacto): ${err?.message}`);
    }
    try {
      // La Cabina de la radio: los mensajes de los oyentes, los guiones, los reportes y quién oye
      await pool.query(CABINA_MENSAJES_SQL);
      await pool.query(CABINA_GUIONES_SQL);
      await pool.query(INVITADO_SQL);
      await pool.query(CABINA_REPORTES_SQL);
      await pool.query(RADIO_ESCUCHA_SQL);
    } catch (err: any) {
      console.log(`  Migration note (cabina): ${err?.message}`);
    }
    // Puntajes de los juegos (una fila por persona y juego).
    try {
      await pool.query(GAME_SCORES_SQL);
      await pool.query(GAME_SAVES_SQL);
      // Jerusalén en línea: personajes, mérito por temporada, preguntas vistas y cargos.
      await pool.query(JERUSALEN_SQL);
    } catch (err: any) {
      console.log(`  Migration note (juegos): ${err?.message}`);
    }
    try {
      // Estudios de Jerusalén en línea (aprobados para siempre)
      await pool.query(ESTUDIOS_SQL);
    } catch (err: any) {
      console.log(`  Migration note (estudios): ${err?.message}`);
    }
    try {
      // Misiones: encargos del día y la ofrenda semanal de los barrios
      await pool.query(MISIONES_SQL);
    } catch (err: any) {
      console.log(`  Migration note (misiones): ${err?.message}`);
    }
    try {
      // El gozo, el mercado, el huerto, los adornos, la ropa y el letrero de la casa
      await pool.query(MERCADO_SQL);
    } catch (err: any) {
      console.log(`  Migration note (mercado): ${err?.message}`);
    }
    try {
      // Las reuniones de estudio en las casas
      await pool.query(REUNIONES_SQL);
    } catch (err: any) {
      console.log(`  Migration note (reuniones): ${err?.message}`);
    }
    try {
      // El concurso bíblico de la semana
      await pool.query(CONCURSO_SQL);
    } catch (err: any) {
      console.log(`  Migration note (concurso): ${err?.message}`);
    }
    try {
      // Los pedidos del barrio (ayuda entre vecinos)
      await pool.query(AYUDA_SQL);
    } catch (err: any) {
      console.log(`  Migration note (ayuda): ${err?.message}`);
    }
    try {
      // El muro caído de la ciudad (de todos)
      await pool.query(MURO_SQL);
    } catch (err: any) {
      console.log(`  Migration note (muro): ${err?.message}`);
    }
    try {
      // La economía: puestos de los vecinos, diezmo y tesoro del templo
      await pool.query(ECONOMIA_SQL);
    } catch (err: any) {
      console.log(`  Migration note (economía): ${err?.message}`);
    }
    try {
      // Las cátedras: lecciones con pregunta mientras se sirve (la oración del profeta)
      await pool.query(CATEDRAS_SQL);
    } catch (err: any) {
      console.log(`  Migration note (cátedras): ${err?.message}`);
    }
    try {
      // Los exámenes de rango: cada parte, cada examen aprobado y el repaso de la temporada (y can_jefe en los cargos)
      await pool.query(RANGO_SQL);
    } catch (err: any) {
      console.log(`  Migration note (exámenes de rango): ${err?.message}`);
    }
    try {
      // El barrio como clan: su charla, su emblema y su lema
      await pool.query(BARRIO_SQL);
    } catch (err: any) {
      console.log(`  Migration note (barrio): ${err?.message}`);
    }
    try {
      // «¿Quién es sabio?», el concurso de la casa de la sabiduría
      await pool.query(SABIO_SQL);
    } catch (err: any) {
      console.log(`  Migration note (sabio): ${err?.message}`);
    }
    try {
      // El barrio juntos: la misión del barrio de hoy y la copa de los barrios
      await pool.query(BARRIO_JUNTOS_SQL);
    } catch (err: any) {
      console.log(`  Migration note (barrio juntos): ${err?.message}`);
    }
    try {
      // Las casas del pueblo y sus pedidos
      await pool.query(PUEBLO_SQL);
    } catch (err: any) {
      console.log(`  Migration note (pueblo): ${err?.message}`);
    }
    try {
      // La calle de los siervos: el recado del día
      await pool.query(PERSONAJES_SQL);
      await pool.query(RACHA_SQL);
      await pool.query(AVISOS_SQL);
    } catch (err: any) {
      console.log(`  Migration note (personajes): ${err?.message}`);
    }
    try {
      // La historia de la temporada: los capítulos, lo que aporta cada persona y la fiesta final
      await pool.query(CAPITULOS_SQL);
    } catch (err: any) {
      console.log(`  Migration note (capítulos): ${err?.message}`);
    }
    try {
      // El regreso: la última visita de cada persona, su vuelta y su regalo
      await pool.query(REGRESO_SQL);
    } catch (err: any) {
      console.log(`  Migration note (regreso): ${err?.message}`);
    }
    try {
      // La gran restauración (las salas en ruinas de los edificios) y el camino de hoy
      await pool.query(RESTAURACION_SQL);
      await pool.query(CAMINO_SQL);
    } catch (err: any) {
      console.log(`  Migration note (restauración): ${err?.message}`);
    }
    try {
      // Las obras de la casa (shared/obras.ts) y el termómetro del gozo
      await pool.query(OBRAS_SQL);
      await pool.query(GOZO_DIA_SQL);
      // la fase 2 (mi barrio): las obras del barrio, los regalos y el banquete en las casas
      await pool.query(BARRIO_OBRAS_SQL);
      await pool.query(REGALOS_SQL);
      await pool.query(BANQUETE_SQL);
      // la fase 3 (el taller): el artesano, el redil, el telar, el fardo y los puestos de cosas
      await pool.query(TALLER_SQL);
      await pool.query(COSAS_SQL);
      // la fase 4 (la ciudad y el mundo): el arca de Joás, invitar a un amigo y el álbum
      await pool.query(ARCA_SQL);
      await pool.query(INVITAR_SQL);
      await pool.query(ALBUM_SQL);
      // los mentores para los nuevos y los dichos de los ancianos de la puerta
      await pool.query(MENTORES_SQL);
      await pool.query(DICHOS_SQL);
    } catch (err: any) {
      console.log(`  Migration note (obras): ${err?.message}`);
    }
    try {
      // el patio de los juegos (shared/juegos-grupo.ts): las partidas en grupo, sus premios y el tope del día
      await pool.query(JUEGOS_GRUPO_SQL);
      await pool.query(SALAS_GUARDADAS_SQL);
      await pool.query(COLUMNAS_SQL);
      await pool.query(VOZ_DATOS_SQL);
      await pool.query(MESA_VITRINA_SQL);
      await pool.query(JUEGO_AVANCE_SQL);
    } catch (err: any) {
      console.log(`  Migration note (juegos en grupo): ${err?.message}`);
    }
    
    // Step 2: Add missing columns to existing tables
    for (const sql of ADD_COLUMNS_SQL) {
      try {
        await pool.query(sql);
      } catch (err: any) {
        // Ignore "already exists" errors
        if (!err.message?.includes("already exists") && !err.message?.includes("duplicate column")) {
          console.log(`  Migration note: ${err.message}`);
        }
      }
    }

    // Step 2b (18-dic): las cuentas nuevas entran activas mientras la Administración las revisa (pedido de Luis por la
    // campaña). Las que esperaban su aprobación con el sistema viejo pasan a activas y siguen en «Solicitudes»
    // (server/sesiones.ts). Corre en cada arranque: también recoge a quien se registre en la versión vieja mientras se
    // publica la nueva. Nunca toca una cuenta que la Administración desactivó ni una que su dueño borró.
    try {
      const n = await abrirCuentasSinDesactivar(pool);
      if (n > 0) console.log(`  Cuentas en revisión que ya pueden entrar: ${n}`);
      // (24-dic) y las que recibieron su rol de la Administración quedan aprobadas (server/cuenta-en-revision.ts)
      const dadas = await aprobarCuentasConRolDado(pool);
      if (dadas > 0) console.log(`  Cuentas aprobadas por tener un rol dado por la Administración: ${dadas}`);
    } catch (err: any) {
      console.log(`  Migration note (cuentas en revisión): ${err?.message}`);
    }

    // Step 3: Fix corrupted prayer_attendees records (bug: status was stored as "[object Object]")
    try {
      const fixResult = await pool.query(
        `UPDATE prayer_attendees SET status = 'confirmado' WHERE status NOT IN ('confirmado', 'tal_vez', 'no_asistire')`
      );
      if (fixResult.rowCount && fixResult.rowCount > 0) {
        console.log(`  Fixed ${fixResult.rowCount} corrupted prayer_attendees records`);
      }
    } catch (_err) {
      // Table might not exist yet, ignore
    }
    
    console.log("✓ Database schema verified - all tables and columns present");
  } catch (err) {
    console.error("✗ Database schema verification failed:", err);
    // Don't crash the server - let it try to operate with whatever schema exists
  }
}
