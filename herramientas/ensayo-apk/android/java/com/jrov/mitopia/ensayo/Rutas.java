package com.jrov.mitopia.ensayo;

import java.util.Properties;

/**
 * Qué archivo de la app contesta cada dirección del sitio. Son solo reglas, sin nada de Android, para poder probarlas
 * en una computadora (pruebas/RutasPrueba.java).
 */
final class Rutas {
    /** El dominio que Google reserva para el contenido que va dentro de una app: nunca llega a una página de verdad. */
    static final String DOMINIO = "appassets.androidplatform.net";
    static final String ORIGEN = "https://" + DOMINIO + "/";
    static final String PORTADA = ORIGEN + "index.html";
    static final String NO_ENCONTRADA = "404.html";

    private static final String CARPETA = "www";
    private static final String TIPO_DESCONOCIDO = "application/octet-stream";

    private final Properties tipos;

    /** @param tipos extensión → tipo de contenido (res/raw/tipos.properties) */
    Rutas(Properties tipos) {
        this.tipos = tipos;
    }

    /** El archivo de la app para la ruta de una dirección, ya sin %XX. */
    static String archivo(String ruta) {
        String limpia = ruta == null || ruta.isEmpty() ? "/" : ruta;
        return CARPETA + (limpia.endsWith("/") ? limpia + "index.html" : limpia);
    }

    /**
     * El mismo dibujo en AVIF. Donde el sitio trae un dibujo en AVIF y en WebP, la fábrica solo empaca el AVIF (el que
     * usan los celulares de hoy); quien pida el WebP recibe su gemelo.
     */
    static String gemelo(String archivo) {
        return archivo.endsWith(".webp") ? archivo.substring(0, archivo.length() - "webp".length()) + "avif" : null;
    }

    String tipo(String archivo) {
        return tipos.getProperty(archivo.substring(archivo.lastIndexOf('.') + 1), TIPO_DESCONOCIDO);
    }

    /** Los textos del sitio van en UTF-8; a lo demás no se le pone codificación. */
    String codificacion(String archivo) {
        String tipo = tipo(archivo);
        return tipo.startsWith("text/") || tipo.equals("application/json") ? "utf-8" : null;
    }
}
