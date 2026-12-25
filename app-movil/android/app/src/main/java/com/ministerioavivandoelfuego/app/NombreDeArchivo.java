package com.ministerioavivandoelfuego.app;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** El nombre con que se guarda un archivo en el teléfono. */
final class NombreDeArchivo {

    private static final Pattern CON_TILDES = Pattern.compile("filename\\*\\s*=\\s*UTF-8'[^']*'([^;]+)", Pattern.CASE_INSENSITIVE);
    private static final Pattern SENCILLO = Pattern.compile("filename\\s*=\\s*(?:\"([^\"]*)\"|([^;]+))", Pattern.CASE_INSENSITIVE);

    private NombreDeArchivo() {}

    /** Lo que dice el servidor (Content-Disposition); null si no dice ningún nombre. */
    static String delServidor(String disposicion) {
        if (disposicion == null) return null;
        Matcher m = CON_TILDES.matcher(disposicion);
        if (m.find()) return descifrar(m.group(1).trim());
        m = SENCILLO.matcher(disposicion);
        if (!m.find()) return null;
        String nombre = m.group(1) != null ? m.group(1) : m.group(2).trim();
        return nombre.isEmpty() ? null : nombre;
    }

    /** Un nombre que el teléfono acepta: sin carpetas ni signos prohibidos, no muy largo y con su extensión. */
    static String limpio(String nombre, String tipo) {
        String n = nombre == null ? "" : nombre.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]+", "-").trim();
        n = n.replaceAll("^[.\\-\\s]+", "");
        if (n.isEmpty()) n = "archivo";
        int punto = n.lastIndexOf('.');
        boolean conExtension = punto > 0 && n.length() - punto <= 6 && punto < n.length() - 1;
        String extension = conExtension ? n.substring(punto) : "";
        String base = conExtension ? n.substring(0, punto) : n;
        if (!conExtension && tipo != null) extension = extensionDe(tipo.split(";")[0].trim().toLowerCase(Locale.ROOT));
        if (base.length() > 100) base = base.substring(0, 100).trim();
        return base + extension;
    }

    private static String extensionDe(String tipo) {
        return switch (tipo) {
            case "application/pdf" -> ".pdf";
            case "image/png" -> ".png";
            case "image/jpeg" -> ".jpg";
            case "image/webp" -> ".webp";
            case "text/csv" -> ".csv";
            case "text/plain" -> ".txt";
            case "application/json" -> ".json";
            case "application/zip" -> ".zip";
            case "audio/mpeg" -> ".mp3";
            case "video/mp4" -> ".mp4";
            case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" -> ".xlsx";
            case "application/vnd.openxmlformats-officedocument.wordprocessingml.document" -> ".docx";
            default -> "";
        };
    }

    private static String descifrar(String texto) {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        for (int i = 0; i < texto.length(); i++) {
            char c = texto.charAt(i);
            if (c == '%' && i + 2 < texto.length()) {
                try {
                    bytes.write(Integer.parseInt(texto.substring(i + 1, i + 3), 16));
                    i += 2;
                    continue;
                } catch (NumberFormatException ignorado) {
                    // Un «%» suelto: se queda como está.
                }
            }
            byte[] letra = String.valueOf(c).getBytes(StandardCharsets.UTF_8);
            bytes.write(letra, 0, letra.length);
        }
        return new String(bytes.toByteArray(), StandardCharsets.UTF_8);
    }
}
