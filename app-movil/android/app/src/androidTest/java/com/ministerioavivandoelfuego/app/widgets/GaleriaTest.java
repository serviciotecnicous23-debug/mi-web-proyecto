package com.ministerioavivandoelfuego.app.widgets;

import static org.junit.Assert.assertTrue;

import android.content.Context;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.text.Layout;
import android.view.ContextThemeWrapper;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.TextView;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import com.ministerioavivandoelfuego.app.R;
import com.ministerioavivandoelfuego.carro.AvisoDeSonido;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.function.Function;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.After;
import org.junit.Test;
import org.junit.runner.RunWith;

/**
 * Retrata los widgets con cada cosa que pueden enseñar, en los tamaños de un teléfono, en claro y en oscuro, en las siete lenguas y
 * con la letra grande, y comprueba que nada quede cortado, tampoco en el tamaño más justo de cada forma. Las fotos quedan en «Artifacts» (.github/workflows/app-movil.yml).
 */
@RunWith(AndroidJUnit4.class)
public class GaleriaTest {

    private static final int ANCHO = 360;
    private static final AvisoDeSonido CALLADA = new AvisoDeSonido("idle", "", "", "", true);
    private static final AvisoDeSonido CANCION = new AvisoDeSonido("playing", "Renuévame, Señor Jesús", "Coros de siempre", "", true);
    private static final AvisoDeSonido CONECTANDO = new AvisoDeSonido("connecting", "Radio Avivando el Fuego", "En vivo", "", true);
    private static final AvisoDeSonido LECCION = new AvisoDeSonido("playing", "Lección 3: La oración que Jesús enseñó a sus discípulos", "Academia Avivando el Fuego", "", false);

    private final Context app = InstrumentationRegistry.getInstrumentation().getTargetContext();
    private final List<String> cortados = new ArrayList<>();
    /** Los que terminan en «…»: se vale en un título largo; para mirarlos (recortados.txt). */
    private final List<String> recortados = new ArrayList<>();
    /** Mediodía en Texas del 7 de enero. */
    private final long ahora = Datos.instante("2027-01-07T18:00:00.000Z");

    @After
    public void limpiar() {
        Datos.guardar(app, new JSONObject());
    }

    @Test
    public void todosSeVenBien() throws Exception {
        String frances = "La charité est patiente, elle est pleine de bonté ; la charité n'est point envieuse ; la charité ne se vante point, elle ne s'enfle point d'orgueil, elle ne fait rien de malhonnête, elle ne cherche point son intérêt, elle ne s'irrite point, elle ne soupçonne point le mal ;";
        String criollo = "Moun ki gen renmen nan kè li gen pasyans, li gen bon kè, li p'ap anvye sò lòt moun. Li p'ap fè grandizè, li p'ap gonfle ak lògèy. Moun ki gen renmen nan kè li p'ap fè anyen ki pou fè moun wont, li p'ap chache avantaj pa l', li p'ap fè kòlè, li p'ap kenbe moun nan kè.";
        String ingles = "Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up, Doth not behave itself unseemly, seeketh not her own, is not easily provoked, thinketh no evil;";
        String portugues = "O amor é sofredor, é benigno; o amor não é invejoso; o amor não trata com leviandade, não se ensoberbece, não se porta com indecência, não busca os seus interesses, não se irrita, não suspeita mal;";
        String italiano = "E non vi conformate a questo secolo, ma siate trasformati mediante il rinnovamento della vostra mente, affinché conosciate per esperienza qual sia la volontà di Dio, la buona, accettevole e perfetta volontà.";
        String aleman = "Die Liebe ist langmütig und freundlich, die Liebe eifert nicht, die Liebe treibt nicht Mutwillen, sie blähet sich nicht, sie stellt sich nicht ungebärdig, sie suchet nicht das Ihre, sie lässt sich nicht erbittern, sie rechnet das Böse nicht zu;";
        String espanol = "No os conforméis a este siglo, sino transformaos por medio de la renovación de vuestro entendimiento, para que comprobéis cuál sea la buena voluntad de Dios, agradable y perfecta.";
        lamina("es", false, 1, espanol, "Romanos 12:2");
        lamina("es", true, 1, espanol, "Romanos 12:2");
        lamina("es", false, 1.3f, espanol, "Romanos 12:2"); // la letra más grande que deja poner Android hasta el 13
        lamina("en", false, 1, ingles, "1 Corinthians 13:4-5");
        lamina("pt", true, 1, portugues, "1 Coríntios 13:4-5");
        lamina("it", false, 1, italiano, "Romani 12:2");
        lamina("fr", false, 1, frances, "1 Corinthiens 13:4-5");
        lamina("fr", true, 1.3f, frances, "1 Corinthiens 13:4-5");
        lamina("ht", true, 1, criollo, "1 Korentyen 13:4-5");
        lamina("de", false, 1, aleman, "1. Korinther 13,4-5");
        lamina("de", true, 1.3f, aleman, "1. Korinther 13,4-5");
        try (FileOutputStream salida = new FileOutputStream(archivo("recortados.txt"))) {
            salida.write(String.join("\n", recortados).getBytes(StandardCharsets.UTF_8));
        }
        assertTrue("Textos cortados: " + cortados, cortados.isEmpty());
    }

