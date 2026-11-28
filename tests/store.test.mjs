import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrips,defaultDate} from '../src/data.js';
import {reserveSeats,occupiedSeats,completePayment,readConfirmed,releaseHold,getOwnHold} from '../src/store.js';
const fakeStorage=()=>{const data=new Map();return {getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k),clear:()=>data.clear()}};
globalThis.localStorage=fakeStorage();globalThis.sessionStorage=fakeStorage();
const trip=createTrips({origin:'La Paz',destination:'Santa Cruz de la Sierra',date:defaultDate(),passengers:1})[0];
const passenger={name:'María Fernanda Rojas',ci:'6543210',phone:'71234567',email:'maria@ejemplo.com'};
test('reserva un asiento y lo bloquea a otro usuario',()=>{
 const a=reserveSeats(trip,[12],'usuario-A');assert.equal(a.ok,true);assert.ok(a.expiresAt>Date.now());
 assert.equal(occupiedSeats(trip,'usuario-A').has(12),false);
 assert.equal(occupiedSeats(trip,'usuario-B').has(12),true);
 assert.equal(reserveSeats(trip,[12],'usuario-B').ok,false);
});
test('confirmación ficticia guarda operación y bloquea asiento confirmado',()=>{
 const x=completePayment(trip,[12],[passenger],'Tarjeta (simulada)','usuario-A');assert.equal(x.ok,true);
 assert.equal(x.receipt.amount,220);assert.ok(x.receipt.id.startsWith('TC-'));
 assert.equal(readConfirmed().length,1);assert.equal(occupiedSeats(trip,'usuario-Z').has(12),true);
 assert.equal(getOwnHold('usuario-A'),null);
});
test('liberar una reserva no confirmada',()=>{
 assert.equal(reserveSeats(trip,[16],'usuario-C').ok,true);
 releaseHold('usuario-C');assert.equal(getOwnHold('usuario-C'),null);
});
