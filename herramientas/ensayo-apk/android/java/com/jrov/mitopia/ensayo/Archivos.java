package com.jrov.mitopia.ensayo;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.net.Uri;
import android.os.Environment;
import android.provider.MediaStore;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.OutputStream;

/** Guarda en el celular lo que descargan las páginas: las imágenes en la galería y lo demás en Descargas. */
final class Archivos {
    private final ContentResolver celular;
    private final String carpeta;

    Archivos(Context contexto) {
        this.celular = contexto.getContentResolver();
        this.carpeta = contexto.getString(R.string.carpeta);
    }

    static boolean esImagen(String tipo) {
        return tipo.startsWith("image/");
    }

    /** @return la dirección de lo guardado, que ya se puede compartir con otra app */
    Uri guarda(String nombre, String tipo, byte[] contenido) throws IOException {
        boolean imagen = esImagen(tipo);
        ContentValues ficha = new ContentValues();
        ficha.put(MediaStore.MediaColumns.DISPLAY_NAME, nombre);
        ficha.put(MediaStore.MediaColumns.MIME_TYPE, tipo);
        ficha.put(MediaStore.MediaColumns.RELATIVE_PATH,
            (imagen ? Environment.DIRECTORY_PICTURES : Environment.DIRECTORY_DOWNLOADS) + "/" + carpeta);
        Uri lugar = celular.insert(
            imagen ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI : MediaStore.Downloads.EXTERNAL_CONTENT_URI, ficha);
        if (lugar == null) throw new FileNotFoundException(nombre);
        try (OutputStream salida = celular.openOutputStream(lugar)) {
            salida.write(contenido);
        }
        return lugar;
    }
}
