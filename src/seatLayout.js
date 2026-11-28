/**
 * Plano de 40 plazas inspirado en la captura facilitada por el usuario.
 * El identificador persistido permanece en 1..40 (compatibilidad localStorage).
 * En la planta baja, los IDs 29..40 se presentan como números 32..43.
 * Los números visibles 29, 30 y 31 NO existen en este modelo de 40 plazas.
 */
export const UPPER_ROWS = [
  [1, 2, 'TV', null, 3],
  [4, 5, null, null, 'STAIR'],
  [6, 7, null, null, null],
  [8, 9, null, null, 10],
  [11, 12, 'TV', null, 13],
  [14, 15, null, null, 16],
  [17, 18, null, null, 19],
  [20, 21, 'TV', null, 22],
  [23, 24, null, null, 25],
  [26, 27, null, null, 28],
];
export const LOWER_ROWS = [
  [null, null, null, 'STAIR', 'ARROW'],
  [32, 33, 'TV', null, 34],
  [35, 36, null, null, 37],
  [38, 39, null, null, 40],
  [41, 42, null, null, 43],
];
export const DISPLAY_SEATS = [...UPPER_ROWS, ...LOWER_ROWS]
  .flat().filter(n => typeof n === 'number');
export const visibleSeatNumber = (seatId) => seatId >= 29 && seatId <= 40 ? seatId + 3 : seatId;
export const internalSeatNumber = (visible) => visible >= 32 && visible <= 43 ? visible - 3 : visible;
export const isInternalSeat = (seat) => Number.isInteger(seat) && seat >= 1 && seat <= 40;
export const seatFloorName = (seat) => Number(seat) <= 28 ? 'Planta alta' : 'Planta baja';
export const seatWindowPosition = (seat) => {
  const shown = visibleSeatNumber(Number(seat));
  for(const row of [...UPPER_ROWS, ...LOWER_ROWS]) {
    const index = row.indexOf(shown);
    if(index >= 0) return index === 0 || index === 4 ? 'Ventana' : 'Pasillo';
  }
  return 'Pasillo';
};
