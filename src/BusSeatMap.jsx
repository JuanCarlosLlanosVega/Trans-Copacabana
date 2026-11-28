import React from 'react';
import {LOWER_ROWS, UPPER_ROWS, internalSeatNumber, visibleSeatNumber} from './seatLayout.js';
import './BusSeatMap.css';

function BusSilhouette(){
  return <svg className="fleet-outline" viewBox="0 0 138 33" role="img" aria-label="Vista lateral de un bus">
    <path d="M5 15 L14 7 L100 7 L128 13 L131 25 L5 25Z" fill="#fff" stroke="#2b3540" strokeWidth="1.5" />
    <path d="M17 9H99L123 15H9Z" fill="#252b32"/><path d="M6 27H132" stroke="#777" strokeWidth="1.3"/>
    <circle cx="29" cy="26" r="5.2" fill="#fff" stroke="#252b32" strokeWidth="1.3"/><circle cx="108" cy="26" r="5.2" fill="#fff" stroke="#252b32" strokeWidth="1.3"/>
  </svg>;
}
function TV(){return <div className="seatmap-tv" role="img" aria-label="Televisor en el pasillo"><span>TV</span></div>}
function Stair(){return <div className="seatmap-stair" role="img" aria-label="Escaleras de acceso"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M3 45 A42 42 0 0 1 45 3 L45 45Z" fill="none" stroke="currentColor" strokeWidth="1.2"/><path d="M3 45L45 3M14 45L45 14M26 45L45 26M37 45L45 37" fill="none" stroke="#ad282e" strokeWidth="1"/></svg></div>}
function Entrance(){return <div className="seatmap-entry" role="img" aria-label="Acceso al bus"><span>⬅</span><i/><i/><i/></div>}

function SeatCell({cell,occupied,selected,onSeat}){
  if(cell===null)return <div className="seatmap-empty" aria-hidden="true"/>;
  if(cell==='TV')return <TV/>;
  if(cell==='STAIR')return <Stair/>;
  if(cell==='ARROW')return <Entrance/>;
  const id=internalSeatNumber(cell);
  const taken=occupied.has(id);
  const isChosen=selected.includes(id);
  return <button
    type="button"
    className={'seatmap-seat '+(taken?'seatmap-occupied':isChosen?'seatmap-selected':'seatmap-free')}
    disabled={taken}
    aria-label={`Asiento ${cell}, ${taken?'ocupado':isChosen?'seleccionado':'disponible'}`}
    aria-pressed={isChosen}
    title={`Asiento ${cell}: ${taken?'ocupado':isChosen?'seleccionado':'libre'}`}
    onClick={()=>onSeat(id)}>{cell}</button>;
}
function Floor({title,rows,occupied,selected,onSeat}){
  return <section className="seatmap-floor" aria-label={title}>
    <div className="seatmap-floor-title">{title}</div>
    <BusSilhouette/>
    <div className="seatmap-divider"/>
    <div className="seatmap-rows">
      {rows.map((row,i)=><div className="seatmap-row" key={i}>
        {row.map((cell,j)=><SeatCell key={`${i}-${j}`} cell={cell} occupied={occupied} selected={selected} onSeat={onSeat}/>)}
      </div>)}
    </div>
  </section>;
}
/** Vista: recibe IDs internos del sistema existente y devuelve esos mismos IDs.
 *  La asignación y bloqueo de asientos sigue controlada por App.jsx/store.js.
 */
export default function BusSeatMap({occupiedSeats,selectedSeats,onSeatClick}){
  return <div className="seatmap" aria-label="Plano de asientos del bus">
    <div className="seatmap-legend" aria-label="Leyenda de disponibilidad">
      <span><i className="seatmap-key occupied"/>Ocupado</span>
      <span><i className="seatmap-key free"/>Libre</span>
      <span><i className="seatmap-key selected"/>Seleccionado</span>
    </div>
    <div className="seatmap-floors">
      <Floor title="PLANTA ALTA · CAMA / 160° A 170°" rows={UPPER_ROWS} occupied={occupiedSeats} selected={selectedSeats} onSeat={onSeatClick}/>
      <Floor title="PLANTA BAJA · CAMA / 160° A 170°" rows={LOWER_ROWS} occupied={occupiedSeats} selected={selectedSeats} onSeat={onSeatClick}/>
    </div>
    <p className="seatmap-caption">Plano de demostración · 40 asientos. La numeración visible corresponde al esquema de referencia; los estados siguen siendo simulados.</p>
  </div>;
}
