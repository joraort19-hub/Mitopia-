package com.jrov.mitopia.ensayo;

import android.graphics.Insets;
import android.os.Build;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;

/**
 * Desde Android 15 las apps ocupan la pantalla entera, también detrás de la hora y de los botones. Aquí se deja libre ese
 * espacio, el de la cámara y el del teclado: la franja pinta el de arriba y la página queda completa en el resto.
 */
final class Margenes {
    private Margenes() { }

    static void acomoda(Window ventana, View pantalla, View franja) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            ventana.setDecorFitsSystemWindows(false);
        } else {
            pantalla.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        }
        pantalla.setOnApplyWindowInsetsListener((vista, ocupado) -> {
            Insets orillas = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R
                ? ocupado.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime())
                : ocupado.getSystemWindowInsets();
            franja.setPadding(0, orillas.top, 0, 0);
            vista.setPadding(orillas.left, 0, orillas.right, orillas.bottom);
            return ocupado;
        });
    }
}
