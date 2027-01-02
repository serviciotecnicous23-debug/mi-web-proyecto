// El número en el ícono de la web instalada (iPhone con los avisos puestos, Windows y Mac; en Android el sistema pone un punto):
// lo que esa cuenta tiene sin leer, avisos y mensajes. Con la página cerrada lo pone client/public/sw.js al llegar un aviso;
// los dos preguntan lo mismo, así que el número no cambia al abrir la página.
type ConNumero = { setAppBadge?: (n?: number) => Promise<void>; clearAppBadge?: () => Promise<void> };

/** Sin cuenta, lo borra. Sin señal, o donde no existe, se queda como estaba. */
export async function numeroDelIcono(conCuenta: boolean, nav: ConNumero = navigator as ConNumero): Promise<void> {
  if (!nav.setAppBadge) return;
  try {
    let total = 0;
    if (conCuenta) {
      const r = await fetch("/api/sin-leer", { cache: "no-store" });
      if (!r.ok) return;
      total = Number(((await r.json()) as { total?: number }).total) || 0;
    }
    await (total > 0 ? nav.setAppBadge(total) : nav.clearAppBadge?.());
  } catch {
    /* sin señal, o sin permiso para poner el número */
  }
}
