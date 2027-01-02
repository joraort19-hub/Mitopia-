// Una cuenta con de todo (con_de_todo.json) para las pruebas que recorren las páginas: tres Mitpets, dinero, comida, tienda y jardín.
const fs = require('node:fs');
const path = require('node:path');
const arnes = require('../../juegos3d/prueba/arnes.cjs');

/** Lo que trae guardado el navegador de quien llega: «cuenta», con sesión; «visita», lo mismo sin ella; «nuevo», nada. */
function estadoDe(quien) {
  if (quien === 'nuevo') return { cookies: [], origins: [] };
  const estado = arnes.cuentaDePrueba(), [origen] = estado.origins;
  const guardado = new Map(origen.localStorage.map(({ name, value }) => [name, value]));
  const cuenta = Object.keys(JSON.parse(guardado.get('mitopia_cuentas')))[0];
  const { pets } = JSON.parse(guardado.get(`mitopia_v1:${cuenta}:pets`)), { clasico } = JSON.parse(guardado.get(`mitopia_v1:${cuenta}`));
  const partida = JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(__dirname, 'con_de_todo.json'), 'utf8')), pets, clasico });
  const suyo = quien === 'visita' ? { 'mitopia_v1:visita': partida }
    : { mitopia_cuentas: guardado.get('mitopia_cuentas'), mitopia_sesion: cuenta, [`mitopia_v1:${cuenta}`]: partida };
  origen.localStorage = Object.entries(suyo).map(([name, value]) => ({ name, value }));
  return estado;
}

module.exports = { estadoDe, conDeTodo: () => estadoDe('cuenta') };
