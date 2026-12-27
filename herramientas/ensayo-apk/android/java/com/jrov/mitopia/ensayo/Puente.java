package com.jrov.mitopia.ensayo;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.widget.Toast;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Lo que las páginas pueden pedirle al celular, con los nombres que Mitopía ya usa en window.MitopiaApp. Solo lo que un
 * navegador haría por su cuenta y el de una app no: guardar y compartir. Lo demás (vibrar, sonar, guardar la partida)
 * lo hace la página como en Chrome, para que la prueba se parezca a lo que verán los jugadores.
 * Android llama a estos métodos fuera del hilo de la pantalla.
 */
final class Puente {
    static final String NOMBRE = "MitopiaApp";

    private static final String EN_BASE64 = ";base64,";

    private final Activity pantalla;
    private final Archivos archivos;
    private final Diario diario;

    Puente(Activity pantalla, Diario diario) {
        this.pantalla = pantalla;
        this.archivos = new Archivos(pantalla);
        this.diario = diario;
    }

    @JavascriptInterface
    public void guardarArchivo(String nombre, String texto) {
        guarda(nombre, "application/json", texto.getBytes(StandardCharsets.UTF_8));
    }

    /** @param datos la imagen como «data:tipo;base64,…» */
    @JavascriptInterface
    public void guardarImagen(String datos, String nombre) {
        guarda(nombre, tipo(datos), contenido(datos));
    }

    @JavascriptInterface
    public void compartir(String datos, String nombre, String texto) {
        String tipo = tipo(datos);
        Uri lugar = guarda(nombre, tipo, contenido(datos));
        if (lugar == null) return;
        Intent envio = new Intent(Intent.ACTION_SEND)
            .setType(tipo)
            .putExtra(Intent.EXTRA_STREAM, lugar)
            .putExtra(Intent.EXTRA_TEXT, texto)
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        pantalla.startActivity(Intent.createChooser(envio, pantalla.getString(R.string.compartir_con)));
    }

    private Uri guarda(String nombre, String tipo, byte[] contenido) {
        try {
            Uri lugar = archivos.guarda(nombre, tipo, contenido);
            avisa(pantalla.getString(Archivos.esImagen(tipo) ? R.string.guardado_imagen : R.string.guardado_archivo,
                pantalla.getString(R.string.carpeta)));
            return lugar;
        } catch (IOException | RuntimeException fallo) {      // el almacén de Android rechaza con excepciones muy distintas
            diario.anota("No se guardó «" + nombre + "»: " + fallo);
            avisa(pantalla.getString(R.string.no_se_guardo));
            return null;
        }
    }

    private void avisa(String texto) {
        pantalla.runOnUiThread(() -> Toast.makeText(pantalla, texto, Toast.LENGTH_LONG).show());
    }

    private static String tipo(String datos) {
        return datos.substring("data:".length(), datos.indexOf(EN_BASE64));
    }

    private static byte[] contenido(String datos) {
        return Base64.decode(datos.substring(datos.indexOf(EN_BASE64) + EN_BASE64.length()), Base64.DEFAULT);
    }
}
