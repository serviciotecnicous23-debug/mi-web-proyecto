import express, { type Express } from "express";
import fs from "fs";
import path from "path";
import { esRutaInexistente, publicacionDeLaDireccion, renderPageHtml, type PublicacionCompartida } from "./seo";
import { publicacionCompartida } from "./comunidad";

/** La publicación de un enlace compartido (/comunidad?p=) sin hacer esperar la página: si la base tarda o falla, sale la vista previa general. */
async function compartidaDe(rawUrl: string): Promise<PublicacionCompartida | null> {
  const id = publicacionDeLaDireccion(rawUrl);
  if (!id) return null;
  let reloj: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([publicacionCompartida(id), new Promise<null>((listo) => { reloj = setTimeout(() => listo(null), 1500); })]);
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

  // La narración grabada de las lecciones (/voz/academia/<lección>-<huella>.m4a): el nombre cambia si cambia el
  // contenido, así que se guarda un año. Se pide por partes (Range) para poder adelantar.
  app.use("/voz", express.static(path.join(distPath, "voz"), { maxAge: "1y", immutable: true, etag: true, fallthrough: false }));
  app.use("/voz", (err: { status?: number; statusCode?: number; code?: string }, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    const status = err?.status ?? err?.statusCode;
    if (status === 404 || err?.code === "ENOENT") {
      res.setHeader("Cache-Control", "no-store");
      return res.status(404).type("text/plain").send("No encontrado");
    }
    next(err);
  });

  // Los modelos 3D del personaje de estudio (/modelos/personaje/v1/…): la carpeta lleva la versión y cambia si
  // cambian los archivos, así que se guardan un año.
  app.use("/modelos", express.static(path.join(distPath, "modelos"), { maxAge: "1y", immutable: true, etag: true, fallthrough: false }));
  app.use("/modelos", (err: { status?: number; statusCode?: number; code?: string }, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    const status = err?.status ?? err?.statusCode;
    if (status === 404 || err?.code === "ENOENT") {
      res.setHeader("Cache-Control", "no-store");
      return res.status(404).type("text/plain").send("No encontrado");
    }
    next(err);
  });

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
    // Una publicación compartida (/comunidad?p=) sale con lo suyo en la vista previa de WhatsApp, Facebook y los demás.
    const compartida = await compartidaDe(req.originalUrl);
    // req.path aquí siempre es "/" (app.use quita lo que coincide con /{*path}): usar la URL completa.
    // Una dirección que no es ninguna página responde 404 (con la misma página, que dice «Página no encontrada»).
    res.status(esRutaInexistente(req.originalUrl) ? 404 : 200).type("html").send(renderPageHtml(indexHtml, req.originalUrl, compartida));
  });
}
