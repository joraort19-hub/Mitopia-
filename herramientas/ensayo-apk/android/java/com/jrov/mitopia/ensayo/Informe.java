package com.jrov.mitopia.ensayo;

import android.content.Context;
import android.content.pm.PackageInfo;
import android.os.Build;
import android.util.DisplayMetrics;
import android.webkit.WebView;

import java.util.List;

/** El texto que JROV manda cuando algo se ve mal: dónde estaba, en qué celular y qué falló. */
final class Informe {
    private Informe() { }

    static String escribe(Context contexto, String pagina, List<String> fallos) {
        DisplayMetrics pantalla = contexto.getResources().getDisplayMetrics();
        PackageInfo navegador = WebView.getCurrentWebViewPackage();
        StringBuilder informe = new StringBuilder()
            .append("Informe de Mitopía de ensayo\n")
            .append("Versión: ").append(contexto.getString(R.string.version))
            .append(" (huella ").append(contexto.getString(R.string.huella))
            .append(", armada el ").append(contexto.getString(R.string.armada)).append(")\n")
            .append("Página: ").append(pagina).append('\n')
            .append("Celular: ").append(Build.MANUFACTURER).append(' ').append(Build.MODEL)
            .append(" · Android ").append(Build.VERSION.RELEASE)
            .append(" · navegador ").append(navegador == null ? "desconocido" : navegador.versionName).append('\n')
            .append("Pantalla: ").append(Math.round(pantalla.widthPixels / pantalla.density))
            .append(" × ").append(Math.round(pantalla.heightPixels / pantalla.density)).append('\n')
            .append("Fallos anotados: ").append(fallos.size()).append('\n');
        for (String fallo : fallos) informe.append("- ").append(fallo).append('\n');
        return informe.append("\nLo que vi: ").toString();
    }
}
