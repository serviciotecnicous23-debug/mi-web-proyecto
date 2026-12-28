// Campo de contraseña con botón para mostrarla (entrar, registrarse y crear la nueva). El botón no envía el formulario
// (type="button") y se anuncia a los lectores de pantalla.
import { forwardRef, useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";

export const CampoClave = forwardRef<HTMLInputElement, ComponentProps<typeof Input>>(function CampoClave(props, ref) {
  const [visible, setVisible] = useState(false);
  const dice = visible ? "Ocultar contraseña" : "Mostrar contraseña";
  return (
    <div className="pg-clave">
      <Input ref={ref} {...props} type={visible ? "text" : "password"} />
      <button type="button" onClick={() => setVisible((v) => !v)} aria-label={dice} title={dice} data-testid="button-toggle-password">
        {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
      </button>
    </div>
  );
});
