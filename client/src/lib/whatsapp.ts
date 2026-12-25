/** El número para WhatsApp (solo si se sabe su código de país; si no, el enlace abriría el chat de otra persona). */
export function paraWhatsapp(telefono: string | null | undefined, pais: string | null | undefined): string | null {
  const t = (telefono ?? "").trim();
  const digitos = t.replace(/\D/g, "");
  if (t.startsWith("+") && digitos.length >= 8) return digitos;
  if (digitos.startsWith("00") && digitos.length >= 10) return digitos.slice(2);
  if (/^(estados unidos|canad[aá]|puerto rico)$/i.test((pais ?? "").trim())) {
    if (digitos.length === 10) return `1${digitos}`;
    if (digitos.length === 11 && digitos.startsWith("1")) return digitos;
  }
  return null;
}
