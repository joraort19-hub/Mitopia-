package com.jrov.mitopia.ensayo;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.ConsoleMessage;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import android.widget.Toast;

import java.util.Scanner;

/** La única pantalla: la franja de ensayo arriba y Mitopía abajo, tal como se ve en el navegador del celular. */
public final class MainActivity extends Activity {
    private static final String PAGINA_ABIERTA = "pagina";
    private static final int ELIGE_ARCHIVO = 1;
    private static final int TEXTO_AL_CIENTO = 100;

    private final Diario diario = new Diario();
    private Sitio sitio;
    private Panel panel;
    private PantallaCompleta pantallaCompleta;
    private String descargas;
    private ViewGroup marco;
    private WebView pagina;
    private ValueCallback<Uri[]> esperaArchivo;

    @Override
    protected void onCreate(Bundle guardado) {
        super.onCreate(guardado);
        setContentView(R.layout.pantalla);
        View franja = findViewById(R.id.franja);
        Margenes.acomoda(getWindow(), findViewById(R.id.pantalla), franja);

        sitio = new Sitio(this, diario);
        panel = new Panel(this, diario);
        pantallaCompleta = new PantallaCompleta(this);
        descargas = codigoDeDescargas();
        marco = findViewById(R.id.marco);

        TextView version = findViewById(R.id.franja_version);
        version.setText(getString(R.string.franja, getString(R.string.version)));
        franja.setOnClickListener(tocada -> panel.abre(pagina));

        WebView.setWebContentsDebuggingEnabled(true);      // es una app de pruebas: deja revisarla desde una computadora
        estrena();
        pagina.loadUrl(guardado == null ? Rutas.PORTADA : guardado.getString(PAGINA_ABIERTA, Rutas.PORTADA));
    }

    /** Pone una página en blanco, lista para abrir cualquier dirección. */
    private void estrena() {
        pagina = new WebView(this);
        WebSettings ajustes = pagina.getSettings();
        ajustes.setJavaScriptEnabled(true);
        ajustes.setDomStorageEnabled(true);
        ajustes.setTextZoom(TEXTO_AL_CIENTO);              // como Chrome: el tamaño de letra del celular no agranda la página
        pagina.addJavascriptInterface(new Puente(this, diario), Puente.NOMBRE);
        pagina.setWebViewClient(new Paginas());
        pagina.setWebChromeClient(new Ventana());
        marco.addView(pagina, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }

    private void cierra() {
        marco.removeView(pagina);
        pagina.destroy();
        pagina = null;
    }

    /** No la vuelve a abrir por su cuenta: quien prueba debe enterarse, y una página que falla siempre daría vueltas sin fin. */
    private void avisaQueSeCerro(String direccion, int motivo) {
        new AlertDialog.Builder(this)
            .setTitle(R.string.se_cerro_titulo)
            .setMessage(motivo)
            .setCancelable(false)
            .setNegativeButton(R.string.panel_portada, (dialogo, boton) -> pagina.loadUrl(Rutas.PORTADA))
            .setPositiveButton(R.string.se_cerro_reabrir, (dialogo, boton) -> pagina.loadUrl(direccion))
            .show();
    }

    @Override
    protected void onPause() {
        super.onPause();
        pagina.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        pagina.onResume();
    }

    @Override
    protected void onSaveInstanceState(Bundle guardado) {
        super.onSaveInstanceState(guardado);
        guardado.putString(PAGINA_ABIERTA, pagina.getUrl());
    }

    @Override
    protected void onDestroy() {
        cierra();
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (pantallaCompleta.abierta()) {
            pantallaCompleta.sal();
        } else if (pagina.canGoBack()) {
            pagina.goBack();
        } else {
            moveTaskToBack(true);
        }
    }

    @Override
    protected void onActivityResult(int pedido, int resultado, Intent datos) {
        super.onActivityResult(pedido, resultado, datos);
        if (pedido != ELIGE_ARCHIVO || esperaArchivo == null) return;
        esperaArchivo.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultado, datos));
        esperaArchivo = null;
    }

    private String codigoDeDescargas() {
        try (Scanner codigo = new Scanner(getResources().openRawResource(R.raw.descargas), "UTF-8")) {
            return codigo.useDelimiter("\\A").next();
        }
    }

    /** Qué se carga y qué pasa cuando una página se mueve, termina o se cae. */
    private final class Paginas extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView vista, WebResourceRequest pedido) {
            Uri direccion = pedido.getUrl();
            String esquema = direccion.getScheme();
            boolean deLaRed = "https".equals(esquema) || "http".equals(esquema);
            return deLaRed ? sitio.responde(direccion) : null;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView vista, WebResourceRequest pedido) {
            if (Sitio.esDelSitio(pedido.getUrl())) return false;
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, pedido.getUrl()));
            } catch (ActivityNotFoundException nadie) {
                Toast.makeText(MainActivity.this, R.string.sin_app, Toast.LENGTH_LONG).show();
            }
            return true;
        }

        @Override
        public void onPageCommitVisible(WebView vista, String direccion) {
            vista.evaluateJavascript(descargas, null);
        }

        @Override
        public void onPageFinished(WebView vista, String direccion) {
            vista.evaluateJavascript(descargas, null);     // si ya estaba puesto, no hace nada
        }

        @Override
        public boolean onRenderProcessGone(WebView vista, RenderProcessGoneDetail detalle) {
            String direccion = vista.getUrl() == null ? Rutas.PORTADA : vista.getUrl();
            diario.anota("La página se cerró sola (" + (detalle.didCrash() ? "falló" : "faltó memoria") + "): " + direccion);
            pantallaCompleta.sal();
            cierra();
            estrena();
            avisaQueSeCerro(direccion, detalle.didCrash() ? R.string.se_cerro_fallo : R.string.se_cerro_memoria);
            return true;
        }
    }

    /** Lo que en un navegador hace la ventana: anotar errores, elegir archivos y poner un juego en pantalla completa. */
    private final class Ventana extends WebChromeClient {
        @Override
        public boolean onConsoleMessage(ConsoleMessage mensaje) {
            if (mensaje.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                diario.anota(mensaje.message() + " (" + mensaje.sourceId().replace(Rutas.ORIGEN, "") + ":" + mensaje.lineNumber() + ")");
            }
            return false;
        }

        @Override
        public boolean onShowFileChooser(WebView vista, ValueCallback<Uri[]> espera, FileChooserParams pedido) {
            if (esperaArchivo != null) esperaArchivo.onReceiveValue(null);
            esperaArchivo = espera;
            // Cualquier tipo: muchos celulares no reconocen un .json y lo mostrarían apagado. La página revisa lo que recibe.
            Intent elige = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
            try {
                startActivityForResult(elige, ELIGE_ARCHIVO);
            } catch (ActivityNotFoundException nadie) {
                esperaArchivo = null;
                Toast.makeText(MainActivity.this, R.string.sin_app, Toast.LENGTH_LONG).show();
                return false;
            }
            return true;
        }

        @Override
        public void onShowCustomView(View vista, CustomViewCallback salida) {
            pantallaCompleta.entra(vista, salida);
        }

        @Override
        public void onHideCustomView() {
            pantallaCompleta.sal();
        }
    }
}
