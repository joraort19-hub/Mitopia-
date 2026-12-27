// Mitopía · preferencias de los juegos 3D que se guardan en el dispositivo (calidad, ahorro de batería, vibración).

const CLAVE = 'mj_ajustes';
export const CALIDADES = ['auto', 'alta', 'media', 'baja'];
export const NOMBRE_DE_CALIDAD = { auto: 'Automática', alta: 'Alta', media: 'Media', baja: 'Baja' };

const POR_OMISION = Object.freeze({ calidad: 'auto', ahorro: false, vibrar: true });

function almacen() {
  try { return window.localStorage; } catch (error) { return null; }
}

function limpia(crudo) {
  const ajustes = { ...POR_OMISION };
  if (crudo && CALIDADES.includes(crudo.calidad)) ajustes.calidad = crudo.calidad;
  if (crudo && typeof crudo.ahorro === 'boolean') ajustes.ahorro = crudo.ahorro;
  if (crudo && typeof crudo.vibrar === 'boolean') ajustes.vibrar = crudo.vibrar;
  return ajustes;
}

/** Lee las preferencias. La dirección de la página manda sobre lo guardado (`?calidad=baja`, `?baja`). */
export function leeAjustes(parametros = new URLSearchParams(location.search)) {
  let guardado = null;
  try { guardado = JSON.parse((almacen() && almacen().getItem(CLAVE)) || 'null'); } catch (error) { guardado = null; }
  const ajustes = limpia(guardado);
  if (parametros.has('baja')) ajustes.calidad = 'baja';
  if (CALIDADES.includes(parametros.get('calidad'))) ajustes.calidad = parametros.get('calidad');
  return ajustes;
}

export function guardaAjustes(ajustes) {
  try { almacen() && almacen().setItem(CLAVE, JSON.stringify(limpia(ajustes))); } catch (error) { /* modo privado: no se guarda */ }
}
