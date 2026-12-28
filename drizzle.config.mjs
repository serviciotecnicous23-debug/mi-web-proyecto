// Solo para consultar con drizzle-kit (studio, generate). Nunca `drizzle-kit push` contra la base en vivo: más de cien
// tablas las crea el servidor al encenderse (server/ensure-schema.ts) y no están en shared/schema.ts, así que querría borrarlas.
/** @type {import("drizzle-kit").Config} */
export default {
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
};
