#!/usr/bin/env bash
# Deja listas las herramientas para armar la app en una computadora con Ubuntu (o en la nube). Se corre una vez.
#
#   aapt2, zipalign y apksigner   paquetes de Ubuntu
#   android-framework-res         los temas y atributos de Android 13 (Ubuntu); los de Android 15 no los lee este aapt2
#   android-all                   las clases de Android 15, publicadas en Maven Central
#   r8 (trae d8)                  el compilador de Google que convierte Java en código de Android
#
# No hace falta el SDK completo de Android ni Android Studio. También pide Java 17 o más nuevo y Python con Pillow.
set -euo pipefail

DESTINO="${ANDROID_ENSAYO:-/opt/android-ensayo}"

descarga() {   # archivo, dirección, huella
  local archivo="$DESTINO/$1"
  if ! echo "$3  $archivo" | sha256sum --check --status 2>/dev/null; then
    curl --fail --silent --show-error --location --output "$archivo" "$2"
    echo "$3  $archivo" | sha256sum --check --quiet
  fi
}

mkdir -p "$DESTINO"
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends aapt zipalign apksigner android-framework-res

descarga android-all-15.jar \
  https://repo1.maven.org/maven2/org/robolectric/android-all/15-robolectric-13954326/android-all-15-robolectric-13954326.jar \
  e17105f6c432357e6bb278a527f8e848d01fc56ccee01be77725bea23d871990
descarga r8.jar \
  https://storage.googleapis.com/r8-releases/raw/8.9.35/r8lib.jar \
  204b2fc2b0f4e888dc0ef748b58090def1bf4185068d36abbb94841dbc7107a8

echo "Listo: herramientas en $DESTINO"