    private JSONObject datos(String lengua, String verso, String cita, String academia, String viene, String vivo) throws Exception {
        JSONArray versos = new JSONArray();
        for (int i = 0; i < 31; i++) versos.put(new JSONObject().put("cita", cita).put("texto", verso).put("ir", "/biblioteca"));
        return new JSONObject("{v:1,cuenta:{id:1},academia:" + academia + ",viene:" + viene + ",vivo:" + vivo + "}").put("lengua", lengua).put("versos", versos);
    }

    private void lamina(String lengua, boolean oscuro, float letra, String verso, String cita) throws Exception {
        Configuration como = new Configuration(app.getResources().getConfiguration());
        como.uiMode = (como.uiMode & ~Configuration.UI_MODE_NIGHT_MASK) | (oscuro ? Configuration.UI_MODE_NIGHT_YES : Configuration.UI_MODE_NIGHT_NO);
        como.densityDpi = 320; // el teléfono simulado dibuja con pocos puntos: así las fotos salen nítidas
        como.fontScale = letra;
        Context pantalla = new ContextThemeWrapper(app.createConfigurationContext(como), android.R.style.Theme_DeviceDefault);
        float dp = pantalla.getResources().getDisplayMetrics().density;
        List<Bitmap> fotos = new ArrayList<>();

        String estudiar = "{paso:'estudiar',materia:{titulo:'Fundamentos de la vida cristiana',nivel:%d,hechas:%d,lecciones:10},leccion:{titulo:'%s',n:%d},racha:{dias:%d,ultima:'%s',hasta:'2027-01-08'},ir:'/academia/leccion/x'}";
        String oracion = "La oración que Jesús enseñó a sus discípulos";
        String cosas = "[{tipo:'evento',titulo:'Noche de adoración y alabanza en familia',cuando:'2027-01-08T01:00:00.000Z',hasta:'2027-01-08T04:00:00.000Z',lugar:'Templo principal',ir:'/eventos'},"
            + "{tipo:'oracion',titulo:'Cadena de oración',cuando:'2027-01-09T02:30:00.000Z',hasta:'2027-01-09T05:00:00.000Z',lugar:'',ir:'/oracion'},"
            + "{tipo:'evento',titulo:'Retiro de jóvenes',cuando:'2027-01-16T15:00:00.000Z',hasta:'2027-01-17T01:00:00.000Z',lugar:'Campamento Monte Sión',ir:'/eventos'}]";
        String enRadio = "{que:'radio',titulo:'Despertar con Dios',con:'Ana Gómez',desde:null,ir:'/radio'}";
        String enLaWeb = "{que:'transmision',titulo:'Culto de domingo',con:'',desde:null,ir:'/en-vivo'}";

        // la radio
        Datos.guardar(app, datos(lengua, verso, cita, "null", "[]", "null"));
        fotos.add(foto(pantalla, new WidgetRadio(), CALLADA, 276, 57));
        fotos.add(foto(pantalla, new WidgetRadio(), CANCION, 328, 80));
        fotos.add(foto(pantalla, new WidgetRadio(), CONECTANDO, 328, 102));
        fotos.add(foto(pantalla, new WidgetRadio(), LECCION, 328, 150));
        Datos.guardar(app, datos(lengua, verso, cita, "null", "[]", enRadio));
        fotos.add(foto(pantalla, new WidgetRadio(), CALLADA, 328, 80));
        fotos.add(juntas(foto(pantalla, new WidgetRadio(), CALLADA, 160, 160), foto(pantalla, new WidgetRadio(), CANCION, 160, 160), dp));
        // en vivo, y el locutor no escribió cuál es el programa
        Datos.guardar(app, datos(lengua, verso, cita, "null", "[]", "{que:'radio',titulo:'',con:'',desde:null,ir:'/radio'}"));
        fotos.add(juntas(foto(pantalla, new WidgetRadio(), CALLADA, 130, 120), foto(pantalla, new WidgetRadio(), CALLADA, 190, 80), dp)); // en dos casillas no cabe el nombre
        // la academia
        for (String academia : new String[] {
            "null",
            "{paso:'inscribirse',materia:null,leccion:null,racha:null,ir:'/academia/inscripcion?empezar=1'}",
            "{paso:'elegir',materia:{titulo:'Introducción al Nuevo Testamento',nivel:2,hechas:0,lecciones:12},leccion:null,racha:null,ir:'/academia/salon'}",
            String.format(estudiar, 1, 3, oracion, 4, 5, "2027-01-07"),
            String.format(estudiar, 4, 0, "Qué es la Biblia", 1, 1, "2027-01-06"),
            "{paso:'estudiar',materia:{titulo:'Homilética',nivel:0,hechas:10,lecciones:10},leccion:null,racha:{dias:128,ultima:'2027-01-07',hasta:'2027-01-08'},ir:'/academia/materia/x'}",
        }) {
            Datos.guardar(app, datos(lengua, verso, cita, academia, "[]", "null"));
            boolean bajo = academia.contains("hechas:3") || academia.contains("paso:'i");
            fotos.add(foto(pantalla, new WidgetAcademia(), CALLADA, bajo ? 276 : 328, bajo ? 117 : 156));
            if (academia.contains("leccion:{")) fotos.add(juntas(foto(pantalla, new WidgetAcademia(), CALLADA, 160, 160), foto(pantalla, new WidgetAcademia(), CALLADA, 130, 117), dp));
        }
        // el versículo y lo que viene
        fotos.add(foto(pantalla, new WidgetVersiculo(), CALLADA, 276, 117));
        fotos.add(foto(pantalla, new WidgetVersiculo(), CALLADA, 328, 180));
        Datos.guardar(app, new JSONObject());
        fotos.add(foto(pantalla, new WidgetVersiculo(), CALLADA, 328, 130)); // recién instalada
        Datos.guardar(app, datos(lengua, verso, cita, "null", "[]", "null"));
        Bitmap vacio = foto(pantalla, new WidgetViene(), CALLADA, 160, 160);
        fotos.add(juntas(foto(pantalla, new WidgetVersiculo(), CALLADA, 160, 160), vacio, dp));
        Datos.guardar(app, datos(lengua, verso, cita, "null", cosas, "null"));
        fotos.add(foto(pantalla, new WidgetViene(), CALLADA, 328, 200));
        Datos.guardar(app, datos(lengua, verso, cita, "null", cosas, enLaWeb));
        fotos.add(foto(pantalla, new WidgetViene(), CALLADA, 328, 150));
        Datos.guardar(app, datos(lengua, verso, cita, "null", cosas, enRadio));
        fotos.add(foto(pantalla, new WidgetViene(), CALLADA, 276, 57));
        Datos.guardar(app, datos(lengua, verso, cita, "null", cosas, "null"));
        fotos.add(foto(pantalla, new WidgetViene(), CALLADA, 276, 57));
        Datos.guardar(app, datos(lengua, verso, cita, "null", new JSONArray(cosas).remove(0) == null ? "[]" : "[" + new JSONArray(cosas).get(2) + "]", "null"));
        fotos.add(foto(pantalla, new WidgetViene(), CALLADA, 160, 160));
        // los accesos
        fotos.add(foto(pantalla, new WidgetAccesos(), CALLADA, 328, 90));
        fotos.add(foto(pantalla, new WidgetAccesos(), CALLADA, 276, 57));
        if (letra > 1) { // los ejemplos no dependen de la letra: el teléfono los enseña a escala
            guardar(lengua + (oscuro ? "-oscuro" : "-claro") + "-letra-grande", fotos, dp, oscuro);
            return;
        }
        // los ejemplos de la lista de widgets del teléfono
        como.setLocale(Locale.forLanguageTag(lengua));
        Context enSuLengua = new ContextThemeWrapper(app.createConfigurationContext(como), android.R.style.Theme_DeviceDefault);
        String[] nombres = { "radio", "academia", "versiculo", "viene", "accesos" };
        int[] pantallas = { R.layout.widget_radio, R.layout.widget_academia_muestra, R.layout.widget_versiculo, R.layout.widget_viene_muestra, R.layout.widget_accesos };
        int[] altos = { 80, 156, 156, 110, 90 };
        for (int i = 0; i < nombres.length; i++) {
            Bitmap ejemplo = ejemplo(enSuLengua, pantallas[i], 328, altos[i]);
            fotos.add(ejemplo);
            // las de Android 11 o menos son una foto (res/drawable-nodpi/w_muestra_*.webp)
            if (lengua.equals("es") && !oscuro) guardar("muestra-" + nombres[i], ejemplo);
        }
        guardar(lengua + (oscuro ? "-oscuro" : "-claro"), fotos, dp, oscuro);
    }

