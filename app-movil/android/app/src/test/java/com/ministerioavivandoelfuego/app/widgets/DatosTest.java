package com.ministerioavivandoelfuego.app.widgets;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import java.util.TimeZone;
import org.json.JSONObject;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;

/** Las cuentas de los widgets, sin teléfono. */
public class DatosTest {

    private final TimeZone deAntes = TimeZone.getDefault();

    @Before
    public void enCaracas() {
        TimeZone.setDefault(TimeZone.getTimeZone("America/Caracas"));
    }

    @After
    public void comoEstaba() {
        TimeZone.setDefault(deAntes);
    }

    @Test
    public void loNuevoConservaLaLenguaLosVersiculosYLosTitulosTraducidos() throws Exception {
        JSONObject antes = new JSONObject("{lengua:'en',versos:[{cita:'Joshua 1:9'}],cuenta:{id:7},academia:{paso:'estudiar',materia:{titulo:'The Bible',hechas:2},leccion:{titulo:'The books',n:3},ir:'/academia/leccion/a'}}");
        JSONObject datos = Datos.juntar(antes, new JSONObject("{v:1,cuenta:{id:7},academia:{paso:'estudiar',materia:{titulo:'La Biblia',hechas:3},leccion:{titulo:'Los libros',n:3},ir:'/academia/leccion/a'},viene:[]}"));
        assertEquals("en", datos.getString("lengua"));
        assertEquals("Joshua 1:9", datos.getJSONArray("versos").getJSONObject(0).getString("cita"));
        assertEquals("The Bible", datos.getJSONObject("academia").getJSONObject("materia").getString("titulo"));
        assertEquals(3, datos.getJSONObject("academia").getJSONObject("materia").getInt("hechas"));
        assertEquals("The books", datos.getJSONObject("academia").getJSONObject("leccion").getString("titulo"));
    }

    @Test
    public void siYaVaPorOtraLeccionValeElTituloNuevoYSinCuentaNoQuedaNadaSuyo() throws Exception {
        JSONObject antes = new JSONObject("{lengua:'en',cuenta:{id:7},academia:{materia:{titulo:'The Bible'},leccion:{titulo:'The books'},ir:'/academia/leccion/a'}}");
        JSONObject otra = Datos.juntar(antes, new JSONObject("{cuenta:{id:7},academia:{materia:{titulo:'La Biblia'},leccion:{titulo:'Los autores'},ir:'/academia/leccion/b'}}"));
        assertEquals("Los autores", otra.getJSONObject("academia").getJSONObject("leccion").getString("titulo"));
        JSONObject sinCuenta = Datos.juntar(antes, new JSONObject("{cuenta:null,academia:null,viene:[]}"));
        assertTrue(sinCuenta.isNull("cuenta"));
        assertTrue(sinCuenta.isNull("academia"));
        assertEquals("en", sinCuenta.getString("lengua"));
    }

    @Test
    public void preguntaConLaSesionSoloSiEnsenaAlgoDeAlguien() throws Exception {
        assertTrue(Datos.conSesion(new JSONObject())); // recién instalada: todavía no se sabe
        assertTrue(Datos.conSesion(new JSONObject("{v:1,cuenta:{id:7}}")));
        assertFalse(Datos.conSesion(new JSONObject("{v:1,cuenta:null}")));
        assertFalse(Datos.conSesion(new JSONObject("{v:1}"))); // salió de su cuenta
        assertEquals("7", Datos.cuenta(new JSONObject("{cuenta:{id:7}}")));
        assertEquals("", Datos.cuenta(new JSONObject("{cuenta:null}")));
    }

    @Test
    public void unDatoNuloNoSeEscribeComoNull() throws Exception {
        assertEquals("", Datos.texto(new JSONObject("{lugar:null}"), "lugar"));
        assertEquals("", Datos.texto(null, "lugar"));
        assertEquals("", Datos.texto(new JSONObject(), "lugar"));
    }

    @Test
    public void laRachaSeCuentaEnElDiaDeTexasYLoDemasEnElDelTelefono() {
        long nocheEnTexas = Datos.instante("2027-01-02T05:30:00.000Z"); // 11:30 p. m. del día 1 en Texas; en Caracas ya es el día 2
        assertEquals("2027-01-01", Datos.diaDeTexas(nocheEnTexas));
        assertEquals(2, Datos.diaDelAno(nocheEnTexas));
        assertEquals(1, Datos.diaDelAno(Datos.instante("2027-01-01T04:00:00.000Z")));
        assertEquals(366, Datos.diaDelAno(Datos.instante("2029-01-01T03:59:00.000Z")));
    }

    @Test
    public void deEstaNocheAMananaTempranoHayUnDia() {
        long noche = Datos.instante("2027-01-08T03:30:00.000Z"); // 11:30 p. m. en Caracas
        assertEquals(0, Datos.diasEntre(noche, Datos.instante("2027-01-08T03:59:00.000Z")));
        assertEquals(1, Datos.diasEntre(noche, Datos.instante("2027-01-08T12:00:00.000Z")));
        assertEquals(2, Datos.diasEntre(noche, Datos.instante("2027-01-09T04:30:00.000Z")));
    }

    @Test
    public void unaHoraQueNoSeEntiendeYaPaso() {
        assertEquals(0, Datos.instante(""));
        assertEquals(0, Datos.instante("mañana"));
        assertFalse(Datos.instante("2027-01-08T12:00:00.000Z") == 0);
    }

    @Test
    public void escogeLaFormaQueCabeMasParecida() {
        BaseWidget.Forma[] radio = { new BaseWidget.Forma(110, 100, null), new BaseWidget.Forma(180, 40, null), new BaseWidget.Forma(250, 106, null) };
        assertEquals(radio[1], BaseWidget.laQueCabe(radio, 276, 57)); // una fila
        assertEquals(radio[2], BaseWidget.laQueCabe(radio, 330, 220)); // dos filas
        assertEquals(radio[0], BaseWidget.laQueCabe(radio, 200, 220)); // dos por dos
        assertEquals(radio[0], BaseWidget.laQueCabe(radio, 60, 40)); // no cabe ninguna
    }
}
