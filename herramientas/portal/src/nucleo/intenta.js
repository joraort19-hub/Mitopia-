export function intenta(paso) {
  try {
    return paso();
  } catch (error) {
    console.error(error);
  }
}
