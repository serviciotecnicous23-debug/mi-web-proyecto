// «Lo tuyo» y «Ajustes» en «Mi perfil» (26-dic-2026): una fila por cosa, con cómo va, que lleva a su página o abre su
// ventana. Mientras una cuenta está en revisión no se piden amigos, grupos ni clases: todavía no se abren.
import { Award, Bell, IdCard, KeyRound, LayoutGrid, LogOut, UserRoundPlus, UsersRound, Video } from "lucide-react";
import { useAmigos, useRecibidas } from "@/components/amigos/api-amigos";
import { FilaAcademia } from "@/components/academia/insignia-perfil";
import { useMisGrupos } from "@/components/grupos/api-grupos";
import { useMyEnrollments } from "@/hooks/use-users";
import { resumenDeAmigos, resumenDeClases, resumenDeGrupos, type CuentaPropia } from "@/lib/perfil";
import { tieneWidgets } from "@/lib/en-la-app";
import { isAdminRole } from "@/lib/utils";
import { Fila, FilaBoton, Partes } from "./fila";
import "./perfil.css";

/** Quien puede llenar su ficha ministerial (pages/ficha-ministerial.tsx): los maestros y la Administración. */
const conFicha = (rol: string) => ["obrero", "maestro_ministerio", "maestro_iglesia"].includes(rol) || isAdminRole(rol);

export function LoTuyo({ user }: { user: CuentaPropia }) {
  const aprobada = !!user.isActive;
  const clases = useMyEnrollments(aprobada);
  const amigos = useAmigos(aprobada);
  const piden = useRecibidas(aprobada);
  const grupos = useMisGrupos(aprobada);
  // «Cargando…» mientras no hay respuesta: isPending y no isLoading, porque sin internet la consulta queda en pausa con
  // isLoading en false, y la fila diría «Todavía no tienes amigos aquí» sin saberlo. Solo con la consulta encendida
  // (`aprobada`): una apagada se queda pendiente para siempre
  return (
    <section className="grid gap-2.5" aria-labelledby="pf-lo-tuyo" data-testid="perfil-lo-tuyo">
      <h2 id="pf-lo-tuyo" className="pf-h2">Lo tuyo</h2>
      <ul className="pf-filas">
        <FilaAcademia />
        <Fila
          href="/mis-capacitaciones"
          icono={Video}
          titulo="Mis clases en vivo"
          partes={<Partes lista={resumenDeClases({ inscripciones: clases.data, cargando: aprobada && clases.isPending, fallo: clases.isError, enRevision: !aprobada })} />}
          testId="perfil-clases"
        />
        <Fila href="/certificados" icono={Award} titulo="Certificados" partes={<span>Los de tus cursos y de la academia.</span>} testId="perfil-certificados" />
        <Fila
          href="/amigos"
          icono={UserRoundPlus}
          titulo="Amigos"
          partes={<Partes lista={resumenDeAmigos({ amigos: amigos.data?.length, piden: piden.data?.length, cargando: aprobada && amigos.isPending, fallo: amigos.isError, enRevision: !aprobada })} />}
          testId="perfil-amigos"
        />
        <Fila
          href="/grupos"
          icono={UsersRound}
          titulo="Grupos"
          partes={<span>{resumenDeGrupos({ grupos: grupos.data?.length, cargando: aprobada && grupos.isPending, fallo: grupos.isError, enRevision: !aprobada })}</span>}
          testId="perfil-grupos"
        />
        {aprobada && conFicha(user.role) && (
          <Fila href="/ficha-ministerial" icono={IdCard} titulo="Ficha ministerial" partes={<span>Tu formación y tu experiencia como maestro.</span>} testId="perfil-ficha" />
        )}
      </ul>
    </section>
  );
}

export function Ajustes({ alAbrir, alSalir, saliendo }: { alAbrir: (cual: "avisos" | "cuenta") => void; alSalir: () => void; saliendo: boolean }) {
  return (
    <section className="grid gap-2.5" aria-labelledby="pf-ajustes" data-testid="perfil-ajustes">
      <h2 id="pf-ajustes" className="pf-h2">Ajustes</h2>
      <ul className="pf-filas">
        <FilaBoton alTocar={() => alAbrir("avisos")} icono={Bell} titulo="Avisos" partes={<span>Qué correos y avisos recibes.</span>} testId="perfil-avisos" />
        {tieneWidgets() && <Fila href="/aplicacion#pantalla" icono={LayoutGrid} titulo="Tu pantalla de inicio" partes={<span>Widgets de la radio, la academia y más.</span>} testId="perfil-widgets" />}
        <FilaBoton alTocar={() => alAbrir("cuenta")} icono={KeyRound} titulo="Cuenta y seguridad" partes={<span>Tu contraseña, el idioma, la pantalla y las personas que bloqueaste.</span>} testId="perfil-cuenta" />
        <FilaBoton alTocar={alSalir} icono={LogOut} titulo="Cerrar sesión" ocupado={saliendo} flecha={false} testId="button-logout-perfil" />
      </ul>
    </section>
  );
}
