package com.jrov.mitopia.ensayo;

import android.app.Activity;
import android.app.ActivityManager;
import android.app.AlertDialog;
import android.content.Intent;
import android.view.View;
import android.webkit.WebView;
import android.widget.Button;
import android.widget.TextView;

/** El panel que abre la franja: qué versión se prueba, ir a la portada, mandar un informe y empezar de cero. */
final class Panel {
    private final Activity pantalla;
    private final Diario diario;

    Panel(Activity pantalla, Diario diario) {
        this.pantalla = pantalla;
        this.diario = diario;
    }

    void abre(WebView pagina) {
        View contenido = pantalla.getLayoutInflater().inflate(R.layout.panel, null);
        TextView version = contenido.findViewById(R.id.panel_version);
        version.setText(pantalla.getString(R.string.panel_version,
            pantalla.getString(R.string.version), pantalla.getString(R.string.armada)));
        int fallos = diario.fallos().size();
        Button informe = contenido.findViewById(R.id.panel_informe);
        informe.setText(fallos == 0
            ? pantalla.getString(R.string.panel_informe_limpio)
            : pantalla.getResources().getQuantityString(R.plurals.panel_informe, fallos, fallos));

        AlertDialog panel = new AlertDialog.Builder(pantalla)
            .setTitle(R.string.panel_titulo)
            .setView(contenido)
            .setNegativeButton(R.string.panel_cerrar, null)
            .create();
        alTocar(panel, contenido.findViewById(R.id.panel_portada), () -> pagina.loadUrl(Rutas.PORTADA));
        alTocar(panel, contenido.findViewById(R.id.panel_recargar), pagina::reload);
        alTocar(panel, informe, () -> mandaInforme(pagina.getUrl()));
        alTocar(panel, contenido.findViewById(R.id.panel_de_cero), this::preguntaPorEmpezarDeCero);
        panel.show();
    }

    private static void alTocar(AlertDialog panel, View boton, Runnable accion) {
        boton.setOnClickListener(tocado -> {
            panel.dismiss();
            accion.run();
        });
    }

    private void mandaInforme(String pagina) {
        Intent envio = new Intent(Intent.ACTION_SEND)
            .setType("text/plain")
            .putExtra(Intent.EXTRA_TEXT, Informe.escribe(pantalla, pagina, diario.fallos()));
        pantalla.startActivity(Intent.createChooser(envio, pantalla.getString(R.string.informe_enviar)));
    }

    private void preguntaPorEmpezarDeCero() {
        new AlertDialog.Builder(pantalla)
            .setTitle(R.string.de_cero_titulo)
            .setMessage(R.string.de_cero_texto)
            .setNegativeButton(R.string.de_cero_no, null)
            // Lo mismo que «Borrar datos» en los ajustes del celular: se lleva todo lo guardado y cierra la app.
            .setPositiveButton(R.string.de_cero_si, (dialogo, boton) ->
                pantalla.getSystemService(ActivityManager.class).clearApplicationUserData())
            .show();
    }
}
