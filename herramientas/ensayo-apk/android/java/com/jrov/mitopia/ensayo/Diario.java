package com.jrov.mitopia.ensayo;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Date;
import java.util.Deque;
import java.util.List;
import java.util.Locale;
import java.text.SimpleDateFormat;

/** Los fallos que dejan las páginas mientras se prueba la versión. Le escriben varios hilos. */
final class Diario {
    private static final int CABEN = 40;

    private final Deque<String> fallos = new ArrayDeque<>();

    synchronized void anota(String fallo) {
        if (fallos.size() == CABEN) fallos.removeFirst();
        fallos.addLast(new SimpleDateFormat("HH:mm:ss", Locale.ROOT).format(new Date()) + " · " + fallo);
    }

    synchronized List<String> fallos() {
        return new ArrayList<>(fallos);
    }
}