    /** El widget en ese tamaño y, sin retratarlo, en el más justo de cada una de sus formas: ahí es donde algo no cabe. */
    private Bitmap foto(Context pantalla, BaseWidget widget, AvisoDeSonido sonido, int ancho, int alto) {
        String cual = widget.getClass().getSimpleName() + " " + Datos.texto(Datos.leer(app), "lengua") + " ×" + pantalla.getResources().getConfiguration().fontScale;
        BaseWidget.Forma[] formas = widget.formas(new Pintor(pantalla, sonido, ahora));
        for (BaseWidget.Forma forma : formas) medir(pantalla, cual, forma.ancho, forma.alto, (marco) -> forma.dibujo.apply(pantalla, marco), null);
        return retrato(pantalla, cual, ancho, alto, (marco) -> BaseWidget.laQueCabe(formas, ancho, alto).dibujo.apply(pantalla, marco));
    }

    private Bitmap ejemplo(Context pantalla, int cual, int ancho, int alto) {
        String nombre = pantalla.getResources().getResourceEntryName(cual) + " " + pantalla.getResources().getConfiguration().getLocales().get(0).getLanguage();
        return retrato(pantalla, nombre, ancho, alto, (marco) -> LayoutInflater.from(pantalla).inflate(cual, marco, false));
    }

