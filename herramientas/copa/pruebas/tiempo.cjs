// Las pruebas de la Copa corren a la hora que necesitan: la página cree que es otro momento, y el reloj sigue andando.
const MOMENTOS = {
  antes: '2026-12-28T18:00:00Z',
  primerDia: '2026-12-29T18:20:00Z',
  enVivo: '2026-12-30T21:01:10Z',
  ultimoDia: '2026-12-31T20:20:00Z',
  despues: '2027-01-01T12:00:00Z',
};

/** Un guion para `antes` de `abre` (escenario.cjs): desde que se abre la página, es ese momento. */
const aLaHora = (momento) => new Function(`
  const Real = Date, salto = Real.parse('${MOMENTOS[momento] || momento}') - Real.now();
  window.Date = class extends Real {
    constructor(...partes) { super(...(partes.length ? partes : [Real.now() + salto])); }
    static now() { return Real.now() + salto; }
  };`);

module.exports = { MOMENTOS, aLaHora };
