// Persistencia DEMOSTRATIVA local a un navegador, NO apta para varias personas en un servidor.
import { HOLD_MINUTES, seedOccupiedSeats } from './data.js';
import {isInternalSeat} from './seatLayout.js';
const KEY='tc_ihc_confirmed_v1';
const HOLD='tc_ihc_holds_v1';
const draftKey='tc_ihc_draft_v1';
function safeRead(storage,key,defaultValue){try{const x=storage.getItem(key);return x?JSON.parse(x):defaultValue}catch{return defaultValue}}
const read = (key,def)=>safeRead(localStorage,key,def);
const write = (key,v)=>localStorage.setItem(key,JSON.stringify(v));
export const getDraft = ()=>safeRead(sessionStorage,draftKey,null);
export const saveDraft = data=>{try{sessionStorage.setItem(draftKey,JSON.stringify(data))}catch{/* private-mode */}};
export const clearDraft = ()=>{try{sessionStorage.removeItem(draftKey)}catch{/* private-mode */}};
export function readConfirmed(){return read(KEY,[])}
export function readHolds(){
  const holds=read(HOLD,[]).filter(x=>x.expiresAt>Date.now());
  if(holds.length!==read(HOLD,[]).length)write(HOLD,holds);
  return holds;
}
export function heldBy(tripId){return readHolds().filter(x=>x.tripId===tripId)}
export function occupiedSeats(trip,ownerId){
  const base=new Set(seedOccupiedSeats(trip));
  readConfirmed().filter(x=>x.tripId===trip.id).forEach(x=>x.seats.forEach(s=>base.add(s)));
  readHolds().filter(x=>x.tripId===trip.id&&x.ownerId!==ownerId).forEach(x=>x.seats.forEach(s=>base.add(s)));
  return base;
}
export function reserveSeats(trip,seats,ownerId){
  if(!trip || !seats.length || !seats.every(isInternalSeat) || new Set(seats).size!==seats.length)return {ok:false,reason:'Selección de asientos inválida'};
  const taken=occupiedSeats(trip,ownerId);
  const conflict=seats.find(s=>taken.has(s));
  if(conflict)return {ok:false,reason:'El asiento ya no está disponible',seat:conflict};
  const expiresAt=Date.now()+HOLD_MINUTES*60*1000;
  const others=readHolds().filter(x=>x.ownerId!==ownerId);
  write(HOLD,[...others,{tripId:trip.id,seats:[...seats],ownerId,expiresAt}]);
  return {ok:true,expiresAt};
}
export const getOwnHold=(ownerId)=>readHolds().find(x=>x.ownerId===ownerId)||null;
export function releaseHold(ownerId){write(HOLD,readHolds().filter(x=>x.ownerId!==ownerId))}
export function completePayment(trip,seats,passengers,method,ownerId){
  const hold=getOwnHold(ownerId);
  if(!hold || hold.tripId!==trip.id || hold.seats.length!==seats.length || !seats.every(s=>hold.seats.includes(s)))return {ok:false,reason:'La reserva temporal venció o fue modificada'};
  const taken=occupiedSeats(trip,ownerId);
  if(seats.some(s=>taken.has(s)))return {ok:false,reason:'Uno de los asientos se ha ocupado',seat:seats.find(s=>taken.has(s))};
  const records=readConfirmed();
  const id='TC-'+new Date().getFullYear()+'-'+String(Date.now()).slice(-8)+'-'+Math.random().toString(36).slice(2,5).toUpperCase();
  const receipt={id,tripId:trip.id,trip,seats:[...seats],passengers:passengers.map(p=>({...p})),amount:trip.fare*passengers.length,method,createdAt:new Date().toISOString(),status:'CONFIRMADA · DEMOSTRACIÓN'};
  write(KEY,[...records,receipt]);
  releaseHold(ownerId);
  return {ok:true,receipt};
}
export const getReceipt=id=>readConfirmed().find(r=>r.id===id);
export const countAvailable=(trip,ownerId)=>trip.seats-occupiedSeats(trip,ownerId).size;
