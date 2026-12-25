package com.ministerioavivandoelfuego.app;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNull;

import org.junit.Test;

public class NombreDeArchivoTest {

    @Test
    public void delServidor() {
        assertEquals("informe.csv", NombreDeArchivo.delServidor("attachment; filename=\"informe.csv\""));
        assertEquals("informe.csv", NombreDeArchivo.delServidor("attachment; filename=informe.csv"));
        assertEquals("Lección de oración.pdf", NombreDeArchivo.delServidor("attachment; filename=\"Leccion.pdf\"; filename*=UTF-8''Lecci%C3%B3n%20de%20oraci%C3%B3n.pdf"));
        assertNull(NombreDeArchivo.delServidor("inline"));
        assertNull(NombreDeArchivo.delServidor(null));
    }

    @Test
    public void limpio() {
        assertEquals("Certificado José.pdf", NombreDeArchivo.limpio("Certificado José", "application/pdf"));
        assertEquals("a-b-c.png", NombreDeArchivo.limpio("a/b:c.png", "image/png"));
        assertEquals("archivo.csv", NombreDeArchivo.limpio("", "text/csv; charset=utf-8"));
        assertEquals("etc-passwd", NombreDeArchivo.limpio("../../etc/passwd", ""));
        assertEquals("informe v1.2.xlsx", NombreDeArchivo.limpio("informe v1.2.xlsx", null));
        assertEquals(104, NombreDeArchivo.limpio("x".repeat(300) + ".pdf", null).length());
    }
}
