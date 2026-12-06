import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Check, CheckCircle2, ChevronDown, CircleAlert, CircleHelp, Clock3, CreditCard, Download, FileText, Info, Mail, Menu, Minus, Plus, Printer, QrCode, Search, ShieldAlert, ShieldCheck, Ticket, X} from 'lucide-react';
import {
  MAX_PASSENGERS, cities, createTrips, formatDate, formatMoney, isValidTravelDate, isoLocal, visibleSeatNumber,
  makeBlankPassengers, maskCI, seatFloor, seatPosition, validatePassenger, remaining
} from './data.js';
import BusSeatMap from './BusSeatMap.jsx';
import { analyzeBot } from './botAgent.js';
import {
  clearDraft, completePayment, countAvailable, getDraft, getOwnHold, occupiedSeats, readConfirmed, releaseHold,
  reserveSeats, saveDraft
} from './store.js';

const ROUTE_PAGES=['search','results','no-results','seats','passengers','review','payment','card','qr','declined','success','receipt'];
const STEPS=[['Buscar','search'],['Asientos','seats'],['Pasajeros','passengers'],['Pago','payment']];
const INITIAL_SEARCH={origin:'',destination:'',date:'',passengers:null};
const searchReady = (s) => Boolean(s.origin && s.destination && s.origin!==s.destination && isValidTravelDate(s.date) && Number.isInteger(s.passengers) && s.passengers>=1 && s.passengers<=MAX_PASSENGERS);
const lettersOnly = (v) => String(v).replace(/[^\p{L}\p{M} ]/gu,'');
const digitsOnly = (v,n) => String(v).replace(/\D/g,'').slice(0,n);
const seatDescription = (id) => `Asiento ${visibleSeatNumber(id)} · ${seatFloor(id)}`;
function Required(){return <span className="required-star" aria-label="obligatorio">*</span>}
const panelHelp={
  origin:'Selecciona la ciudad desde la que viajarás.',destination:'Elige una ciudad diferente de la de partida.',
  date:'Selecciona hoy o una fecha futura.',passengers:'Puedes comprar entre 1 y 6 pasajes en una misma operación.',
  name:'Nombres y apellidos tal como aparecen en tu documento de identidad.',ci:'Ingresa de 5 a 12 caracteres. No utilices espacios.',
  phone:'Ingresa un teléfono boliviano de 8 dígitos.',email:'Escribe una dirección de correo válida para el comprobante.'
};

function Help({field}){
  const [open,setOpen]=useState(false);
  const helpRef=useRef(null);
  useEffect(()=>{
    if(!open)return;
    const onOutside=e=>{if(!helpRef.current?.contains(e.target))setOpen(false)};
    const onKey=e=>{if(e.key==='Escape')setOpen(false)};
    document.addEventListener('pointerdown',onOutside);
    document.addEventListener('keydown',onKey);
    return ()=>{document.removeEventListener('pointerdown',onOutside);document.removeEventListener('keydown',onKey)};
  },[open]);
  return <span className="help-wrap" ref={helpRef}>
    <button type="button" className="help-icon" title={panelHelp[field]} aria-expanded={open} aria-label={'Ayuda: '+field} onClick={()=>setOpen(v=>!v)}><CircleHelp size={16}/></button>
    {open&&<span role="tooltip" className="help-popover">{panelHelp[field]}<button type="button" onClick={()=>setOpen(false)} aria-label="Cerrar ayuda"><X size={12}/></button></span>}
  </span>;
}
/** Placeholder superpuesto: el control date permanece vacío; el calendario es el nativo del navegador. */
function TravelDateInput({id,value,onChange}){
  return <div className={'travel-date '+(!value?'travel-date-blank':'')}>
    <input id={id} type="date" min={isoLocal(new Date())} value={value||''} onChange={e=>onChange(e.target.value)} aria-label="Seleccione fecha de viaje"/>
    {!value&&<span className="travel-date-hint" aria-hidden="true">Seleccione fecha de viaje</span>}
  </div>;
}
function SearchFields({search,updateSearch,compact=false}){
  return <div className={'form-grid '+(compact?'three':'')}>
    <div className="field"><label htmlFor={compact?'origin-alt':'origin'}>Ciudad de partida <Required/><Help field="origin"/></label>
      <select className={!search.origin?'select-placeholder':''} id={compact?'origin-alt':'origin'} required value={search.origin||''} onChange={e=>updateSearch('origin',e.target.value)}>
        <option value="" disabled>Seleccione la ciudad de origen</option>{cities.map(c=><option key={c} value={c}>{c}</option>)}
      </select>{!compact&&<small>Selecciona la ciudad desde la que viajarás.</small>}</div>
    <div className="field"><label htmlFor={compact?'destination-alt':'destination'}>Ciudad de llegada <Required/><Help field="destination"/></label>
      <select className={!search.destination?'select-placeholder':''} id={compact?'destination-alt':'destination'} required value={search.destination||''} onChange={e=>updateSearch('destination',e.target.value)}>
        <option value="" disabled>Seleccione la ciudad de llegada</option>{cities.filter(c=>c!==search.origin).map(c=><option key={c} value={c}>{c}</option>)}
      </select>{!compact&&<small>Selecciona una ciudad diferente de la de partida.</small>}</div>
    <div className="field"><label htmlFor={compact?'date-alt':'date'}>Fecha de salida <Required/><Help field="date"/></label>
      <TravelDateInput id={compact?'date-alt':'date'} value={search.date} onChange={v=>updateSearch('date',v)}/>
      {!compact&&<small>Elige un día futuro en el calendario.</small>}</div>
    {!compact&&<div className="field"><label>Número de pasajeros <Required/><Help field="passengers"/></label>
      <div className="counter" aria-label="Número de pasajeros"><span className={!search.passengers?'counter-placeholder':''}>{search.passengers?`${search.passengers} ${search.passengers===1?'pasajero':'pasajeros'}`:'Seleccione pasajeros'}</span>
      <div><button type="button" onClick={()=>updateSearch('passengers',Math.max(1,(search.passengers||0)-1))} disabled={!search.passengers||search.passengers<=1} aria-label="Quitar pasajero"><Minus size={18}/></button>
      <button type="button" onClick={()=>updateSearch('passengers',Math.min(MAX_PASSENGERS,(search.passengers||0)+1))} disabled={search.passengers>=MAX_PASSENGERS} aria-label="Agregar pasajero"><Plus size={18}/></button></div></div>
      <small>Indica cuántas personas viajarán. Máximo 6.</small></div>}
  </div>;
}
function Btn({children,onClick,variant='primary',disabled=false,icon, type='button',className=''}){
  return <button className={'btn '+(variant==='secondary'?'btn-outline':variant==='quiet'?'btn-quiet':'btn-primary')+' '+className} type={type} onClick={onClick} disabled={disabled}>{icon}{children}</button>;
}
function Card({children,className='',title,action}){return <section className={'panel '+className}>{(title||action)&&<div className="panel-heading"><h3>{title}</h3>{action}</div>}{children}</section>}
function Stepper({page}){
  let active=0;
  if(page==='seats')active=1;
  if(['passengers','review'].includes(page))active=2;
  if(['payment','card','qr','declined','success','receipt'].includes(page))active=3;
  return <nav className="stepper" aria-label="Etapas de compra">{STEPS.map(([label],i)=><React.Fragment key={label}><div className={'step '+(i===active?'active':i<active?'done':'')}><span className="step-number">{i<active?<Check size={12}/>:i+1}</span><span>{label}</span></div>{i<3&&<span className="step-arrow"><ArrowRight size={16}/></span>}</React.Fragment>)}</nav>;
}
function Heading({title,subtitle,crumbs}){return <div className="page-heading"><div className="breadcrumbs">Inicio › Comprar Pasajes {crumbs?'› '+crumbs:''}</div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>}
function Summary({trip,seats=[],passengers,amount,holdUntil}){
  return <Card title="Detalle de compra" className="summary">
    <p><b>{passengers} {passengers===1?'pasajero':'pasajeros'}</b></p>
    <p className="muted small">{seats.length?seats.map(seatDescription).join(' · '):'Asientos por seleccionar'}</p>
    <hr/><div className="money-line"><span>Precio unitario</span><b>{formatMoney(trip?.fare||0)}</b></div>
    <div className="money-line"><span>Cantidad</span><b>{passengers}</b></div><hr/>
    <div className="total-title">TOTAL A PAGAR</div><div className="total-money">{formatMoney(amount)}</div>
    <p className="muted small">Importes expresados en bolivianos (Bs).</p>
    {holdUntil&&<p className="hold-chip"><Clock3 size={15}/> Reserva temporal activa</p>}
    <hr/><p className="muted small">Compra exclusivamente académica. No se procesa ningún cobro.</p>
  </Card>
}
function TripDetails({trip,seats=[],onEdit}){
  return <Card title="Detalle del viaje" action={onEdit&&<Btn variant="secondary" onClick={onEdit}>Editar viaje</Btn>}>
    <h3 className="route-title">{trip.origin} <ArrowRight size={17}/> {trip.destination}</h3>
    <div className="detail-grid"><p>{formatDate(trip.date)}</p><p>Salida: {trip.time}</p><p><b>{trip.busType}</b></p><p>{trip.originTerminal} → {trip.destinationTerminal}</p></div>
    {seats.length>0&&<div className="selected-list">{seats.map(s=><span className="selected-pill" key={s}>Asiento {visibleSeatNumber(s)} · {seatFloor(s)} · {seatPosition(s)}</span>)}</div>}
  </Card>;
}
function Modal({title,children,onClose,label}){
  return <div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
    <section className="modal" role="dialog" aria-modal="true" aria-label={label||title}>
      <button className="modal-close" onClick={onClose} aria-label="Cerrar ventana"><X size={19}/></button>
      {title&&<h2>{title}</h2>}{children}
    </section>
  </div>;
}
function Badge({children}){return <span className="soft-badge">{children}</span>}
const personFields=[['name','Nombre completo','Ej. María Fernanda Rojas'],['ci','Carnet de identidad (CI)','Ej. 6543210'],['phone','Teléfono de contacto','Ej. 71234567'],['email','Correo electrónico','Ej. maria@correo.com']];

