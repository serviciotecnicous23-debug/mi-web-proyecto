import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowUp } from "lucide-react";

/**
 * Scrolls to top on route change
 */
export function ScrollToTop() {
  const [location] = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location]);

  return null;
}

/**
 * «Volver arriba»: aparece cuando la persona está lejos del comienzo y empieza a subir (no tapa nada mientras lee hacia
 * abajo). Va en el centro, encima de la barra del teléfono; su aspecto está en styles.css (.back-to-top).
 */
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let antes = window.scrollY;
    /** Lo que lleva subido de corrido. */
    let subido = 0;
    const alMover = () => {
      const y = window.scrollY;
      const paso = y - antes;
      if (!paso) return;
      antes = y;
      subido = paso < 0 ? subido - paso : 0;
      const lejos = y > window.innerHeight * 1.5;
      setVisible((v) => lejos && paso < 0 && (v || subido > 100));
    };
    window.addEventListener("scroll", alMover, { passive: true });
    return () => window.removeEventListener("scroll", alMover);
  }, []);

  if (!visible) return null;
  return (
    <button type="button" className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} data-testid="volver-arriba">
      <ArrowUp aria-hidden /> <span>Volver arriba</span>
    </button>
  );
}
