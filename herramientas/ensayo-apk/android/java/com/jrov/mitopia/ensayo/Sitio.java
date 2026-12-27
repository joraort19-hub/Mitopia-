package com.jrov.mitopia.ensayo;

import android.content.Context;
import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.WebResourceResponse;

import java.io.ByteArrayInputStream;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;
import java.util.Properties;

/** Entrega a la página los archivos de Mitopía que van dentro de la app, como lo haría el servidor del sitio. */
final class Sitio {
    private final AssetManager archivos;
    private final Rutas rutas;
    private final Diario diario;

    Sitio(Context contexto, Diario diario) {
        this.archivos = contexto.getAssets();
        this.rutas = new Rutas(tipos(contexto));
        this.diario = diario;
    }

    static boolean esDelSitio(Uri direccion) {
        return "https".equals(direccion.getScheme()) && Rutas.DOMINIO.equals(direccion.getHost());
    }

    /** La respuesta a lo que pide una página. Nada sale a la red: lo de fuera se rechaza aquí mismo y queda anotado. */
    WebResourceResponse responde(Uri direccion) {
        if (!esDelSitio(direccion)) {
            diario.anota("Pidió algo de internet y no se le dio: " + direccion);
            return respuesta("text/plain", "utf-8", 403, "Forbidden", nada());
        }
        String pedido = Rutas.archivo(direccion.getPath());
        try {
            return entrega(pedido);
        } catch (IOException falta) {
            diario.anota("Falta un archivo: " + direccion.getPath());
            return noEncontrada();
        }
    }

    private WebResourceResponse entrega(String pedido) throws IOException {
        String archivo = pedido;
        InputStream contenido;
        try {
            contenido = archivos.open(archivo);
        } catch (FileNotFoundException falta) {
            archivo = Rutas.gemelo(pedido);
            if (archivo == null) throw falta;
            contenido = archivos.open(archivo);
        }
        return respuesta(rutas.tipo(archivo), rutas.codificacion(archivo), 200, "OK", contenido);
    }

    private WebResourceResponse noEncontrada() {
        InputStream pagina;
        try {
            pagina = archivos.open(Rutas.archivo("/" + Rutas.NO_ENCONTRADA));
        } catch (IOException falta) {
            pagina = nada();
        }
        return respuesta("text/html", "utf-8", 404, "Not Found", pagina);
    }

    private static WebResourceResponse respuesta(String tipo, String codificacion, int estado, String razon, InputStream contenido) {
        return new WebResourceResponse(tipo, codificacion, estado, razon, Collections.singletonMap("Cache-Control", "no-store"), contenido);
    }

    private static InputStream nada() {
        return new ByteArrayInputStream(new byte[0]);
    }

    private static Properties tipos(Context contexto) {
        Properties tipos = new Properties();
        try (InputStream lista = contexto.getResources().openRawResource(R.raw.tipos)) {
            tipos.load(lista);
        } catch (IOException imposible) {
            throw new IllegalStateException("La app no trae su lista de tipos", imposible);
        }
        return tipos;
    }
}