    private Bitmap retrato(Context pantalla, String cual, int ancho, int alto, Function<FrameLayout, View> dibujo) {
        float dp = pantalla.getResources().getDisplayMetrics().density;
        Bitmap foto = Bitmap.createBitmap(Math.round(ancho * dp), Math.round(alto * dp), Bitmap.Config.ARGB_8888);
        medir(pantalla, cual, ancho, alto, dibujo, foto);
        return foto;
    }

    private void medir(Context pantalla, String cual, int ancho, int alto, Function<FrameLayout, View> dibujo, Bitmap foto) {
        float dp = pantalla.getResources().getDisplayMetrics().density;
        int w = Math.round(ancho * dp);
        int h = Math.round(alto * dp);
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            FrameLayout marco = new FrameLayout(pantalla);
            View vista = dibujo.apply(marco);
            marco.addView(vista, new FrameLayout.LayoutParams(w, h));
            // dos veces: el tamaño de la letra se ajusta después de la primera
            for (int i = 0; i < 2; i++) {
                marco.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(h, View.MeasureSpec.EXACTLY));
                marco.layout(0, 0, w, h);
            }
            if (foto != null) marco.draw(new Canvas(foto));
            mirar(vista, cual + " " + ancho + "×" + alto + (foto == null ? " justo" : ""), h, foto != null);
        });
    }

    /** Lo que no cabe a lo alto, o se sale de donde está, es un error; y un título vacío, también. A lo ancho, los textos terminan en «…». */
    private void mirar(View vista, String donde, int alto, boolean conFoto) {
        if (vista.getVisibility() != View.VISIBLE) return;
        if (vista instanceof ViewGroup) {
            ViewGroup grupo = (ViewGroup) vista;
            for (int i = 0; i < grupo.getChildCount(); i++) {
                View dentro = grupo.getChildAt(i);
                if (dentro.getVisibility() == View.VISIBLE && (dentro.getTop() < -1 || dentro.getBottom() > grupo.getHeight() + 1)) {
                    cortados.add(donde + ": " + dentro.getClass().getSimpleName() + " se sale (de " + dentro.getTop() + " a " + dentro.getBottom() + " en " + grupo.getHeight() + ")");
                }
                mirar(dentro, donde, alto, conFoto);
            }
            return;
        }
        if (!(vista instanceof TextView)) return;
        if (((TextView) vista).length() == 0) {
            if (vista.getId() == R.id.titulo) cortados.add(donde + ": el título está vacío");
            return;
        }
        TextView texto = (TextView) vista;
        Layout letras = texto.getLayout();
        int sitio = texto.getHeight() - texto.getCompoundPaddingTop() - texto.getCompoundPaddingBottom();
        int[] lugar = new int[2];
        int abajo = texto.getHeight();
        for (View v = texto; v.getParent() instanceof View; v = (View) v.getParent()) abajo += v.getTop();
        int ultima = letras == null ? -1 : letras.getLineCount() - 1;
        if (conFoto && ultima >= 0 && letras.getEllipsisCount(ultima) > 0) recortados.add(donde + ": «" + texto.getText() + "»");
        if (letras == null || letras.getHeight() > sitio + 1 || abajo > alto + 1) {
            cortados.add(donde + ": «" + texto.getText() + "» necesita " + (letras == null ? "?" : letras.getHeight()) + " y tiene " + sitio + " (termina en " + abajo + " de " + alto + ")");
        }
    }

    private static Bitmap juntas(Bitmap una, Bitmap otra, float dp) {
        Bitmap las = Bitmap.createBitmap(Math.round(ANCHO * dp) - Math.round(32 * dp), Math.max(una.getHeight(), otra.getHeight()), Bitmap.Config.ARGB_8888);
        Canvas lienzo = new Canvas(las);
        lienzo.drawBitmap(una, 0, 0, null);
        lienzo.drawBitmap(otra, las.getWidth() - otra.getWidth(), 0, null);
        return las;
    }

    /** En dos columnas, para verlas de un vistazo. */
    private void guardar(String nombre, List<Bitmap> fotos, float dp, boolean oscuro) throws Exception {
        int hueco = Math.round(14 * dp);
        int ancho = Math.round(ANCHO * dp);
        int total = hueco;
        for (Bitmap foto : fotos) total += foto.getHeight() + hueco;
        int tope = total / 2 + hueco;
        int[] alto = { hueco, hueco };
        Bitmap lamina = Bitmap.createBitmap(ancho * 2, tope + Math.round(200 * dp), Bitmap.Config.ARGB_8888);
        Canvas lienzo = new Canvas(lamina);
        lienzo.drawColor(oscuro ? Color.rgb(28, 34, 46) : Color.rgb(150, 176, 190));
        for (Bitmap foto : fotos) {
            int columna = alto[0] + foto.getHeight() <= tope ? 0 : 1;
            lienzo.drawBitmap(foto, columna * ancho + Math.round(16 * dp), alto[columna], new Paint(Paint.FILTER_BITMAP_FLAG));
            alto[columna] += foto.getHeight() + hueco;
        }
        guardar("widgets-" + nombre, lamina);
    }

    private void guardar(String nombre, Bitmap foto) throws Exception {
        try (FileOutputStream salida = new FileOutputStream(archivo(nombre + ".png"))) {
            foto.compress(Bitmap.CompressFormat.PNG, 100, salida);
        }
    }

    private File archivo(String nombre) {
        String carpeta = InstrumentationRegistry.getArguments().getString("additionalTestOutputDir");
        File donde = carpeta == null ? app.getExternalFilesDir(null) : new File(carpeta);
        donde.mkdirs();
        return new File(donde, nombre);
    }
}