const BROWSER_PAGES = [
  'home',
  'search',
  'results',
  'no-results'
];

export default function App(){
  const saved=useMemo(()=>getDraft(),[]);
  const [page,setPage]=useState(saved?.page||'home');
  const [search,setSearch]=useState(saved?.search||INITIAL_SEARCH);
  const [trip,setTrip]=useState(saved?.trip||null);
  const [seats,setSeats]=useState(saved?.seats||[]);
  const [people,setPeople]=useState(saved?.people||makeBlankPassengers(saved?.search?.passengers||1));
  const [inputNotices,setInputNotices]=useState({});
  const [touched,setTouched]=useState({});
  const [method,setMethod]=useState(saved?.method||'');
  const [receipt,setReceipt]=useState(saved?.receipt||null);
  const [modal,setModal]=useState(null);
  const [searchError,setSearchError]=useState('');
  const [validation,setValidation]=useState(false);
  const [botEmail,setBotEmail]=useState('');
  const [otp,setOtp]=useState('');
  const [otpTyped,setOtpTyped]=useState('');
  const [botError,setBotError]=useState('');
  const [conflictSeat,setConflictSeat]=useState(null);
  const [holdUntil,setHoldUntil]=useState(saved?.holdUntil||0);
  const [now,setNow]=useState(Date.now());
  const [revision,setRevision]=useState(0);
  const [menuOpen,setMenuOpen]=useState(false);
  const [tracking,setTracking]=useState('');
  const [showTracking,setShowTracking]=useState(false);
  const [card,setCard]=useState({name:'',number:'',expires:'',cvv:''});
  const [cardError,setCardError]=useState('');
  const [qrStatus,setQrStatus]=useState('Esperando confirmación simulada');
  const searchMoments=useRef([]);
  const fieldMoments = useRef({});
  const ownerId=useMemo(()=>{let id=sessionStorage.getItem('tc_ihc_owner');if(!id){id=crypto.randomUUID?.()||String(Date.now());sessionStorage.setItem('tc_ihc_owner',id)}return id},[]);

  const trips=useMemo(()=>createTrips(search),[search]);
  const occupied=useMemo(()=>trip?occupiedSeats(trip,ownerId):new Set(),[trip,ownerId,revision]);
  const available=trip?countAvailable(trip,ownerId):0;
  const amount=trip?trip.fare*search.passengers:0;
  const timeLeft=remaining(holdUntil);
  const hasHold=timeLeft>0&&!!getOwnHold(ownerId);
  const currentSeatCount=seats.length;
  const validSearch=searchReady(search);
  const validPeople=people.length===search.passengers&&people.every(p=>Object.keys(validatePassenger(p)).length===0);
  const validCard=Boolean(/^[\p{L}\p{M} ]+$/u.test(card.name.trim()) && card.name.trim().includes(' ') && ['4242424242424242','4111111111111111'].includes(card.number.replace(/\D/g,'')) && /^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expires) && /^\d{3}$/.test(card.cvv));

  useEffect(()=>saveDraft({page,search,trip,seats,people,method,receipt,holdUntil}),[page,search,trip,seats,people,method,receipt,holdUntil]);
  useEffect(()=>{
    const tick=setInterval(()=>{setNow(Date.now());setRevision(i=>i+1)},10000);
    const onStorage=(e)=>{if(e.key?.startsWith('tc_ihc_'))setRevision(i=>i+1)};
    window.addEventListener('storage',onStorage);
    return ()=>{clearInterval(tick);window.removeEventListener('storage',onStorage)};
  },[]);
  useEffect(()=>{if(holdUntil && now>=holdUntil && !['success','receipt','home'].includes(page)){setHoldUntil(0);setPage('review');setSearchError('Tu reserva temporal venció. Confirma nuevamente la disponibilidad antes de pagar.')}},[now,holdUntil,page]);


