import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "./use-auth";
import { devolverAvisosAlVolver, esDeEstaCuenta, guardarEnElServidor, navegadorConAvisos, quitarDelServidor, servidorConAvisos, type AvisosDelServidor } from "@/lib/avisos-telefono";

/**
 * Los avisos al teléfono (Web Push) de este navegador: pedir el permiso, suscribirse y quitar la suscripción. Lo usan
 * «Avisos» del perfil y Jerusalén en línea; las ayudas están en lib/avisos-telefono.ts.
 *
 * (27-dic-2026) `isSubscribed` dice si el servidor tiene la suscripción de este navegador para la cuenta de ahora, no solo
 * si el navegador tiene una: en un teléfono que usan varios puede ser de otra persona. Y `subscribe` la manda siempre al
 * servidor, aunque el navegador ya estuviera suscrito: si era de otra cuenta, pasa a esta.
 */
export function usePushNotifications() {
  const { user } = useAuth();
  const cuenta: number | undefined = user?.id;
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [loading, setLoading] = useState(false);
  // cada vez que se activan o se apagan, lo que el efecto de abajo todavía estaba preguntando deja de valer
  const vuelta = useRef(0);

  // Check browser support
  useEffect(() => {
    const supported = navegadorConAvisos();
    setIsSupported(supported);
    if (supported) {
      setPermission(Notification.permission);
    }
  }, []);

  // ¿El servidor tiene la suscripción de este navegador para esta cuenta?
  useEffect(() => {
    if (!isSupported || !cuenta) {
      setIsSubscribed(false);
      return;
    }
    const esta = ++vuelta.current;
    let vivo = true;
    (async () => {
      try {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        const mia = sub ? await esDeEstaCuenta(sub.endpoint) : false;
        if (vivo && esta === vuelta.current) setIsSubscribed(mia === true);
      } catch {
        // se queda como estaba
      }
    })();
    return () => {
      vivo = false;
    };
  }, [isSupported, cuenta]);

  const subscribe = useCallback(async () => {
    if (!isSupported || !user) return false;
    setLoading(true);
    vuelta.current++;

    try {
      // Get VAPID key from server
      const keyRes = await fetch("/api/push/vapid-key");
      const datos = (await keyRes.json()) as AvisosDelServidor;
      if (!servidorConAvisos(datos)) {
        console.log("[push] Server push not configured");
        return false;
      }

      // Request notification permission
      const perm = await Notification.requestPermission();
      setPermission(perm);
      if (perm !== "granted") return false;

      // Subscribe via Push API: si el navegador ya tenía una con esta clave, el navegador devuelve esa misma
      const reg = await navigator.serviceWorker.ready;
      const antes = await reg.pushManager.getSubscription();
      const subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(datos.key ?? ""),
      });

      // Siempre al servidor, para esta cuenta (aunque el navegador ya estuviera suscrito: podía ser de otra cuenta).
      // (26-dic-2026) si el servidor no la guardó, no llega ningún aviso y no se marca «activado» (lo usan el perfil y
      // Jerusalén en línea). Una recién creada se quita también del navegador; una que ya estaba se deja (27-dic).
      if (!(await guardarEnElServidor(subscription))) {
        if (!antes) await subscription.unsubscribe().catch(() => false);
        setIsSubscribed(false);
        return false;
      }

      setIsSubscribed(true);
      return true;
    } catch (err) {
      console.error("[push] Subscribe error:", err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [isSupported, user]);

  const unsubscribe = useCallback(async () => {
    if (!isSupported) return false;
    setLoading(true);
    vuelta.current++;

    try {
      const reg = await navigator.serviceWorker.ready;
      const subscription = await reg.pushManager.getSubscription();
      if (subscription) {
        // Unsubscribe from browser
        await subscription.unsubscribe();

        // Remove from server (solo de esta cuenta). Si no contesta, el navegador ya no está suscrito y no llega nada:
        // el servidor la borra solo con el primer aviso que no se pueda entregar.
        await quitarDelServidor(subscription.endpoint);
      }

      setIsSubscribed(false);
      return true;
    } catch (err) {
      console.error("[push] Unsubscribe error:", err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [isSupported]);

  return {
    isSupported,
    isSubscribed,
    permission,
    loading,
    subscribe,
    unsubscribe,
  };
}

/**
 * (27-dic-2026) Si esta misma cuenta salió de este navegador con los avisos puestos, se le vuelven a poner al entrar, una
 * sola vez (lib/avisos-telefono.ts). Va donde la página ya sabe si hay sesión en todas las páginas: la barra de abajo.
 */
export function useAvisosAlVolver(cuenta: number | null | undefined) {
  useEffect(() => {
    if (cuenta) void devolverAvisosAlVolver(cuenta);
  }, [cuenta]);
}

// Convert VAPID key from base64 URL to Uint8Array
function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}
