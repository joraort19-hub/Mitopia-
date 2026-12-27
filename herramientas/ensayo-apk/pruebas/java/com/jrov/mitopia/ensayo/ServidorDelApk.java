package com.jrov.mitopia.ensayo;

import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.util.Properties;
import java.util.concurrent.Executors;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;

/**
 * Entrega en la computadora lo mismo que entrega la app en el celular: lee los archivos del APK terminado y usa las
 * mismas reglas (Rutas). Así las pruebas de navegador revisan el APK, no la carpeta del sitio.
 * Uso: java ServidorDelApk apk tipos.properties — escribe el puerto en la salida.
 */
final class ServidorDelApk {
    public static void main(String[] datos) throws IOException {
        ZipFile apk = new ZipFile(datos[0]);
        Properties tipos = new Properties();
        try (InputStream lista = java.nio.file.Files.newInputStream(java.nio.file.Path.of(datos[1]))) {
            tipos.load(lista);
        }
        Rutas rutas = new Rutas(tipos);
        HttpServer servidor = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        servidor.setExecutor(Executors.newFixedThreadPool(8));
        servidor.createContext("/", intercambio -> {
            String archivo = Rutas.archivo(intercambio.getRequestURI().getPath());
            ZipEntry hallado = apk.getEntry("assets/" + archivo);
            if (hallado == null && Rutas.gemelo(archivo) != null) {
                archivo = Rutas.gemelo(archivo);
                hallado = apk.getEntry("assets/" + archivo);
            }
            int estado = 200;
            if (hallado == null) {
                estado = 404;
                archivo = Rutas.archivo("/" + Rutas.NO_ENCONTRADA);
                hallado = apk.getEntry("assets/" + archivo);
            }
            byte[] contenido;
            try (InputStream entrada = apk.getInputStream(hallado)) {
                contenido = entrada.readAllBytes();
            }
            String codificacion = rutas.codificacion(archivo);
            intercambio.getResponseHeaders().set("Content-Type", rutas.tipo(archivo) + (codificacion == null ? "" : "; charset=" + codificacion));
            intercambio.sendResponseHeaders(estado, contenido.length == 0 ? -1 : contenido.length);
            intercambio.getResponseBody().write(contenido);
            intercambio.close();
        });
        servidor.start();
        System.out.println(servidor.getAddress().getPort());
    }
}