// Registrar la interfaz inicial en el historial
useEffect(() => {
  window.history.replaceState(
      { ...window.history.state, tcPage: page },
      ''
  );
}, []);

// Detectar los botones Atrás y Adelante del navegador
useEffect(() => {
  function handlePopState(event) {
      const previousPage = event.state?.tcPage;

      if (!previousPage) return;

      let nextPage = previousPage;

      // Evitar ingresar directamente a etapas avanzadas
      // sin realizar las validaciones correspondientes
      if (!BROWSER_PAGES.includes(nextPage)) {
          nextPage = searchReady(search)
              ? 'results'
              : 'search';
      }

      // Comprobar que la búsqueda continúa siendo válida
      if (['results', 'no-results'].includes(nextPage)) {
          if (!searchReady(search)) {
              nextPage = 'search';
          } else {
              nextPage = createTrips(search).length
                  ? 'results'
                  : 'no-results';
          }
      }

      // Liberar reservas pendientes al regresar
      // desde una etapa avanzada de la compra
      if (!BROWSER_PAGES.includes(page)) {
          releaseHold(ownerId);
          setHoldUntil(0);
          setTrip(null);
          setSeats([]);
          setPeople(makeBlankPassengers(search.passengers || 1));
          setMethod('');
          setReceipt(null);
          setValidation(false);
          setInputNotices({});
          setTouched({});
          setCard({
              name: '',
              number: '',
              expires: '',
              cvv: ''
          });
      }

      window.history.replaceState(
          { ...event.state, tcPage: nextPage },
          ''
      );

      setPage(nextPage);
      setModal(null);
      setMenuOpen(false);
      setSearchError('');

      window.scrollTo({
          top: 0,
          behavior: 'smooth'
      });
  }

  window.addEventListener('popstate', handlePopState);

  return () => {
      window.removeEventListener(
          'popstate',
          handlePopState
      );
  };
}, [page, search, ownerId]);





 
function goto(next) {

  if (next !== page) {

      if (
          BROWSER_PAGES.includes(page) ||
          BROWSER_PAGES.includes(next)
      ) {
          window.history.pushState(
              { tcPage: next },
              ''
          );
      } else {
          window.history.replaceState(
              { tcPage: next },
              ''
          );
      }
  }

  setPage(next);
  setMenuOpen(false);

  window.scrollTo({
      top: 0,
      behavior: 'smooth'
  });
}

 
function goHome(){

  // Reiniciar los registros del agente detector de bots
  fieldMoments.current = {};
  searchMoments.current = [];

  // Conservar la lógica original del sistema
  if(hasHold) releaseHold(ownerId);
  clearDraft();
  setSearch(INITIAL_SEARCH);
  setTrip(null);
  setSeats([]);
  setPeople(makeBlankPassengers(1));
  setMethod('');
  setInputNotices({});
  setTouched({});
  setValidation(false);
  setReceipt(null);
  setHoldUntil(0);
  setModal(null);
  goto('home');
}

  
function updateSearch(field, value) {

  // Registrar el tiempo de interacción
  fieldMoments.current[field] = performance.now();

  // Conservar la lógica original del formulario
  setSearch(p => ({
      ...p,
      [field]: value,
      ...(field === 'origin' && value === p.destination
          ? { destination: '' }
          : {})
  }));

  setSearchError('');
}

  function doSearch(){
    if(!searchReady(search)){setSearchError('Completa todos los campos obligatorios con valores válidos.');return}
    if(search.origin===search.destination){setSearchError('La ciudad de llegada debe ser distinta a la de partida.');return}
    if(!isValidTravelDate(search.date)){setSearchError('Selecciona una fecha igual o posterior a hoy.');return}
    if(search.passengers<1 || search.passengers>MAX_PASSENGERS){setSearchError('Selecciona entre 1 y 6 pasajeros.');return}
    if(hasHold)releaseHold(ownerId);
    setHoldUntil(0);setTrip(null);setSeats([]);setPeople(makeBlankPassengers(search.passengers));setInputNotices({});setTouched({});setValidation(false);setMethod('');setSearchError('');
    goto(trips.length?'results':'no-results');
  }
  
  
// Abrir la ventana de verificación existente
function openBotVerification() {

  setOtp('');
  setOtpTyped('');
  setBotError('');
  setModal('bot');
}

// Consultar al agente inteligente
function detectBotActivity() {

  const result = analyzeBot(fieldMoments.current);

  console.log('Resultado del agente IA:', result);

  if (result.suspicious) {

      openBotVerification();

      return true;
  }

  return false;
}

// Simular el comportamiento de un bot
function simulateBot() {

  // Reiniciar los registros de interacción
  fieldMoments.current = {};

  // Generar una fecha válida para mañana
  const tomorrow = new Date();

  tomorrow.setDate(tomorrow.getDate() + 1);

  // El bot llena automáticamente los cuatro campos
  updateSearch('origin', 'Cochabamba');

  updateSearch('destination', 'Santa Cruz de la Sierra');

  updateSearch('date', isoLocal(tomorrow));

  updateSearch('passengers', 1);

  // El agente analiza el comportamiento observado
  const detected = detectBotActivity();

  if (!detected) {
      setSearchError(
          'La simulación no fue clasificada como sospechosa.'
      );
  }
}

  
  
  
function submitSearch() {

  // Validación original de los campos
  if (!searchReady(search)) {

      setSearchError(
          'Completa los campos obligatorios.'
      );

      return;
  }

  // Registrar las búsquedas realizadas
  const t = Date.now();

  searchMoments.current = [
      ...searchMoments.current.filter(
          x => t - x < 15000
      ),
      t
  ];

  // Detección mediante inteligencia artificial
  if (detectBotActivity()) {
      return;
  }

  // Conservar la detección original por frecuencia
  if (searchMoments.current.length >= 4) {

      openBotVerification();

      return;
  }

  // Reiniciar tiempos para la siguiente búsqueda
  fieldMoments.current = {};

  // Continuar normalmente
  doSearch();
}
  
