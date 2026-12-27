/* Hace un paso; si falla, lo dice en la consola y deja seguir a los demás. */
export function intenta(paso) {
  try {
    return paso();
  } catch (error) {
    console.error(error);
  }
}
