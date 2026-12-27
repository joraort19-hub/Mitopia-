package com.jrov.mitopia.ensayo;

import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.os.Build;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.WebChromeClient.CustomViewCallback;
import android.widget.FrameLayout;

/** La pantalla completa de los juegos: tapa todo, acuesta el celular (como en Chrome) y al salir deja la app como estaba. */
final class PantallaCompleta {
    private final Activity pantalla;
    private final int barrasDeSiempre;
    private View juego;
    private CustomViewCallback alSalir;

    PantallaCompleta(Activity pantalla) {
        this.pantalla = pantalla;
        this.barrasDeSiempre = pantalla.getWindow().getDecorView().getSystemUiVisibility();
    }

    boolean abierta() {
        return juego != null;
    }

    void entra(View vista, CustomViewCallback salida) {
        if (abierta()) {
            salida.onCustomViewHidden();
            return;
        }
        juego = vista;
        alSalir = salida;
        juego.setBackgroundColor(Color.BLACK);
        ventana().addView(juego, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        muestraBarras(false);
        pantalla.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
    }

    void sal() {
        if (!abierta()) return;
        ventana().removeView(juego);
        juego = null;
        muestraBarras(true);
        pantalla.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
        alSalir.onCustomViewHidden();
        alSalir = null;
    }

    private ViewGroup ventana() {
        return (ViewGroup) pantalla.getWindow().getDecorView();
    }

    private void muestraBarras(boolean si) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
            ventana().setSystemUiVisibility(si ? barrasDeSiempre : barrasDeSiempre | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
            return;
        }
        WindowInsetsController barras = pantalla.getWindow().getInsetsController();
        if (si) {
            barras.show(WindowInsets.Type.systemBars());
        } else {
            barras.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            barras.hide(WindowInsets.Type.systemBars());
        }
    }
}
