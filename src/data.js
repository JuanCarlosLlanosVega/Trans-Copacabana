import {seatFloorName, seatWindowPosition} from './seatLayout.js';
export {visibleSeatNumber, internalSeatNumber, DISPLAY_SEATS} from './seatLayout.js';
// Catálogo ACADÉMICO. Sustituir por los datos reales del código fuente original cuando esté disponible.
export const cities = [
  'Beni', 'Chuquisaca', 'Cochabamba', 'La Paz', 'Oruro', 'Pando', 'Potosí', 'Santa Cruz de la Sierra', 'Tarija'
];
export const terminal = {
  'La Paz': 'Terminal de Buses', 'Santa Cruz de la Sierra': 'Terminal Bimodal',
  'Cochabamba': 'Terminal de Buses', 'Oruro':'Terminal de Buses',
  'Potosí':'Terminal Interdepartamental', 'Sucre': 'Terminal de Buses',
  'Tarija':'Terminal de Buses', 'Beni':'Terminal de Buses', 'Pando':'Terminal de Buses',
  'Chuquisaca':'Terminal de Buses'
};
export const routePairs = [
  ['La Paz', 'Santa Cruz de la Sierra'], ['Cochabamba', 'Santa Cruz de la Sierra'],
  ['La Paz', 'Cochabamba'], ['Cochabamba', 'La Paz'], ['Santa Cruz de la Sierra', 'Cochabamba'],
  ['La Paz','Oruro'], ['Oruro','La Paz'], ['Cochabamba','Oruro'], ['Oruro','Cochabamba'],
  ['Santa Cruz de la Sierra','La Paz'], ['Tarija','Santa Cruz de la Sierra'], ['Santa Cruz de la Sierra','Tarija'],
  ['Potosí','La Paz'], ['La Paz','Potosí'], ['Cochabamba','Potosí'], ['Potosí','Cochabamba']
];
export const timeTemplates = [
  { time: '20:00', busType:'Bus cama · 2 pisos', fare: 220, features:'Asientos reclinables · 2 pisos' },
  { time: '21:00', busType:'Bus cama · 2 pisos', fare: 240, features:'Servicio cama · 2 pisos' },
  { time: '22:00', busType:'Bus semicama · 2 pisos', fare: 180, features:'Servicio semicama · 2 pisos' }
];
export const SEAT_COUNT = 40;
export const MAX_PASSENGERS = 6;
export const HOLD_MINUTES = 30;
export const isoLocal = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};
export const dateFromIso = (iso) => new Date(`${iso}T12:00:00`);
export const formatDate = (iso) => dateFromIso(iso).toLocaleDateString('es-BO',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
export const defaultDate = () => {const d=new Date();d.setDate(d.getDate()+6);return isoLocal(d)};
export const isValidTravelDate = (iso) => Boolean(iso) && iso >= isoLocal(new Date());
export const formatMoney = (value) => `Bs ${Number(value||0).toLocaleString('es-BO')}`;
export const journeyId = (origin,destination,date,index) => [origin,destination,date,index].map(x=>String(x).replaceAll('|','')).join('|');
export function createTrips(search){
  const {origin,destination,date,passengers} = search;
  if (!isValidTravelDate(date) || !origin || !destination || origin===destination || !routePairs.some(([a,b])=>a===origin&&b===destination)) return [];
  // Horarios ficticios: no interpretarlos como oferta real de Trans Copacabana.
  return timeTemplates.map((item,index)=>({
    ...item, index, id:journeyId(origin,destination,date,index), origin,destination,date,
    originTerminal: terminal[origin]||'Terminal de Buses', destinationTerminal:terminal[destination]||'Terminal de Buses',
    passengers:Number(passengers), seats: SEAT_COUNT, company:'Trans Copacabana'
  }));
}
export const seedOccupiedSeats = (trip) => {
  if (!trip) return [];
  return trip.index===0 ? [1,2,5,6,9,10,13,14,17,18,21,22,25,26,29,30] : trip.index===1 ? [1,2,7,8,9,10,17,18,21,22,23,24,25,26,29,30,33,34] : [1,2,5,6,9,10,13,14,17,18,21,22,25,26,29,30];
};
export const seatFloor = seatFloorName;
export const seatPosition = seatWindowPosition;
export const cleanCI = value => String(value||'').replace(/\s/g,'').toUpperCase();
export const maskCI = value=>{const v=cleanCI(value);return v?('*'.repeat(Math.max(1,v.length-2))+v.slice(-2)):'—';};
export function validatePassenger(p){
  const errors={};
  if(!String(p.name||'').trim() || String(p.name||'').trim().split(/\s+/).length<2)errors.name='Nombre incompleto: ingresa nombre y apellido.';
  else if(!/^[\p{L}\p{M} ]+$/u.test(String(p.name||'')))errors.name='Solo se permiten letras y espacios.';
  if(!/^\d{5,12}$/.test(cleanCI(p.ci)))errors.ci='Ingresa un CI de 5 a 12 números, sin letras ni espacios.';
  if(!/^\d{8}$/.test(String(p.phone||'').trim()))errors.phone='El teléfono debe contener 8 dígitos.';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(p.email||'').trim()))errors.email='Correo inválido. Ej.: maria@correo.com';
  return errors;
}
export const isPassengerValid = (p)=>Object.keys(validatePassenger(p)).length===0;
export const makeBlankPassengers = n=>Array.from({length:n},()=>({name:'',ci:'',phone:'',email:''}));
export const remaining = (until)=>Math.max(0,Math.ceil((Number(until||0)-Date.now())/1000));
