import test from 'node:test';
import assert from 'node:assert/strict';
import {DISPLAY_SEATS,UPPER_ROWS,LOWER_ROWS,internalSeatNumber,visibleSeatNumber,isInternalSeat} from '../src/seatLayout.js';
import {validatePassenger,seatFloor,seedOccupiedSeats,createTrips,defaultDate} from '../src/data.js';
test('plano tiene 40 plazas únicas, 28 altas y 12 bajas',()=>{
 assert.equal(DISPLAY_SEATS.length,40);
 assert.equal(new Set(DISPLAY_SEATS).size,40);
 assert.equal(UPPER_ROWS.flat().filter(Number.isInteger).length,28);
 assert.equal(LOWER_ROWS.flat().filter(Number.isInteger).length,12);
 assert.deepEqual(DISPLAY_SEATS.slice(-12),[32,33,34,35,36,37,38,39,40,41,42,43]);
});
test('números visuales se corresponden con IDs persistidos en 1..40',()=>{
 for(let id=1;id<=40;id++){
   const shown=visibleSeatNumber(id);
   assert.ok(DISPLAY_SEATS.includes(shown));
   assert.equal(internalSeatNumber(shown),id);
   assert.equal(seatFloor(id),id<=28?'Planta alta':'Planta baja');
 }
 assert.equal(visibleSeatNumber(29),32);
 assert.equal(visibleSeatNumber(40),43);
 assert.equal(isInternalSeat(999),false);
});
test('asientos ocupados por simulación permanecen con los mismos IDs',()=>{
 const trip=createTrips({origin:'La Paz',destination:'Santa Cruz de la Sierra',date:defaultDate(),passengers:1})[0];
 assert.deepEqual(seedOccupiedSeats(trip),[1,2,5,6,9,10,13,14,17,18,21,22,25,26,29,30]);
});
test('nombres y CI validan letras y números según tipo',()=>{
 const p={name:'María Fernández',ci:'1234567',phone:'71234567',email:'maria@correo.com'};
 assert.deepEqual(validatePassenger(p),{});
 assert.ok(validatePassenger({...p,name:'María 12 Fernández'}).name);
 assert.ok(validatePassenger({...p,ci:'AB123456'}).ci);
 assert.ok(validatePassenger({...p,phone:'7123x567'}).phone);
});
