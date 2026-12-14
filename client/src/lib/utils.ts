import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Desde la 3.7.2, tailwind-merge vuelve a quitar el «leading-*» que va antes de un tamaño de letra («leading-none …
// text-lg»), como en Tailwind 3: los títulos de tarjeta con «text-lg» quedaban más altos. Aquí el tamaño no le quita
// el interlineado (así lo hace Tailwind 4 y así se ve la web). Es la opción que documenta la librería.
const twMerge = extendTailwindMerge({ override: { conflictingClassGroups: { "font-size": [] } } })

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Roles con acceso de administrador global */
export function isAdminRole(role?: string): boolean {
  return ["admin", "director", "staff_global"].includes(role || "");
}

/** Roles con acceso de maestro o administrador */
export function isTeacherOrAdminRole(role?: string): boolean {
  return ["admin", "director", "staff_global", "obrero", "maestro_ministerio", "maestro_iglesia", "admin_iglesia"].includes(role || "");
}
