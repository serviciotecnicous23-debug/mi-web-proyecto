import express, { type Express } from "express";
import fs from "fs";
import path from "path";
import { esRutaInexistente, eventoDeLaDireccion, grupoDeLaDireccion, publicacionDeLaDireccion, renderPageHtml } from "./seo";
import { publicacionCompartida } from "./comunidad";
import { eventoCompartido } from "./eventos-compartidos";
import { grupoCompartido } from "./grupos-compartidos";

/**
 * Lo de un enlace compartido (una publicación, /comunidad?p=, o un evento, /eventos?ver=) sin hacer esperar la página: si la
 * base tarda o falla, sale la vista previa general.
 */
async function aTiempo<T>(id: number | null, buscar: (id: number) => Promise<T | null>): Promise<T | null> {
  if (!id) return null;
  let reloj: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([buscar(id), new Promise<null>((listo) => { reloj = setTimeout(() => listo(null), 1500); })]);
  } catch {
    return null;
  } finally {
    clearTimeout(reloj);
  }
}

export function serveStatic(app: Express) {
  const distPath = path.resolve(__dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  // Serve static assets with aggressive caching (Vite hashes filenames)
  app.use("/assets", express.static(path.join(distPath, "assets"), {
    maxAge: "1y",         // Cache hashed assets for 1 year
    immutable: true,      // These files never change (hashed names)
    etag: true,
    // Un archivo de una versión anterior que ya no existe responde 404 y no la
    // página: si no, el navegador y el service worker guardaban HTML como si fuera .js/.css.
    fallthrough: false,
  }));
  // Un archivo de /assets que no existe (de una versión anterior, o robots que prueban rutas como
  // assets/config.json) responde 404 corto y sin anotarse como error en el registro.
  app.use("/assets", (err: { status?: number; statusCode?: number; code?: string }, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    const status = err?.status ?? err?.statusCode;
    if (status === 404 || err?.code === "ENOENT") {
      res.setHeader("Cache-Control", "no-store");
      return res.status(404).type("text/plain").send("No encontrado");
    }
    next(err);
  });

  // Lo que nunca cambia con el mismo nombre se guarda un año, y lo que no existe responde 404 corto:
  // - /voz: la narración de las lecciones (el nombre lleva la huella del contenido); se pide por partes (Range) para adelantar.
  // - /modelos: los modelos 3D del personaje de estudio, y /arte-juegos: las pinturas y los clips de los juegos (la carpeta
  //   lleva la versión: una pintura nueva va en otra carpeta).
  // - /radio-sonidos: los efectos de la Cabina; los pide la página de la radio, que es de otro origen.
  app.use("/radio-sonidos", (_req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    next();
  });
  for (const carpeta of ["voz", "modelos", "arte-juegos", "radio-sonidos"]) {
    app.use(`/${carpeta}`, express.static(path.join(distPath, carpeta), { maxAge: "1y", immutable: true, etag: true, fallthrough: false }));
    app.use(`/${carpeta}`, (err: { status?: number; statusCode?: number; code?: string }, _req: express.Request, res: express.Response, next: express.NextFunction) => {
      const status = err?.status ?? err?.statusCode;
      if (status === 404 || err?.code === "ENOENT") {
        res.setHeader("Cache-Control", "no-store");
        return res.status(404).type("text/plain").send("No encontrado");
      }
      next(err);
    });
  }

  // Serve icons, manifest, SW with moderate caching
  app.use("/icons", express.static(path.join(distPath, "icons"), {
    maxAge: "7d",
    etag: true,
  }));

  // Service Worker MUST never be cached — browser needs to always check for updates
  app.use("/sw.js", (_req, res) => {
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    res.sendFile(path.join(distPath, "sw.js"));
  });

  // Other static files
  app.use(express.static(distPath, {
    maxAge: "1h",         // Short cache for manifest, favicon, etc.
    etag: true,
    // La portada "/" la sirve el respaldo de abajo con no-cache, como las demás
    // páginas. Con max-age=1h la portada (y la app instalada) seguían mostrando la
    // versión vieja hasta una hora después de cada publicación.
    index: false,
    // «/academia» es una página y también una carpeta de imágenes: sin esto, el enlace daba una vuelta (301 a «/academia/»).
    redirect: false,
  }));

  // fall through to index.html if the file doesn't exist (SPA routing).
  // Cada ruta sale con su canónica, título y descripción (server/seo.ts).
  const indexHtml = fs.readFileSync(path.resolve(distPath, "index.html"), "utf-8");
  app.use("/{*path}", async (req, res) => {
    res.setHeader("Cache-Control", "no-cache");
    // (la invitación para hablar en la radio es de quien la recibió: no va a los buscadores)
    if (req.originalUrl.startsWith("/invitado/")) res.setHeader("X-Robots-Tag", "noindex");
    // Una publicación (/comunidad?p=), un evento (/eventos?ver=) o un grupo (/grupos?grupo=) compartido sale con lo suyo en la vista previa de WhatsApp,
    // Facebook y los demás.
    const compartida = await aTiempo(publicacionDeLaDireccion(req.originalUrl), publicacionCompartida);
    const evento = await aTiempo(eventoDeLaDireccion(req.originalUrl), eventoCompartido);
    const grupo = await aTiempo(grupoDeLaDireccion(req.originalUrl), grupoCompartido);
    // req.path aquí siempre es "/" (app.use quita lo que coincide con /{*path}): usar la URL completa.
    // Una dirección que no es ninguna página responde 404 (con la misma página, que dice «Página no encontrada»).
    res.status(esRutaInexistente(req.originalUrl) ? 404 : 200).type("html").send(renderPageHtml(indexHtml, req.originalUrl, compartida, evento, grupo));
  });
}