function verifyBot() {

  if (!otp || otpTyped !== otp) {

      setBotError(
          'Código incorrecto. Usa el código de prueba que se muestra en la ventana.'
      );

      return;
  }

  // Reiniciar los registros del detector
  fieldMoments.current = {};
  searchMoments.current = [];

  // Cerrar la ventana de verificación
  setModal(null);

  // Continuar con la búsqueda original
  doSearch();
}

  function chooseTrip(t){if(countAvailable(t,ownerId)<search.passengers){setSearchError('No hay suficientes asientos para la cantidad de pasajeros.');return}setTrip(t);setSeats([]);setValidation(false);goto('seats')}
  function toggleSeat(s){if(occupied.has(s))return;setSeats(p=>p.includes(s)?p.filter(x=>x!==s):p.length<search.passengers?[...p,s]:p)}
  function nextSeats(){
    if(seats.length!==search.passengers)return;
    const unavailable=seats.find(s=>occupiedSeats(trip,ownerId).has(s));
    if(unavailable){setConflictSeat(unavailable);setSeats(v=>v.filter(x=>x!==unavailable));setModal('seat');return}
    setPeople(p=>Array.from({length:search.passengers},(_,i)=>p[i]||{name:'',ci:'',phone:'',email:''}));
    goto('passengers');
  }
  function updatePerson(i,key,value){
    const raw=String(value);
    const sanitized=key==='name'?lettersOnly(raw):key==='ci'?digitsOnly(raw,12):key==='phone'?digitsOnly(raw,8):raw;
    const notice=raw!==sanitized?(key==='name'?'Solo se permiten letras y espacios.':'Este campo solo permite números.') : '';
    setInputNotices(prev=>({...prev,[`${i}-${key}`]:notice}));
    setPeople(prev=>prev.map((v,j)=>i===j?{...v,[key]:sanitized}:v));
  }
  function nextPeople(){setValidation(true);if(!validPeople)return;setValidation(false);goto('review')}
  function showPrepay(){if(!validPeople||seats.length!==search.passengers){setValidation(true);goto('passengers');return}setModal('prepay')}
  function confirmPrepay(){
    const previous=getOwnHold(ownerId);
    const result=previous&&previous.tripId===trip.id&&seats.every(s=>previous.seats.includes(s)) ? {ok:true,expiresAt:previous.expiresAt} : reserveSeats(trip,seats,ownerId);
    if(!result.ok){setConflictSeat(result.seat||seats[0]);setModal('seat');return}
    setHoldUntil(result.expiresAt);setModal(null);goto('payment')
  }
  function confirmPayment(payMethod){
    const result=completePayment(trip,seats,people,payMethod,ownerId);
    if(!result.ok){if(result.seat){setConflictSeat(result.seat);setModal('seat')}else{setHoldUntil(0);setSearchError(result.reason);goto('review')}return}
    setReceipt(result.receipt);setHoldUntil(0);setCard({name:'',number:'',expires:'',cvv:''});goto('success')
  }
  function validateTestCard(){
    const digits=card.number.replace(/\D/g,'');
    // Solo números reservados para prueba; nunca procesar tarjetas reales.
    if(!card.name.trim().includes(' ') || !/^[\p{L}\p{M} ]+$/u.test(card.name.trim())){setCardError('Ingresa nombre y apellido ficticios utilizando solo letras.');return}
    if(!['4242424242424242','4111111111111111'].includes(digits)){setCardError('Usa únicamente la tarjeta de PRUEBA 4242 4242 4242 4242.');return}
    if(!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expires)){setCardError('Vencimiento de ejemplo: 08/29.');return}
    if(!/^\d{3}$/.test(card.cvv)){setCardError('CVV ficticio de 3 dígitos.');return}
    setCardError('');confirmPayment('Tarjeta (simulada)');
  }
  async function downloadReceipt(print=false){
    if(!receipt)return;
    const {jsPDF}=await import('jspdf');
    const doc=new jsPDF({unit:'mm',format:'a4'});
    const W=210;
    doc.setFillColor(165,36,40);doc.rect(0,0,W,36,'F');doc.setTextColor(255,255,255);doc.setFontSize(18);doc.setFont('helvetica','bold');doc.text('TRANS COPACABANA S.A.',18,17);
    doc.setFontSize(9);doc.setFont('helvetica','normal');doc.text('COMPROBANTE DE RESERVA - SIMULACION ACADEMICA',18,25);
    doc.setTextColor(23,35,48);doc.setFontSize(12);doc.setFont('helvetica','bold');doc.text('RESERVA FICTICIA '+receipt.id,18,47);
    doc.setFontSize(10);let y=57;
    const line=(label,value)=>{doc.setFont('helvetica','bold');doc.text(label,18,y);doc.setFont('helvetica','normal');const wrapped=doc.splitTextToSize(String(value),120);doc.text(wrapped,72,y);y+=Math.max(9,wrapped.length*5+3)};
    line('Origen',receipt.trip.origin);line('Destino',receipt.trip.destination);line('Fecha',formatDate(receipt.trip.date));line('Hora',receipt.trip.time);line('Tipo de bus',receipt.trip.busType);
    for(let i=0;i<receipt.passengers.length;i++){const p=receipt.passengers[i];y+=3;line('Pasajero '+(i+1),p.name);line('CI (oculto)',maskCI(p.ci));line('Asiento',seatFloor(receipt.seats[i])+' - Asiento '+visibleSeatNumber(receipt.seats[i]));}
    y+=5;line('Pago',receipt.method);line('Importe',formatMoney(receipt.amount));line('Estado','Pago simulado confirmado');
    doc.setDrawColor(217,226,234);doc.line(18,y,192,y);y+=11;doc.setFontSize(9);doc.setTextColor(107,119,134);
    const note='ESTE DOCUMENTO ES FICTICIO. No es un boleto de viaje ni un comprobante bancario. No habilita transporte, cobros ni devoluciones.';
    doc.text(doc.splitTextToSize(note,174),18,y);
    if(print){doc.autoPrint();const url=URL.createObjectURL(doc.output('blob'));window.open(url,'_blank','noopener,noreferrer');setTimeout(()=>URL.revokeObjectURL(url),45000)}
    else doc.save(`comprobante-${receipt.id}.pdf`);
  }
  const receiptOrNull=receipt;
  const errorIcon=<CircleAlert size={16}/>;
  const moneyPanel=<Summary trip={trip} passengers={search.passengers} seats={seats} amount={amount} holdUntil={hasHold?holdUntil:0}/>;

  return <div className="app">
    <header className="site-header"><div className="header-inner"><button className="brand" onClick={goHome} aria-label="Trans Copacabana S.A., ir al inicio"><img src="/logotipo-trans-copacabana.png" alt="Trans Copacabana S.A."/><small>Pasajes y encomiendas · Bolivia</small></button>
      <button className="mobile-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Abrir menú"><Menu/></button>
      <nav className={'main-nav '+(menuOpen?'menu-open':'')}><button onClick={goHome} className={page==='home'?'current':''}>Inicio</button><button onClick={()=>goto('search')} className={ROUTE_PAGES.includes(page)?'current':''}>Pasajes</button><button onClick={()=>goto('encomiendas')}>Encomiendas</button><button onClick={()=>{setModal('guide');setMenuOpen(false)}}>Ayuda</button></nav>
    </div></header>
    <main className="main">
      {page==='home'&&<>
        <section className="hero"><div><div className="eyebrow">VIAJA POR BOLIVIA</div><h1>Tu próximo viaje<br/>empieza aquí.</h1><p></p></div><div className="hero-cta"><Btn onClick={()=>goto('search')} icon={<Ticket size={18}/>}>COMPRE SU PASAJE aquí <ArrowRight size={17}/></Btn><p>Busca una salida y reserva tu lugar.</p><p>Compra en línea, a tu ritmo.</p></div></section>
        <div className="home-cards"><Card><div className="eyebrow">ENCOMIENDAS</div><h2>¿Dónde está tu envío?</h2><p>Consulta el estado con tu número de guía.</p><Btn variant="secondary" onClick={()=>goto('encomiendas')}>Rastree su envío aquí</Btn></Card><Card><div className="eyebrow">AYUDA PARA VIAJAR</div><h2>Guía de Compra de Pasaje</h2><p>Revisa la guía paso a paso antes de comenzar.</p><Btn variant="secondary" onClick={()=>setModal('guide')} icon={<FileText size={16}/>}>¿Cómo realizar la compra de un pasaje?</Btn></Card></div>
        <section className="steps-preview"><h3>Así de simple</h3><div>{['Busca tu salida','Elige tu asiento','Completa tus datos','Pago y comprobante'].map((x,i)=><span key={x}><b>{i+1}</b>{x}</span>)}</div></section>
        <p className="academic-note">Prototipo académico IHC: los pagos, reservas y comprobantes son simulados; no constituyen un servicio oficial de venta.</p>
      </>}

      {page==='encomiendas'&&<><Heading title="Consulta de encomiendas" subtitle="Acceso visual preparado para la integración con el módulo original de rastreo." crumbs="Encomiendas"/><div className="single-column"><Card title="Rastrea tu envío"><div className="field"><label htmlFor="tracking">Número de guía <Required/></label><input id="tracking" value={tracking} onChange={e=>{setTracking(e.target.value);setShowTracking(false)}} placeholder="Ingresa el número de guía"/></div><Btn onClick={()=>setShowTracking(true)} disabled={!tracking.trim()}>Consultar estado</Btn>{showTracking&&<div className="alert info"><Info size={17}/><span>El seguimiento requiere conectar el módulo original de encomiendas. Este prototipo no inventa resultados de envíos.</span></div>}</Card><Btn variant="quiet" onClick={goHome}><ArrowLeft size={16}/> Volver al inicio</Btn></div></>}

      {page==='search'&&<><Heading title="Busca tu próxima salida" subtitle="Elige dónde y cuándo viajar. Luego podrás seleccionar tus asientos." crumbs="Buscar Pasaje"/><Stepper page={page}/><div className="page-grid">
<Card
    title="Datos del viaje"
    action={
        <Btn
            variant="secondary"
            className="bot-demo-btn"
            onClick={simulateBot}
            icon={<ShieldAlert size={15}/>}
        >
            Simular bot
        </Btn>
    }
><p className="muted small panel-note">Todos los campos son obligatorios.</p><SearchFields search={search} updateSearch={updateSearch}/>{searchError&&<div className="alert error">{errorIcon}{searchError}</div>}<div className="form-actions"><div className="muted small">Después de buscar podrás comparar horarios y servicios.</div><Btn onClick={submitSearch} disabled={!validSearch}>Buscar viajes <ArrowRight size={17}/></Btn></div></Card>
      <aside><Card title="¿A dónde quieres ir?"><p>Busca tu ciudad dentro de los departamentos de Bolivia:</p><div className="city-chips">{cities.map(c=><span key={c}>{c}</span>)}</div><hr/><h4>Antes de buscar</h4><p>Revisa que origen, destino y fecha estén correctos. Los horarios disponibles aparecerán en el siguiente paso.</p></Card></aside></div></>}

      {['results','no-results'].includes(page)&&<><Heading title={page==='results'?'Selecciona tu salida':'Sin resultados'} subtitle={page==='results'?'Compara horarios y servicios. El precio se muestra por pasajero.':'Prueba otra fecha o cambia las ciudades para encontrar una salida.'} crumbs="Buscar Pasaje"/><Stepper page={page}/>
        <div className="search-summary"><div><b>{search.origin} → {search.destination}</b><span>{formatDate(search.date)} · {search.passengers} {search.passengers===1?'pasajero':'pasajeros'}</span></div><Btn variant="secondary" onClick={()=>goto('search')}>Modificar búsqueda</Btn></div>
        {page==='results'?<><div className="results-title"><h3>{trips.length} viajes disponibles</h3><span>Ordenados por hora de salida</span></div><div className="trip-list">{trips.map(t=><div className="trip-card" key={t.id}><div className="time-block"><strong>{t.time}</strong><span>Salida</span><small>{t.date}</small></div><div><b>{t.origin} → {t.destination}</b><small>{t.originTerminal} → {t.destinationTerminal}</small><small>Viaje directo</small></div><div><b>{t.busType}</b><small>{countAvailable(t,ownerId)} asientos disponibles</small><small>{t.company}</small></div><div className="price-block"><strong>{formatMoney(t.fare)}</strong><small>por pasajero</small></div><Btn onClick={()=>chooseTrip(t)} disabled={countAvailable(t,ownerId)<search.passengers}>Seleccionar</Btn></div>)}</div><p className="muted small">Selecciona una salida para ver el plano de asientos.</p>{searchError&&<div className="alert error">{errorIcon}{searchError}</div>}</>:<><div className="alert info"><Info/><div><b>No encontramos viajes para esta búsqueda</b><p>No hay salidas disponibles para la ruta y fecha seleccionadas. Modifica tus datos e intenta nuevamente.</p></div></div><Card title="Modifica tu búsqueda"><SearchFields search={search} updateSearch={updateSearch} compact/><p className="muted small">Se conservará la cantidad de pasajeros: {search.passengers}.</p>{searchError&&<div className="alert error">{errorIcon}{searchError}</div>}<div className="actions"><Btn variant="secondary" onClick={()=>goto('search')}>Volver</Btn><Btn onClick={submitSearch} disabled={!validSearch}>Buscar de nuevo</Btn></div></Card></>}
      </>}

      {page==='seats'&&trip&&<><Heading title="Selecciona tu asiento" subtitle={`Elige ${search.passengers} ${search.passengers===1?'asiento disponible':'asientos disponibles'} en cualquiera de las dos plantas del bus.`} crumbs="Seleccionar Asiento"/><Stepper page={page}/><div className="page-grid seat-layout"><Card title={`Elige ${search.passengers} ${search.passengers===1?'asiento':'asientos'}`}><BusSeatMap occupiedSeats={occupied} selectedSeats={seats} onSeatClick={toggleSeat}/><p className="muted small">Total: 40 asientos · {available} disponibles. Los asientos y su disponibilidad son simulados.</p></Card><aside><Card title="Tu viaje"><h3 className="route-title">{trip.origin}<ArrowRight size={16}/>{trip.destination}</h3><p>{formatDate(trip.date)}</p><p><b>Salida: {trip.time}</b> · {search.passengers} {search.passengers===1?'pasajero':'pasajeros'}</p><p><b>{trip.busType}</b></p><hr/><div className="total-title">ASIENTOS SELECCIONADOS</div>{seats.length?<div className="selected-list">{seats.map(s=><span className="selected-pill" key={s}>{visibleSeatNumber(s)} · {seatFloor(s)} · {seatPosition(s)}</span>)}</div>:<p>No hay asientos seleccionados</p>}<p>{currentSeatCount} de {search.passengers} seleccionados</p><hr/><div className="money-line"><span>Total seleccionado</span><b>{formatMoney(trip.fare*seats.length)}</b></div><p className="muted small">El siguiente paso es ingresar tus datos.</p></Card></aside></div><div className="bottom-actions"><span>{seats.length===search.passengers?'Seleccionaste todos los asientos.':'Selecciona los asientos restantes para continuar.'}</span><div><Btn variant="secondary" onClick={()=>goto('results')}>Volver</Btn><Btn disabled={seats.length!==search.passengers} onClick={nextSeats}>Siguiente <ArrowRight size={16}/></Btn></div></div></>}

      {page==='passengers'&&trip&&<><Heading title="Datos del pasajero" subtitle={validation?'Encontramos algunos datos que necesitan corrección antes de continuar.':'Completa los datos de las personas que viajarán. Verifica que coincidan con sus documentos de identidad.'} crumbs="Datos del Pasajero"/><Stepper page={page}/><div className="page-grid"><div className="stacked">{people.map((p,i)=>{const errors=validation?validatePassenger(p):{};return <Card key={i} title={`Pasajero ${i+1}`} action={<Badge>ASIENTO {visibleSeatNumber(seats[i])} · {seatFloor(seats[i]).toUpperCase()}</Badge>}><div className="form-grid">{personFields.map(([key,label,placeholder])=>{
              const fieldId=`${i}-${key}`;
              const shouldValidate=validation||touched[fieldId];
              const error=shouldValidate?validatePassenger(p)[key]:'';
              const notice=inputNotices[fieldId];
              return <div className="field" key={key}><label htmlFor={`${key}${i}`}>{label} <Required/><Help field={key}/></label>
                <input id={`${key}${i}`} value={p[key]||''} onChange={e=>updatePerson(i,key,e.target.value)} onBlur={()=>setTouched(x=>({...x,[fieldId]:true}))}
                placeholder={placeholder} inputMode={key==='ci'||key==='phone'?'numeric':undefined} maxLength={key==='ci'?12:key==='phone'?8:undefined}
                className={error||notice?'input-error':''} autoComplete="off" aria-invalid={!!(error||notice)} aria-describedby={error||notice?`${key}${i}-error`:undefined}/>
                {notice||error?<small className="form-error" id={`${key}${i}-error`}>{notice||error}</small>:<small>{key==='name'?'Solo se permiten letras y espacios.':key==='ci'?'Solo números, de 5 a 12 dígitos.':panelHelp[key]}</small>}
              </div>})}</div><p className="muted small panel-bottom">Usaremos estos datos únicamente en la compra simulada.</p></Card>})}{validation&&<div className="alert error">{errorIcon}Los datos ingresados se conservaron. Corrige los campos señalados.</div>}</div><aside><TripDetails trip={trip} seats={seats}/>{moneyPanel}</aside></div><div className="bottom-actions"><span>{validation?'Revisa los mensajes junto a cada campo.':'Verificaremos los datos antes de continuar.'}</span><div><Btn variant="secondary" onClick={()=>goto('seats')}>Volver</Btn><Btn onClick={nextPeople} disabled={!validPeople}>{validation?'Corregir datos':'Siguiente'} <ArrowRight size={16}/></Btn></div></div></>}

      {page==='review'&&trip&&<><Heading title="Resumen de compra" subtitle="Revisa la información del viaje y los pasajeros antes de continuar al pago." crumbs="Resumen"/><Stepper page={page}/>{searchError&&<div className="alert error">{errorIcon}{searchError}</div>}<div className="page-grid"><div className="stacked"><TripDetails trip={trip} seats={seats} onEdit={()=>{if(hasHold){releaseHold(ownerId);setHoldUntil(0)}goto('results')}}/><Card title="Datos del pasajero" action={<Btn variant="secondary" onClick={()=>goto('passengers')}>Editar pasajero</Btn>}>{people.map((p,i)=><div className="person-summary" key={i}><b>{p.name}</b><span>CI: {p.ci}</span><span>Teléfono: {p.phone}</span><span>Correo: {p.email}</span><small>PASAJERO {i+1} · Asiento {visibleSeatNumber(seats[i])} · {seatFloor(seats[i])}</small></div>)}</Card></div><aside>{moneyPanel}</aside></div><div className="bottom-actions"><span>Podrás revisar los datos de pago en el siguiente paso.</span><div><Btn variant="secondary" onClick={()=>goto('passengers')}>Volver</Btn><Btn onClick={showPrepay}>Continuar al pago <ArrowRight size={16}/></Btn></div></div></>}

      {page==='payment'&&trip&&<><Heading title="Selecciona tu método de pago" subtitle="Elige cómo deseas completar la compra simulada de tu pasaje." crumbs="Pago"/><Stepper page={page}/><div className="page-grid"><Card title="¿Cómo deseas pagar?"><p className="muted small">Selecciona una opción para continuar con tu compra. <Required/> Campo obligatorio.</p><div className="methods"><button type="button" onClick={()=>setMethod('card')} className={'method-card '+(method==='card'?'method-selected':'')}><span><input type="radio" checked={method==='card'} readOnly/><CreditCard size={20}/></span><b>Tarjeta de débito / crédito</b><p>Pago de demostración con datos ficticios, sin procesar cargos.</p><small>{method==='card'?'Seleccionado':'Disponible'}</small></button><button type="button" onClick={()=>setMethod('qr')} className={'method-card '+(method==='qr'?'method-selected':'')}><span><input type="radio" checked={method==='qr'} readOnly/><QrCode size={20}/></span><b>Pago QR móvil</b><p>Código QR ilustrativo para revisar el flujo de pago simulado.</p><small>{method==='qr'?'Seleccionado':'Disponible'}</small></button></div>{hasHold&&<div className="alert info"><Clock3 size={18}/> Reserva temporal: {Math.floor(timeLeft/60)}:{String(timeLeft%60).padStart(2,'0')} minutos restantes.</div>}</Card><aside>{moneyPanel}</aside></div><div className="bottom-actions"><Btn variant="secondary" onClick={()=>goto('review')}>Volver</Btn><Btn onClick={()=>method&&goto(method)} disabled={!method}>Continuar <ArrowRight size={17}/></Btn></div></>}

      {page==='card'&&trip&&<><Heading title="Pago con tarjeta" subtitle="Completa los campos de ejemplo para continuar con el flujo de demostración." crumbs="Pago › Tarjeta"/><Stepper page={page}/><div className="page-grid"><Card title="Datos de la tarjeta"><p className="muted small">Utiliza únicamente información ficticia. No ingreses datos de una tarjeta real.</p><div className="form-grid"><div className="field full"><label>Nombre del titular <Required/><Help field="name"/></label><input value={card.name} placeholder="EJ. MARÍA FERNANDA ROJAS" onChange={e=>{const sanitized=lettersOnly(e.target.value);setCard(x=>({...x,name:sanitized}));setCardError(sanitized!==e.target.value?"Nombre del titular: solo se permiten letras y espacios.":"")}}/><small>Escribe un nombre ficticio que aparezca en la tarjeta de prueba.</small></div><div className="field full"><label>Número de tarjeta <Required/></label><input inputMode="numeric" autoComplete="off" value={card.number} placeholder="4242 4242 4242 4242" onChange={e=>{const digits=digitsOnly(e.target.value,16);setCard(x=>({...x,number:digits.replace(/(.{4})/g,'$1 ').trim()}));setCardError(/[^\d ]/.test(e.target.value)?"El número de tarjeta solo acepta números.":"")}}/><small>Solo números. Única tarjeta aceptada: 4242 4242 4242 4242 (prueba).</small></div><div className="field"><label>Vencimiento <Required/></label><input inputMode="numeric" value={card.expires} placeholder="08/29" onChange={e=>{const n=digitsOnly(e.target.value,4);setCard(x=>({...x,expires:n.length>2?n.slice(0,2)+'/'+n.slice(2):n}));setCardError(/[^\d/]/.test(e.target.value)?"El vencimiento solo acepta números.":"")}}/><small>Solo números. Ejemplo: 08/29</small></div><div className="field"><label>CVV ficticio <Required/></label><input value={card.cvv} placeholder="123" maxLength={3} inputMode="numeric" autoComplete="off" onChange={e=>{setCard(x=>({...x,cvv:digitsOnly(e.target.value,3)}));setCardError(/\D/.test(e.target.value)?"El CVV solo acepta números.":"")}}/><small>Solo números. Ejemplo: 123</small></div></div><div className="alert info"><ShieldCheck size={18}/>Pago de demostración: no se procesarán cargos reales.</div>{cardError&&<div className="alert error">{errorIcon}{cardError}</div>}</Card><aside>{moneyPanel}</aside></div><div className="bottom-actions"><Btn variant="secondary" onClick={()=>goto('payment')}>Volver</Btn><div><Btn variant="secondary" onClick={()=>goto('declined')}>Simular rechazo</Btn><Btn onClick={validateTestCard} disabled={!validCard}>Confirmar y pagar <ArrowRight size={16}/></Btn></div></div></>}

      {page==='qr'&&trip&&<><Heading title="Pago QR móvil" subtitle="Escanea el código de demostración únicamente para revisar el flujo. No es válido para pagar." crumbs="Pago › QR"/><Stepper page={page}/><div className="page-grid"><Card title="Escanea el código QR"><p className="muted small">Código ilustrativo: no es válido para pagos ni permite realizar transacciones.</p><div className="qr-layout"><div className="fake-qr"><img src="/qr-demo.png" alt="Código QR de simulación académica, NO válido para pagos"/><b>NO VÁLIDO PARA PAGOS</b></div><div><h4>¿Cómo sería el proceso?</h4><ol><li>Abre la aplicación de tu banco.</li><li>En una compra real, elige «Pagar con QR» o «Escanear QR».</li><li>Revisa el beneficiario y el importe antes de confirmar.</li></ol><p className="muted small">Este código es únicamente ilustrativo. No está conectado a ningún banco ni genera cobros.</p></div></div><div className="qr-status"><Clock3 size={18}/>{qrStatus}</div></Card><aside>{moneyPanel}</aside></div><div className="bottom-actions"><Btn variant="secondary" onClick={()=>goto('payment')}>Volver</Btn><div><Btn variant="secondary" onClick={()=>goto('declined')}>Simular rechazo</Btn><Btn onClick={()=>{setQrStatus('Pago simulado confirmado');confirmPayment('QR (simulado)')}}>Simular pago completado</Btn></div></div></>}

      {page==='declined'&&trip&&<><Heading title="Pago rechazado" subtitle="No se pudo validar el pago de demostración. Tu reserva aún no está confirmada." crumbs="Pago"/><Stepper page={page}/><div className="page-grid"><div className="stacked"><div className="alert error large"><CircleAlert size={24}/><div><b>No se pudo completar el pago</b><p>La operación de prueba no pudo completarse. No se realizó ningún cobro. Puedes intentarlo nuevamente o elegir otro método.</p></div></div><TripDetails trip={trip} seats={seats}/><Card>{people.map((p,i)=><p key={i} className="small"><b>Pasajero:</b> {p.name} · Asiento {visibleSeatNumber(seats[i])} · {seatFloor(seats[i])}</p>)}</Card><div className="actions left"><Btn onClick={()=>goto(method)}>Reintentar pago</Btn><Btn variant="secondary" onClick={()=>goto('payment')}>Cambiar método de pago</Btn></div></div><aside>{moneyPanel}</aside></div></>}

      {page==='success'&&receiptOrNull&&<><Heading title="¡Compra realizada con éxito!" subtitle="Simulación académica: no se emitió un pasaje real ni se procesó un pago." crumbs="Compra Exitosa"/><Stepper page={page}/><div className="alert success"><CheckCircle2/><b>Tu reserva de demostración se completó correctamente.</b></div><div className="page-grid"><div className="stacked"><TripDetails trip={receipt.trip} seats={receipt.seats}/><Card title="Datos del pasajero">{receipt.passengers.map((p,i)=><div key={i} className="person-summary"><b>{p.name}</b><span>CI: {maskCI(p.ci)}</span><span>Teléfono: {p.phone}</span><span>Correo: {p.email}</span><small>PASAJERO {i+1} · Asiento {visibleSeatNumber(receipt.seats[i])} · {seatFloor(receipt.seats[i])}</small></div>)}</Card></div><aside><Summary trip={receipt.trip} seats={receipt.seats} passengers={receipt.passengers.length} amount={receipt.amount}/><Card><b>RESERVA FICTICIA</b><div className="booking-code">{receipt.id}</div></Card></aside></div><div className="bottom-actions"><span>Guarda tu comprobante de demostración.</span><div><Btn onClick={()=>goto('receipt')}>Ver comprobante <ArrowRight size={16}/></Btn><Btn variant="secondary" onClick={goHome}>Volver al inicio</Btn></div></div></>}

      {page==='receipt'&&receiptOrNull&&<><Heading title="Comprobante de viaje" subtitle="Documento de demostración · No válido como boleto ni comprobante de pago real." crumbs="Compra Exitosa › Comprobante"/><Stepper page={page}/><div className="receipt-wrap"><div className="receipt-card"><header><img src="/logotipo-trans-copacabana.png" alt="Trans Copacabana S.A."/><small>COMPROBANTE DE RESERVA · SIMULACIÓN ACADÉMICA</small></header><div className="receipt-body"><h3>RESERVA FICTICIA · {receipt.id}</h3>{receipt.passengers.map((p,i)=><div className="receipt-passenger" key={i}><div><b>PASAJERO {i+1}</b><span>{p.name}</span></div><div><b>CI</b><span>{maskCI(p.ci)}</span></div><div><b>PISO / ASIENTO</b><span>{seatFloor(receipt.seats[i])} · Asiento {visibleSeatNumber(receipt.seats[i])}</span></div></div>)}<div className="receipt-detail"><div><b>ORIGEN</b><span>{receipt.trip.origin}</span></div><div><b>DESTINO</b><span>{receipt.trip.destination}</span></div><div><b>FECHA</b><span>{formatDate(receipt.trip.date)}</span></div><div><b>HORA</b><span>{receipt.trip.time}</span></div></div><div className="receipt-detail receipt-bottom"><div><b>IMPORTE</b><span>{formatMoney(receipt.amount)}</span></div><div><b>MÉTODO DE PAGO</b><span>{receipt.method}</span></div><div><b>ESTADO</b><span>Pago simulado confirmado</span></div></div><p className="muted small">Este documento es ficticio y fue creado exclusivamente para un prototipo académico. No permite abordar ni acredita una transacción.</p></div></div><div className="receipt-actions"><Btn variant="secondary" onClick={()=>downloadReceipt(false)} icon={<Download size={17}/>}>Descargar PDF</Btn><Btn variant="secondary" onClick={()=>downloadReceipt(true)} icon={<Printer size={17}/>}>Imprimir</Btn><Btn onClick={goHome}>Volver al inicio</Btn></div></div></>}
    </main>
    <footer className="footer"><div><b>Trans Copacabana</b><span>Prototipo académico IHC · Sin relación con ventas oficiales</span></div><div><button onClick={()=>setModal('guide')}>Ayuda</button><span>/</span><button onClick={()=>setModal('terms')}>Términos y condiciones</button><span>/</span><button onClick={()=>setModal('contact')}>Contacto</button></div></footer>

    {modal==='guide'&&<Modal title="Guía de compra de pasajes" onClose={()=>setModal(null)}><p className="muted">Revisa esta guía paso a paso antes de comenzar la compra.</p><div className="pdf-viewer"><iframe src="/guia-compra.pdf#toolbar=1" title="Guía de compra de pasajes en PDF"/></div><div className="modal-actions"><Btn variant="secondary" onClick={()=>setModal(null)}>Cerrar</Btn><a className="btn btn-outline" href="/guia-compra.pdf" download="guia-compra-trans-copacabana.pdf"><Download size={16}/> Descargar PDF</a><Btn onClick={()=>{setModal(null);goto('search')}}>Comenzar compra <ArrowRight size={16}/></Btn></div></Modal>}
    {modal==='bot'&&<Modal title="Verificación por actividad sospechosa" onClose={()=>setModal(null)}><p>Detectamos un patrón de actividad inusual.
    Por tu seguridad, verifica que eres una
    persona real para continuar con la búsqueda.</p><div className="field"><label>Correo electrónico <Required/></label><div className="inline-field"><input placeholder="viajero@ejemplo.com" value={botEmail} type="email" onChange={e=>setBotEmail(e.target.value)}/><Btn variant="secondary" onClick={()=>{if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(botEmail)){setBotError('Introduce un correo con formato válido.');return}setOtp(String(Math.floor(100000+Math.random()*900000)));setBotError('')}}>Enviar código</Btn></div><small>Demostración: no se enviará ningún correo electrónico real.</small></div>{otp&&<div className="alert info"><Mail size={19}/> Código de PRUEBA generado: <b>{otp}</b>. (Se muestra aquí porque esta versión no tiene servidor de correo).</div>}<div className="field"><label>Código de verificación <Required/></label><input inputMode="numeric" maxLength={6} value={otpTyped} onChange={e=>setOtpTyped(e.target.value.replace(/\D/g,'').slice(0,6))} placeholder="Ingresa el código de 6 dígitos"/></div>{botError&&<div className="alert error">{botError}</div>}<div className="modal-actions"><Btn variant="secondary" onClick={()=>setModal(null)}>Cancelar</Btn><Btn onClick={verifyBot} disabled={!otp||otpTyped.length!==6}>Verificar</Btn></div></Modal>}
    {modal==='seat'&&<Modal title="Asiento no disponible" onClose={()=>setModal(null)}><p>Lo sentimos, el asiento {visibleSeatNumber(conflictSeat)} fue ocupado antes de confirmar tu selección.</p><div className="highlight-box"><b>Asiento {visibleSeatNumber(conflictSeat)} · {seatFloor(conflictSeat)}</b><p>{trip?.origin} → {trip?.destination} · {trip?.date} · {trip?.time}</p></div><p>Selecciona otro asiento disponible para continuar. Tu viaje y la cantidad de pasajeros se conservan.</p><div className="modal-actions"><Btn variant="secondary" onClick={()=>{setModal(null);releaseHold(ownerId);setHoldUntil(0);goto('results')}}>Volver a las salidas</Btn><Btn onClick={()=>{setModal(null);releaseHold(ownerId);setHoldUntil(0);setSeats(v=>v.filter(s=>s!==conflictSeat));goto('seats')}}>Elegir otro asiento</Btn></div></Modal>}
    {modal==='prepay'&&<Modal title="¿Estás seguro de que quieres continuar al pago?" onClose={()=>setModal(null)}><p>Revisa tu información antes de pasar a pagar.</p>{people.map((p,i)=><div className="highlight-box" key={i}><b>{p.name} · {trip.busType} · Asiento {visibleSeatNumber(seats[i])}</b><p>{trip.origin} → {trip.destination} · {formatDate(trip.date)} · {trip.time}</p></div>)}<p>Al seleccionar continuar se generará una reserva ficticia temporal durante <b>30 minutos</b>. Si no se confirma el pago de demostración en ese tiempo, la selección se liberará.</p><div className="modal-actions"><Btn variant="secondary" onClick={()=>setModal(null)}>Volver al resumen</Btn><Btn onClick={confirmPrepay}>Continuar al pago</Btn></div></Modal>}
    {modal==='terms'&&<Modal title="Términos y condiciones del prototipo" onClose={()=>setModal(null)}><p>Este es un software educativo de simulación. Los destinos, horarios, tarifas, asientos, encomiendas y pagos no constituyen información comercial oficial. Las reservas se guardan solo en el navegador local.</p><p>No ingreses datos personales o bancarios reales.</p><div className="modal-actions"><Btn onClick={()=>setModal(null)}>Cerrar</Btn></div></Modal>}
    {modal==='contact'&&<Modal title="Contacto" onClose={()=>setModal(null)}><p>Este prototipo fue desarrollado con fines académicos para la materia de Interacción Humano-Computadora. No dispone de atención comercial de la empresa.</p><div className="modal-actions"><Btn onClick={()=>setModal(null)}>Cerrar</Btn></div></Modal>}
  </div>;
}
