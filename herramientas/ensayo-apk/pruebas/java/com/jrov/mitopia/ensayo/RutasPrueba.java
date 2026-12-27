package com.jrov.mitopia.ensayo;

import java.util.Properties;

/** Prueba las reglas de Rutas en la computadora. La corre prueba_app.py. */
final class RutasPrueba {
    private static void igual(Object esperado, Object salio) {
        if (!java.util.Objects.equals(esperado, salio)) throw new AssertionError("esperaba " + esperado + " y salió " + salio);
    }

    public static void main(String[] nada) {
        igual("www/index.html", Rutas.archivo("/"));
        igual("www/index.html", Rutas.archivo(""));
        igual("www/index.html", Rutas.archivo(null));
        igual("www/juegos.html", Rutas.archivo("/juegos.html"));
        igual("www/juegos3d/juego.html", Rutas.archivo("/juegos3d/juego.html"));

        igual("www/img/a.avif", Rutas.gemelo("www/img/a.webp"));
        igual(null, Rutas.gemelo("www/img/a.png"));

        Properties tipos = new Properties();
        tipos.setProperty("html", "text/html");
        tipos.setProperty("json", "application/json");
        tipos.setProperty("avif", "image/avif");
        Rutas rutas = new Rutas(tipos);
        igual("text/html", rutas.tipo("www/juegos.html"));
        igual("utf-8", rutas.codificacion("www/juegos.html"));
        igual("utf-8", rutas.codificacion("www/version.json"));
        igual("image/avif", rutas.tipo("www/img/a.b.avif"));
        igual(null, rutas.codificacion("www/img/a.avif"));
        igual("application/octet-stream", rutas.tipo("www/raro.xyz"));
        System.out.println("bien");
    }
}
