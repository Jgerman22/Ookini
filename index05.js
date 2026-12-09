{
const obtenerElemento=id=>document.getElementById(id);
const escaparHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const crearIcono=n=>`<svg class="ic" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;
const crearInsignia=(k,icon,t)=>`<span class="st-badge st-${k}">${crearIcono(icon)}${escaparHTML(t)}</span>`;
const crearAvisoVisual=(k,icon,t)=>`<div class="app-note st-${k}">${crearIcono(icon)}<div>${t}</div></div>`;
const convertirNumero=v=>Math.max(0,parseInt(v,10)||0);
const formatearPrecio=v=>v==null?'—':'US$'+v.toLocaleString('en-US');
const nombresDeMeses=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const crearFechaLocal=f=>{const[y,m,d]=String(f).split('-').map(Number);return new Date(y,m-1,d)};
const formatearFecha=d=>{d=d instanceof Date?d:crearFechaLocal(d);return`${d.getDate()} ${nombresDeMeses[d.getMonth()]} ${d.getFullYear()}`};
const fechaISO=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fechaActual=()=>fechaISO(new Date());
const sumarDias=(f,n)=>{const d=crearFechaLocal(f);d.setDate(d.getDate()+n);return d};
const diferenciaEnDias=(a,b)=>Math.round((crearFechaLocal(b)-crearFechaLocal(a))/864e5);

// ---------- Avisos arriba al centro ----------
let nT;
function mostrarAviso(t,kind='ok'){const icon={ok:'circle-check',danger:'alert-octagon',warn:'alert-triangle',info:'info-circle'}[kind];
 const n=obtenerElemento('notice');n.setAttribute('role',kind==='danger'?'alert':'status');
 n.innerHTML=`<div class="app-note st-${kind}">${crearIcono(icon)}<div class="notice-message">${escaparHTML(t)}</div><button type="button" class="btn-link" id="nClose" aria-label="Cerrar aviso" title="Cerrar aviso">${crearIcono('x')}</button></div>`;
 obtenerElemento('nClose').onclick=()=>n.innerHTML='';clearTimeout(nT);if(kind!=='danger')nT=setTimeout(()=>n.innerHTML='',6000)}

// ---------- Datos de los packs ----------
const planes=[
 {n:'Basic',m:36,a:30,u:2,tx:500,wh:2},
 {n:'Standard',m:60,a:50,u:3,tx:1000,wh:10},
 {n:'Premium',m:84,a:70,u:5,tx:3000,wh:10},
 {n:'Premium Plus',m:108,a:90,u:8,tx:3000,wh:100}
];
const planesEspecializados={nom:{n:'Premium Plus Nómina',m:144,a:120},man:{n:'Premium Plus Manufactura',m:144,a:120}};
const gruposDeNecesidades=[
 {g:'Lo básico (todos los packs)',open:true,items:[
  {id:'cnt',l:'Contabilidad, bancos, CxC y CxP',t:0},
  {id:'inv',l:'Control de inventario',t:0,b:'saber cuánto inventario tiene sin esperar al conteo'},
  {id:'rec',l:'Facturas recurrentes (igualas, rentas)',t:0,b:'cobrar igualas y rentas cada mes sin volver a digitar'},
  {id:'fe',l:'Facturación electrónica (e-CF)',t:0,x:true,b:'emitir e-CF y sacar el 606, 607 y 608 sin volver a digitar'},
  {id:'pos',l:'Punto de venta',t:0,x:true}]},
 {g:'Desde Standard',items:[
  {id:'oc',l:'Órdenes de compra',t:1,b:'controlar lo que se compra antes de que llegue la factura'},
  {id:'mas',l:'Facturación masiva',t:1,b:'facturar a todos sus clientes de una vez'},
  {id:'tra',l:'Conteo físico y transferencias',t:1,b:'mover mercancía entre almacenes y cuadrar el inventario'},
  {id:'imp',l:'Importaciones (costos de importación)',t:1,b:'saber el costo real de lo que importa, con flete y aduana'},
  {id:'pro',l:'Proyectos',t:1,b:'ver si cada proyecto u obra gana o pierde dinero'},
  {id:'che',l:'Impresión de cheques',t:1}]},
 {g:'Desde Premium',items:[
  {id:'ped',l:'Pedidos de venta y despachos parciales',t:2,b:'tomar pedidos, aprobarlos y despachar por partes'},
  {id:'kit',l:'Kits o combos',t:2,b:'vender combos que descuentan cada componente del inventario'},
  {id:'cc',l:'Centros de costo o sucursales',t:2,b:'ver estados financieros por sucursal o línea de negocio'},
  {id:'fc',l:'Proyección de flujo de caja',t:2,b:'saber hoy cuánto efectivo tendrá en las próximas semanas'}]},
 {g:'Premium Plus especializado (uno por pack)',items:[
  {id:'nom',l:'Nómina y portal de colaboradores',v:'nom',b:'calcular la nómina y que cada empleado vea su volante'},
  {id:'man',l:'Manufactura o producción',v:'man',b:'controlar materia prima, producción y costo del producto terminado'}]}
];
const todasLasNecesidades=gruposDeNecesidades.flatMap(g=>g.items);
const perfilesDeNegocio={
 'Colmado o minimarket':{inv:1,fe:1,pos:1,usr:2,tx:450,alm:1},
 'Ferretería':{inv:1,oc:1,fe:1,pos:1,usr:3,tx:900,alm:1},
 'Distribuidora':{inv:1,oc:1,tra:1,imp:1,ped:1,fe:1,usr:5,tx:1200,alm:3},
 'Tienda o boutique':{inv:1,fe:1,pos:1,kit:1,usr:2,tx:400,alm:1},
 'Farmacia':{inv:1,oc:1,fe:1,pos:1,usr:3,tx:900,alm:1},
 'Restaurante':{inv:1,fe:1,pos:1,kit:1,usr:3,tx:800,alm:1},
 'Servicios u oficina':{rec:1,fe:1,pro:1,usr:2,tx:150,alm:0},
 'Constructora':{pro:1,oc:1,cc:1,fe:1,usr:4,tx:400,alm:1},
 'Taller':{inv:1,fe:1,usr:3,tx:400,alm:1},
 'Fábrica':{inv:1,oc:1,man:1,fe:1,usr:6,tx:1500,alm:2}
};
const rangosDeTransacciones=[['Hasta 100',100],['100 a 500',400],['500 a 1,000',900],['1,000 a 3,000',2000],['Más de 3,000',3500]];

obtenerElemento('needs').innerHTML=gruposDeNecesidades.map(g=>`<details class="grp"${g.open?' open':''}><summary>${g.g}</summary><div class="chk">${g.items.map(i=>`<label class="form-check"><input type="checkbox" id="n_${i.id}"><span>${i.l}${i.x?' <span class="small">(se contrata aparte)</span>':''}</span></label>`).join('')}</div></details>`).join('');
obtenerElemento('presets').innerHTML=Object.keys(perfilesDeNegocio).map(k=>`<button type="button" class="chip" aria-pressed="false" data-k="${escaparHTML(k)}">${escaparHTML(k)}</button>`).join('');
obtenerElemento('txChips').innerHTML=rangosDeTransacciones.map(([l,v])=>`<button type="button" class="chip" aria-pressed="false" data-v="${v}">${l}</button>`).join('');

const camposDelFormulario=['emp','con','tel','dir','giro','res','fvis','fdemo','fprox','usr','tx','alm','nemp','hoy','dolor','nota','mapIn'];
let visitaActual={id:null,photos:[],lat:null,lng:null,locSrc:'',seg:{}};
let manual=null;
function leerFormulario(){const s={...visitaActual,seg:{...(visitaActual.seg||{})}};camposDelFormulario.forEach(f=>s[f]=obtenerElemento(f).value);todasLasNecesidades.forEach(i=>s[i.id]=obtenerElemento('n_'+i.id).checked);return s}
function escribirFormulario(s){camposDelFormulario.forEach(f=>obtenerElemento(f).value=s[f]??'');todasLasNecesidades.forEach(i=>obtenerElemento('n_'+i.id).checked=!!s[i.id]);visitaActual={id:s.id||null,photos:[...(s.photos||[])],lat:s.lat??null,lng:s.lng??null,locSrc:s.locSrc||'',seg:{...(s.seg||{})}};limpiarError()}

// ---------- Recomendación ----------
function calcularRecomendacion(s,permitirEleccionManual=true){
 const u=Math.max(1,convertirNumero(s.usr)),tx=convertirNumero(s.tx),wh=convertirNumero(s.alm),ne=convertirNumero(s.nemp);
 const sel=todasLasNecesidades.filter(i=>s[i.id]);const why=[],warn=[],notes=[],out=[];
 let t=0;sel.forEach(i=>{if(i.t>t)t=i.t});
 const fitU=planes.findIndex(p=>p.u>=u),fitT=planes.findIndex(p=>p.tx>=tx),fitW=planes.findIndex(p=>p.wh>=wh);
 if(fitU<0)out.push(`${u} usuarios (el pack más grande trae 8)`);
 if(fitT<0)out.push(`${tx.toLocaleString('en-US')} transacciones al mes (el tope es 3,000)`);
 if(fitW<0)out.push(`${wh} almacenes (el tope es 100)`);
 const vs=sel.filter(i=>i.v);
 if(vs.length>1)out.push('nómina y manufactura juntas (cada Premium Plus trae solo una)');
 const level=Math.max(t,fitU<0?3:fitU,fitT<0?3:fitT,fitW<0?3:fitW);
 if(fitU===level&&level>0)why.push(`${u} usuarios a la vez`);
 if(fitT===level&&level>0)why.push(`${tx.toLocaleString('en-US')} facturas y compras al mes`);
 if(fitW===level&&level>0)why.push(`${wh} almacenes`);
 sel.filter(i=>!i.v&&!i.x&&i.t===level&&level>0).forEach(i=>why.push(i.l));
 let plan,lv=level;
 if(vs.length){plan={...planesEspecializados[vs[0].v],u:8,tx:3000,wh:100};lv=3;why.push(vs[0].l)}else plan={...planes[level]};
 if(out.length){warn.push('No cabe en un pack: '+out.join('; ')+'. Muestra el pack más cercano y pásalo a un asesor de Enterprise.');why.unshift('Es el pack más cercano, pero no cubre todo')}
 if(s.nom&&ne>25)notes.push(`El pack de nómina incluye 25 empleados; tiene ${ne}. Se compran paquetes adicionales.`);
 if(lv<3&&!out.length){const nx=planes[lv+1];
  if(u===plan.u)warn.push(`Usa los ${plan.u} usuarios del plan. Si suma uno más necesita ${nx.n}.`);
  if(tx>plan.tx*0.8)warn.push(`Usa el ${Math.round(tx/plan.tx*100)} % de las transacciones. ${nx.n} le da holgura.`)}
 if(s.fe)notes.push('Facturación electrónica: se activa contratando el servicio de e-CF, en cualquier pack.');
 if(s.pos)notes.push('Punto de venta: se cotiza por licencias aparte del pack.');
 if(!why.length)why.push('Lo que contó cabe en el pack de entrada');
 const r={plan,lv,why,warn,notes,sel,u,tx,wh,ne,out,recLv:lv,recN:plan.n};
 if(permitirEleccionManual&&manual!==null&&manual!==lv){
  r.plan={...planes[manual]};r.lv=manual;r.manual=true;r.warn=warn.filter(w=>w.startsWith('No cabe'));
  if(manual<r.recLv)r.warn.unshift(`Elegiste ${planes[manual].n} a mano, pero no cubre todo lo que necesita. Recomendado: ${r.recN}.`);
  else r.notes.unshift(`Elegiste ${planes[manual].n} a mano. Recomendado: ${r.recN}.`)}
 return r;
}
function obtenerDiaDePrueba(s){return s.fdemo?diferenciaEnDias(s.fdemo,fechaActual()):null}

// ---------- Fotos (IndexedDB) ----------
let idb=null;const mem={},urls={};
// Si el navegador no responde (p. ej. al abrir el archivo desde el disco), sigue sin esperar: las fotos quedan en memoria
function abrirBaseDeFotos(){return new Promise(res=>{setTimeout(res,3000);try{const q=indexedDB.open('adm_asesor',1);q.onblocked=()=>res();q.onupgradeneeded=()=>q.result.createObjectStore('ph');q.onsuccess=()=>{idb=q.result;res()};q.onerror=()=>res()}catch(e){res()}})}
function guardarFoto(k,b){mem[k]=b;if(!idb)return Promise.resolve();return new Promise(r=>{try{const t=idb.transaction('ph','readwrite');t.objectStore('ph').put(b,k);t.oncomplete=r;t.onerror=r}catch(e){r()}})}
function obtenerFoto(k){if(mem[k])return Promise.resolve(mem[k]);if(!idb)return Promise.resolve(null);return new Promise(r=>{try{const q=idb.transaction('ph').objectStore('ph').get(k);q.onsuccess=()=>{if(q.result)mem[k]=q.result;r(q.result||null)};q.onerror=()=>r(null)}catch(e){r(null)}})}
function eliminarFoto(k){delete mem[k];if(!idb)return;try{idb.transaction('ph','readwrite').objectStore('ph').delete(k)}catch(e){}}
async function obtenerUrlDeFoto(k){if(urls[k])return urls[k];const b=await obtenerFoto(k);if(!b)return null;urls[k]=URL.createObjectURL(b);return urls[k]}
function reducirFoto(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>{const M=1280,sc=Math.min(1,M/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(),'image/jpeg',0.72)};im.onerror=()=>{URL.revokeObjectURL(u);rej()};im.src=u})}
// Ubicación guardada dentro de la foto (EXIF), si el teléfono la incluyó
function leerUbicacionExif(buf){try{const v=new DataView(buf);if(v.getUint16(0)!==0xFFD8)return null;let o=2;
 while(o<v.byteLength-4){const mk=v.getUint16(o),len=v.getUint16(o+2);
  if(mk===0xFFE1&&v.getUint32(o+4)===0x45786966){const t=o+10,le=v.getUint16(t)===0x4949;const g16=p=>v.getUint16(p,le),g32=p=>v.getUint32(p,le);
   const ifd=t+g32(t+4);let gps=0;const n=g16(ifd);for(let i=0;i<n;i++){const e=ifd+2+i*12;if(g16(e)===0x8825)gps=t+g32(e+8)}
   if(!gps)return null;const m=g16(gps);let la,lo,lr='N',orf='E';
   const rat=p=>{const a=t+g32(p);const r=k=>g32(a+k*8)/g32(a+k*8+4);return r(0)+r(1)/60+r(2)/3600};
   for(let i=0;i<m;i++){const e=gps+2+i*12,tag=g16(e);if(tag===1)lr=String.fromCharCode(v.getUint8(e+8));if(tag===2)la=rat(e+8);if(tag===3)orf=String.fromCharCode(v.getUint8(e+8));if(tag===4)lo=rat(e+8)}
   if(la==null||lo==null||!isFinite(la)||!isFinite(lo)||(la===0&&lo===0))return null;return{lat:lr==='S'?-la:la,lng:orf==='W'?-lo:lo}}
  if((mk&0xFF00)!==0xFF00)break;o+=2+len}}catch(e){}return null}

async function mostrarFotos(){const ph=visitaActual.photos,name=obtenerElemento('emp').value||'el negocio';let h='';
 for(let i=0;i<3;i++){const k=ph[i],big=i===0?' big':'';
  if(k){const u=await obtenerUrlDeFoto(k);h+=`<div class="ph-wrap${big}"><div class="ph${big}">${u?`<img alt="Foto ${i+1} de ${escaparHTML(name)}" src="${u}">`:'Foto no disponible en este equipo'}</div><button type="button" class="btn btn-sm ph-del" data-del="${i}" aria-label="Quitar foto ${i+1} de ${escaparHTML(name)}" title="Quitar foto ${i+1}">${crearIcono('x')}</button></div>`}
  else if(i===ph.length)h+=`<button type="button" class="ph${big}" data-s="${i}">${crearIcono('camera')}${i===0?'Tomar foto del negocio':'Agregar otra foto'}</button>`}
 obtenerElemento('photos').innerHTML=h}
obtenerElemento('photos').onclick=ev=>{const d=ev.target.closest('[data-del]');if(d){visitaActual.photos.splice(+d.dataset.del,1);mostrarFotos();obtenerElemento('phMsg').textContent='Foto quitada. Toca Guardar para conservar el cambio.';return}
 if(ev.target.closest('button[data-s]')){obtenerElemento('fileIn').value='';obtenerElemento('fileIn').click()}};
obtenerElemento('fileIn').onchange=async()=>{const f=obtenerElemento('fileIn').files[0];if(!f)return;obtenerElemento('phMsg').textContent='Procesando la foto…';
 try{if(visitaActual.lat==null){const g=leerUbicacionExif(await f.slice(0,262144).arrayBuffer());if(g)establecerUbicacion(g.lat,g.lng,'de la foto')}
  const b=await reducirFoto(f);const k='ph_'+Date.now()+'_'+Math.random().toString(36).slice(2,6);await guardarFoto(k,b);visitaActual.photos.push(k);
  obtenerElemento('phMsg').textContent=`Foto agregada (${Math.round(b.size/1024)} KB).`;mostrarFotos()}catch(e){obtenerElemento('phMsg').textContent='No se pudo leer esa foto. Prueba con otra.'}};

// ---------- Ubicación ----------
function analizarUbicacion(t){t=String(t||'');const m=t.match(/@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/)||t.match(/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/)||t.match(/[?&](?:q|query|ll|destination)=(-?\d{1,2}\.\d+)(?:,|%2C)\s*(-?\d{1,3}\.\d+)/)||t.match(/(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/);
 if(!m)return null;const la=+m[1],lo=+m[2];return Math.abs(la)<=90&&Math.abs(lo)<=180?{lat:la,lng:lo}:null}
function establecerUbicacion(la,lo,src){visitaActual.lat=+(+la).toFixed(6);visitaActual.lng=+(+lo).toFixed(6);visitaActual.locSrc=src;mostrarUbicacion()}
function obtenerEnlaceDelMapa(s){if(s.lat!=null)return`https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`;const t=(s.mapIn||'').trim();return /^https?:\/\//.test(t)?t:null}
function mostrarUbicacion(){const s=leerFormulario(),l=obtenerEnlaceDelMapa(s);
 if(s.lat!=null)obtenerElemento('locBox').innerHTML=`${crearInsignia('ok','circle-check','Ubicación guardada')} <span class="small">${escaparHTML(s.locSrc)}: ${s.lat}, ${s.lng}</span><div class="acts"><a class="btn" href="${escaparHTML(l)}" target="_blank" rel="noopener">${crearIcono('map-pin')}Ver en Google Maps</a><a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}" target="_blank" rel="noopener">${crearIcono('route')}Cómo llegar</a></div>`;
 else if(l)obtenerElemento('locBox').innerHTML=`${crearInsignia('ok','circle-check','Enlace guardado')}<div class="acts"><a class="btn" href="${escaparHTML(l)}" target="_blank" rel="noopener">${crearIcono('external-link')}Abrir en Google Maps</a></div>`;
 else obtenerElemento('locBox').innerHTML=crearInsignia('neutral','circle','Sin ubicación todavía')}
obtenerElemento('mapIn').addEventListener('input',()=>{const g=analizarUbicacion(obtenerElemento('mapIn').value);if(g)establecerUbicacion(g.lat,g.lng,'del enlace');else{if(visitaActual.locSrc==='del enlace'){visitaActual.lat=visitaActual.lng=null;visitaActual.locSrc=''}mostrarUbicacion()}});
obtenerElemento('bGeo').onclick=()=>{const m=obtenerElemento('geoMsg');m.innerHTML=crearAvisoVisual('info','info-circle','Buscando tu ubicación…');
 const fail=()=>{m.innerHTML=crearAvisoVisual('warn','alert-triangle','Aquí no se pudo leer el GPS. Pega el enlace de Google Maps en el campo de arriba, o toma la foto con la ubicación de la cámara activada.')};
 try{if(!navigator.geolocation)return fail();const to=setTimeout(fail,12000);
  navigator.geolocation.getCurrentPosition(p=>{clearTimeout(to);establecerUbicacion(p.coords.latitude,p.coords.longitude,'del GPS');m.innerHTML=crearAvisoVisual('ok','circle-check',`Ubicación tomada, con precisión de ${Math.round(p.coords.accuracy)} m.`)},()=>{clearTimeout(to);fail()},{enableHighAccuracy:true,timeout:10000,maximumAge:60000})}catch(e){fail()}};

// ---------- Plan ----------
function mostrarPlan(s,r){const p=r.plan,d=obtenerDiaDePrueba(s);
 const meter=(lab,v,max)=>{const pc=Math.min(100,Math.round(v/max*100)),hot=v>max*0.8;return`<div class="meter"><div class="l"><span>${lab}</span><span>${v.toLocaleString('en-US')} de ${max.toLocaleString('en-US')} ${hot?crearInsignia('warn','alert-triangle',v>max?'Excede el límite':'Cerca del límite'):crearInsignia('ok','circle-check','Con holgura')}</span></div><div class="rail" role="img" aria-label="${lab}: ${v} de ${max}"><i class="${hot?'warn':''}" style="width:${pc}%"></i></div></div>`};
 let h=`<div class="small">${escaparHTML(s.emp||'Sin definir')}${d==null?'':d<0?' · la prueba aún no empieza':d>15?' · la prueba ya venció':` · día ${d} de 15 de la prueba`}</div>`;
 h+=`<div class="small plan-label">${r.manual?'Pack elegido':'Pack recomendado'}</div><div class="plan-name">${escaparHTML(p.n)}</div><span class="plan-badge plan-packs">Packs</span>`;
 h+=`<div><span class="metric">${formatearPrecio(p.a)}</span> al mes con pago anual · ${formatearPrecio(p.m)} con pago mensual</div><div class="small">Pago anual: ${formatearPrecio(p.a*12)} al año, ahorra ${formatearPrecio((p.m-p.a)*12)}, el equivalente a 2 meses.</div>`;
 h+=`<h3 class="plan-reason-title">Por qué</h3><ul class="why">${r.why.map(w=>`<li>${escaparHTML(w)}</li>`).join('')}</ul>`;
 h+=meter('Usuarios',r.u,p.u)+meter('Transacciones al mes',r.tx,p.tx)+(r.wh?meter('Almacenes',r.wh,p.wh):'');
 r.warn.forEach(w=>h+=crearAvisoVisual('warn','alert-triangle',escaparHTML(w)));r.notes.forEach(w=>h+=crearAvisoVisual('info','info-circle',escaparHTML(w)));
 obtenerElemento('resC').innerHTML=h;
 obtenerElemento('ladder').innerHTML=planes.map((pp,i)=>`<button type="button" class="step${i<r.lv?' short':''}" aria-pressed="${i===r.lv}" data-i="${i}"><b>${pp.n}</b>${formatearPrecio(pp.a)} al mes<br>${pp.u} usuarios${i===r.lv&&r.plan.n!==pp.n?`<br>${escaparHTML(r.plan.n)}`:''}${i<r.recLv?`<br>${crearInsignia('neutral','circle-x','No cubre')}`:''}${r.manual&&i===r.recLv?`<br>${crearInsignia('info','info-circle','Recomendado')}`:''}</button>`).join('')}
// Comparativa agrupada: precio, capacidad y funciones; resalta el pack elegido y lo que el cliente necesita
const columnaDelPack=n=>n===planesEspecializados.nom.n?4:n===planesEspecializados.man.n?5:planes.findIndex(p=>p.n===n);
function mostrarComparativa(r){
 const X=[...planes,{...planesEspecializados.nom,u:8,tx:3000,wh:100,ne:25},{...planesEspecializados.man,u:8,tx:3000,wh:100}];
 const cortos=['Basic','Standard','Premium','Premium Plus','PP Nómina','PP Manufactura'];
 const sel=columnaDelPack(r.plan.n),rec=columnaDelPack(r.recN),col=k=>k===sel?' col-sel':'';
 const incluye=(i,k)=>i.v?((k===4&&i.v==='nom')||(k===5&&i.v==='man')):Math.min(k,3)>=i.t;
 const marca=(cls,icon,t)=>`<span class="cmp-m ${cls}">${crearIcono(icon)}<span>${t}</span></span>`;
 const SI=marca('cmp-yes','circle-check','Sí'),NO=marca('cmp-no','minus','No'),FALTA=marca('cmp-miss','circle-x','No'),APARTE=marca('cmp-extra','plus','Aparte');
 const necesita=t=>`<span class="need-tag">Lo necesita${t?': '+escaparHTML(t):''}</span>`;
 const fila=(concepto,celdas,clase='')=>`<tr${clase?` class="${clase}"`:''}><th scope="row" class="tb-sticky">${concepto}</th>${celdas.map((c,k)=>`<td class="${col(k).trim()}">${c}</td>`).join('')}</tr>`;
 const grupo=(t,sub,filas)=>`<tbody><tr class="tb-group"><th scope="rowgroup" colspan="${X.length+1}"><span class="tb-group-in"><b>${t}</b>${sub?`<span>${sub}</span>`:''}</span></th></tr>${filas.join('')}</tbody>`;
 const cap=(v,max)=>v>max?`<span class="cmp-over">${max.toLocaleString('en-US')}</span>`:max.toLocaleString('en-US');
 let h=grupo('Precio','USD por mes, más impuestos',[
  fila('Pago anual, por mes',X.map(p=>`<b>${formatearPrecio(p.a)}</b>`)),
  fila('Pago mes a mes',X.map(p=>formatearPrecio(p.m))),
  fila('Total al año, pago anual',X.map(p=>formatearPrecio(p.a*12))),
  fila('Ahorro al año con pago anual',X.map(p=>`<span class="cmp-save">${formatearPrecio((p.m-p.a)*12)}</span>`))]);
 h+=grupo('Capacidad','Límites de cada pack',[
  fila(`Usuarios a la vez ${necesita(r.u)}`,X.map(p=>cap(r.u,p.u))),
  fila(`Transacciones al mes ${r.tx?necesita(r.tx.toLocaleString('en-US')):''}`,X.map(p=>cap(r.tx,p.tx))),
  fila(`Almacenes ${r.wh?necesita(r.wh):''}`,X.map(p=>cap(r.wh,p.wh))),
  fila(`Empleados en nómina ${r.sel.some(i=>i.id==='nom')&&r.ne?necesita(r.ne):''}`,X.map(p=>p.ne?`${p.ne} incluidos`:'<span class="cmp-no">—</span>'))]);
 gruposDeNecesidades.forEach(g=>{
  h+=grupo(escaparHTML(g.g),'',g.items.map(i=>{const lo=!!r.sel.find(x=>x.id===i.id);
   return fila(`${escaparHTML(i.l)}${lo?' '+necesita():''}`,X.map((_,k)=>i.x?APARTE:incluye(i,k)?SI:lo?FALTA:NO),lo?'row-need':'')}))});
 const cabecera=X.map((p,k)=>`<th scope="col" class="cmp-h${col(k)}"><span class="cmp-n">${cortos[k]}</span><span class="cmp-p">${formatearPrecio(p.a)}<small> al mes</small></span>${k===rec?crearInsignia('info','target-arrow','Recomendado'):''}${k===sel&&sel!==rec?crearInsignia('neutral','circle-check','Elegido'):''}</th>`).join('');
 obtenerElemento('cmp').innerHTML=`<div class="tb-wrap" role="region" aria-label="Comparativa de packs" tabindex="0"><table class="tb tb-cmp"><caption>Columna resaltada: ${escaparHTML(r.plan.n)}. Desliza a los lados para ver todos los packs.</caption><thead><tr><th scope="col" class="tb-sticky">Concepto</th>${cabecera}</tr></thead>${h}</table></div>
<ul class="cmp-legend" aria-label="Leyenda"><li>${SI} incluido</li><li>${NO} no incluido</li><li>${FALTA} lo necesita y el pack no lo trae</li><li>${APARTE} se contrata aparte</li><li><span class="cmp-over">0</span> no alcanza para este cliente</li></ul>
<p class="help">Todos los packs incluyen portal de clientes, API, asistente de IA y multimoneda.</p>`}

// ---------- Speech de la visita ----------
function normalizarTelefonoWhatsApp(t){let d=String(t).replace(/\D/g,'');if(d.length===10&&/^(809|829|849)/.test(d))d='1'+d;return d}
const OBJ=[
 ['"Ahora no tengo tiempo."','Entiendo, está atendiendo. ¿A qué hora le queda mejor que vuelva? Son 10 minutos. Si quiere, le dejo creada la prueba gratis y lo voy guiando por WhatsApp.'],
 ['"Está caro."','¿Cuánto le cuesta hoy un error de inventario o una factura mal hecha? Con pago anual ahorra 2 meses. Y puede empezar en un plan menor y subir cuando crezca, sin migrar nada.'],
 ['"Mi contador lo lleva todo."','Perfecto: invitémoslo. El sistema le saca el 606, 607 y 608 y él trabaja menos. Usted ve sus números sin esperar a fin de mes.'],
 ['"Ya tengo un sistema."','¿Qué le gusta y qué no de él? Si le falta inventario, facturación electrónica o verlo desde el celular, eso es lo que le muestro en la prueba.'],
 ['"No sé usar computadoras."','Se usa desde el celular, como una app. En la primera sesión lo dejamos listo con usted y su primera factura hecha.'],
 ['"Lo voy a pensar."','Claro. ¿Qué le falta ver para decidir? Le escribo el [día] y lo resolvemos antes de que termine su prueba de 15 días.'],
 ['"¿Y la facturación electrónica?"','Funciona en cualquier plan contratando el servicio de e-CF. Lo dejamos como parte de la implementación.'],
 ['"Necesito más usuarios."','Premium llega a 5 y Premium Plus a 8. Si necesita más, lo paso con un asesor de Enterprise.']];
function mostrarGuion(s,r){
 const pn=escaparHTML(r.plan.n),g=escaparHTML(s.giro||'negocios como el suyo');
 const b=r.sel.filter(i=>i.b).map(i=>escaparHTML(i.b)).slice(0,3);const bb=b.length?b.join('; '):'tener ventas, inventario y contabilidad en un solo lugar, desde el celular';
 const wa=`Hola ${s.con||''}, soy [tu nombre] de Adm Cloud. Gracias por recibirme hoy en ${s.emp||'su negocio'}. Como hablamos, el plan que mejor encaja es ${r.plan.n}. ¿Le parece si agendamos 30 minutos para dejar su cuenta lista con sus productos y su primera factura?`;
 obtenerElemento('sp').innerHTML=`<div class="card" id="spt">
<h3>1. Entrada al negocio (20 segundos)</h3>
<p class="say">Buenos días, ¿está el dueño o quien lleva la administración? Soy [tu nombre], de Adm Cloud. Estamos visitando ${g} de la zona para mostrarles cómo llevar la facturación electrónica, el inventario y la contabilidad desde el celular. ¿Me regala dos minutos?</p>
<h3 class="speech-step-title">2. Si el dueño no está</h3>
<p class="say">¿A qué hora lo encuentro? Le dejo mi número; ¿me da el WhatsApp del encargado para coordinar?</p>
<h3 class="speech-step-title">3. Preguntas mientras observas el local</h3>
<p class="q">¿Cómo factura hoy? ¿Ya emite comprobantes electrónicos?</p>
<p class="q">¿Cómo sabe cuánta mercancía tiene? ¿Cada cuánto hace conteo?</p>
<p class="q">¿Cuántas personas facturan o compran? ¿Tiene otra sucursal o almacén?</p>
<p class="q">¿Cuántas facturas hace en un mes, más o menos?</p>
<p class="q">¿Quién le lleva la contabilidad? ¿Tiene empleados en nómina?</p>
<p class="q">¿Qué es lo que más tiempo o dinero le cuesta del día a día?</p>
<h3 class="speech-step-title">4. Puente al valor</h3>
<p class="say">${s.dolor?`Me dice que lo que más le pesa es «${escaparHTML(s.dolor)}». `:''}Con Adm Cloud usted podría ${bb}. Y lo ve todo desde el celular, aunque no esté en el negocio.</p>
<h3 class="speech-step-title">5. Recomendación</h3>
<p class="say">Para un negocio de su tamaño el plan que le queda es <b>${pn}</b>: ${formatearPrecio(r.plan.a)} al mes en pago anual, o ${formatearPrecio(r.plan.m)} pagando mes a mes, más impuestos. Incluye actualizaciones, respaldo y soporte, y si crece sube de plan sin migrar nada.</p>
<h3 class="speech-step-title">6. Cierre en la visita: crear la prueba ahí mismo</h3>
<p class="say">Lo mejor es que lo pruebe 15 días gratis, y yo lo acompaño cada dos días por llamada o WhatsApp. Si le parece, la creamos ahora mismo desde su teléfono con su correo, y le dejo cargados un par de productos para que haga su primera factura. ¿Qué correo usa para el negocio?</p>
<h3 class="speech-step-title">7. Si dice «déjeme pensarlo»</h3>
<p class="say">Claro. ¿Le parece si le escribo el [día] por WhatsApp y le paso a mostrar 15 minutos con su contador? Así decide con todo claro.</p>
<h3 class="speech-step-title">8. WhatsApp el mismo día</h3>
<p class="say">${escaparHTML(wa)}</p>
<div class="acts">${s.tel?`<a class="btn btn-primary" target="_blank" rel="noopener" href="https://wa.me/${escaparHTML(normalizarTelefonoWhatsApp(s.tel))}?text=${encodeURIComponent(wa)}">${crearIcono('brand-whatsapp')}Enviar por WhatsApp a ${escaparHTML(s.tel)}</a>`:''}<button type="button" class="btn" id="bSp">${crearIcono('copy')}Copiar speech</button></div>
${s.tel?'':`<p class="help">Para enviarlo por WhatsApp, anota el teléfono en la pestaña Visita.</p>`}
</div>
<h2>Objeciones en el mostrador</h2>
${OBJ.map(o=>`<div class="card objection-card"><h3 class="objection-title">${escaparHTML(o[0])}</h3><p class="objection-copy">${escaparHTML(o[1])}</p></div>`).join('')}`;
 obtenerElemento('bSp').onclick=()=>copiarTexto(obtenerElemento('spt').innerText)}

// ---------- Seguimiento cada 2 días ----------
const RES={tel:['Contestó','No contestó','Pidió que llame luego'],wa:['Enviado','Respondió','Sin respuesta']};
const STOP=['No interesado','Activó su plan'];
function crearContactos(s,r){
 const w=(s.con||'').trim().split(/\s+/);const c=w[0]&&/^(don|doña|sr\.?|sra\.?|lic\.?|ing\.?)$/i.test(w[0])?w.slice(0,2).join(' '):w[0];
 const hola=c?`Hola ${c}`:'Hola';const e=s.emp||'su negocio';const pn=r.plan.n;
 const venc=s.fdemo?formatearFecha(sumarDias(s.fdemo,15)):'[fecha]';
 const tip=(r.sel.find(i=>i.b)||{}).b||'tener ventas, inventario y contabilidad en un solo lugar';
 const vm=`${hola}, le habla [tu nombre] de Adm Cloud. Le llamé para ayudarle con su cuenta de prueba. Le escribo por aquí para coordinar.`;
 return[
 {d:0,ch:'wa',t:'Bienvenida',o:'Que entre a su cuenta y agendar la sesión guiada.',m:`${hola}, le saluda [tu nombre] de Adm Cloud. ¡Bienvenido a su prueba gratis! Tiene 15 días, hasta el ${venc}, y yo lo voy a acompañar en el proceso. ¿Le parece si agendamos 30 minutos para dejar su cuenta lista con sus productos y hacer su primera factura juntos?`},
 {d:2,ch:'tel',t:'Arranque',o:'Que haga su primera factura. Si no ha entrado, háganlo juntos en la llamada.',q:['¿Pudo entrar a su cuenta? ¿Qué le pareció?','¿Ya registró los datos de su empresa y su logo?','¿Cargamos ahora 5 productos y 2 clientes para hacer su primera factura?','¿Qué es lo primero que quiere resolver con el sistema?'],m:vm},
 {d:4,ch:'wa',t:'Primer logro',o:'Mostrarle una función que resuelva su dolor y confirmar que usa la cuenta.',m:`${hola}, ¿cómo va con Adm Cloud? Una idea para ${e}: con el sistema puede ${tip}. Si quiere se lo muestro en 10 minutos por videollamada. ¿Ya pudo hacer su primera factura?`},
 {d:6,ch:'tel',t:'Revisión de uso',o:'Saber qué le falta y quién más decide.',q:['¿Qué ha podido hacer en estos días?','¿Hubo algo que no encontró o no funcionó como esperaba?','Además de usted, ¿quién más decide? ¿Su contador, un socio?','¿Lo invitamos a la próxima llamada?'],m:vm},
 {d:8,ch:'wa',t:'Propuesta',o:'Enviar plan y precio a mitad de la prueba.',m:`${hola}, ya va por la mitad de su prueba. Por lo que hemos visto, el plan que mejor encaja con ${e} es ${pn}: ${formatearPrecio(r.plan.a)} al mes pagando anual (ahorra 2 meses) o ${formatearPrecio(r.plan.m)} mes a mes, más impuestos. Incluye actualizaciones, respaldo y soporte. ¿Tiene alguna duda que le pueda aclarar?`},
 {d:10,ch:'tel',t:'Resolver dudas',o:'Responder objeciones y acordar una fecha de decisión.',q:['¿Qué le pareció la propuesta?','¿Hay algo que le impida decidir?','¿Lo revisó con su contador o socio?',`Si todo está claro, ¿lo dejamos activado antes del ${venc}?`],m:vm},
 {d:12,ch:'wa',t:'Faltan 3 días',o:'Recordar el vencimiento sin presionar.',m:`${hola}, le recuerdo que su prueba de Adm Cloud vence el ${venc}. Todo lo que ya configuró se queda al activar su plan ${pn}. ¿Qué le falta para decidir? Con gusto se lo resuelvo.`},
 {d:14,ch:'tel',t:'Cierre',o:'Activar el plan.',q:[`¿Avanzamos con el plan ${pn}?`,'¿Prefiere pago anual (ahorra 2 meses) o mensual?','¿Necesita factura con comprobante fiscal? ¿Incluimos facturación electrónica?','Lo acompaño ahora en el formulario de suscripción que aparece en su cuenta.'],m:vm},
 {d:16,ch:'wa',t:'Después de vencer',o:'Rescatar: entender qué faltó y ofrecer otra opción.',m:`${hola}, su prueba de Adm Cloud ya terminó, pero lo que cargó sigue en su cuenta: al entrar le aparece el formulario para activar su plan. ¿Qué le faltó para decidirse? Si le ayuda, podemos empezar con un plan más pequeño y subir después.`}]}
function obtenerSeguimientoPendiente(v){if(!v.fdemo||STOP.includes(v.res))return null;const T=crearContactos(v,calcularRecomendacion({...v},false));const seg=v.seg||{},t0=fechaActual();
 const p=T.filter(x=>!seg[x.d]&&fechaISO(sumarDias(v.fdemo,x.d))<=t0);return p.length?{t:p[0],n:p.length,late:diferenciaEnDias(fechaISO(sumarDias(v.fdemo,p[0].d)),t0)}:null}
function mostrarSeguimiento(s,r){
 if(!s.fdemo){obtenerElemento('cd').innerHTML=`<div class="card empty">${crearIcono('calendar-event')}<h3 class="empty-heading">Todavía no empieza la prueba</h3><p>Cuando el prospecto cree su cuenta de prueba de 15 días, marca la fecha y se arma el plan de contactos: una llamada o un WhatsApp cada dos días.</p><button type="button" class="btn btn-primary" data-start="1">La prueba empezó hoy</button></div>`;return}
 const d=obtenerDiaDePrueba(s),T=crearContactos(s,r),seg=visitaActual.seg||{},t0=fechaActual();const done=T.filter(x=>seg[x.d]).length,nowIdx=T.findIndex(x=>!seg[x.d]);
 let h=`<div class="card"><div class="small">${escaparHTML(s.emp||'Sin definir')} · pack ${escaparHTML(r.plan.n)}</div><div class="metric metric-current">${d<0?'La prueba aún no empieza':d>15?'La prueba ya venció':`Día ${d} de 15`}</div>
 <div class="rail" role="img" aria-label="${done} de ${T.length} contactos hechos"><i style="width:${Math.round(done/T.length*100)}%"></i></div>
 <p class="small small-tight">${done} de ${T.length} contactos hechos · vence el <span class="dt">${formatearFecha(sumarDias(s.fdemo,15))}</span></p>
 ${STOP.includes(s.res)?crearAvisoVisual(s.res==='Activó su plan'?'ok':'info',s.res==='Activó su plan'?'circle-check':'info-circle',`${escaparHTML(s.res)}: el seguimiento queda cerrado.`):''}
 ${s.tel?'':crearAvisoVisual('warn','alert-triangle','Falta el teléfono del prospecto, en la pestaña Visita, para llamar y enviar WhatsApp.')}</div><ol class="cad">`;
 T.forEach((x,i)=>{const due=sumarDias(s.fdemo,x.d),dueI=fechaISO(due),st=seg[x.d];const late=!st&&dueI<t0,isToday=!st&&dueI===t0;
  const chB=x.ch==='tel'?crearInsignia('neutral','phone','Llamada'):crearInsignia('neutral','brand-whatsapp','WhatsApp');
  const stB=st?crearInsignia('ok','circle-check','Hecho'):isToday?crearInsignia('info','clock','Hoy'):late?crearInsignia('warn','alert-triangle',`Atrasado ${diferenciaEnDias(dueI,t0)} d`):crearInsignia('neutral','circle','Pendiente');
  h+=`<li class="${i===nowIdx?'now':''}"><div class="hd"><span class="dia">Día ${x.d}</span><b>${x.t}</b>${chB}${stB}<span class="small dt">${formatearFecha(due)}</span></div>`;
  if(st){h+=`<p class="small small-tight">Hecho el ${formatearFecha(st.at)} · ${escaparHTML(st.r)}${st.n?' · '+escaparHTML(st.n):''}</p><button type="button" class="btn-link" data-undo="${x.d}">Deshacer</button></li>`;return}
  h+=`<details${i===nowIdx?' open':''}><summary>Objetivo: ${escaparHTML(x.o)}</summary>`;
  if(x.ch==='tel'){h+=x.q.map(q=>`<p class="q">${escaparHTML(q)}</p>`).join('');
   if(s.tel)h+=`<div class="acts"><a class="btn" href="tel:${escaparHTML(s.tel.replace(/[^\d+]/g,''))}">${crearIcono('phone')}Llamar al ${escaparHTML(s.tel)}</a></div>`;
   h+=`<p class="small small-spaced">Si no contesta, envía este WhatsApp:</p>`}
  h+=`<p class="say" id="msg_${x.d}">${escaparHTML(x.m)}</p><div class="acts">${s.tel?`<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${escaparHTML(normalizarTelefonoWhatsApp(s.tel))}?text=${encodeURIComponent(x.m)}">${crearIcono('brand-whatsapp')}Abrir WhatsApp</a>`:''}<button type="button" class="btn" data-cp="${x.d}">${crearIcono('copy')}Copiar mensaje</button></div>
  <div class="g2 form-grid-tight"><div class="fld"><label for="sr_${x.d}">Resultado</label><select id="sr_${x.d}">${RES[x.ch].map(o=>`<option>${o}</option>`).join('')}</select></div><div class="fld"><label for="sn_${x.d}">Nota</label><input id="sn_${x.d}"></div></div>
   <button type="button" class="btn${i===nowIdx?' btn-primary':''} button-wide-spaced" data-done="${x.d}">${crearIcono('circle-check')}Marcar como hecho</button></details></li>`});
 obtenerElemento('cd').innerHTML=h+'</ol>'}
obtenerElemento('cd').onclick=ev=>{
 if(ev.target.closest('[data-start]')){obtenerElemento('fdemo').value=fechaActual();obtenerElemento('res').value='Creó demo';actualizarTodo();mostrarAviso('La prueba empezó hoy. Ya está armado el plan de contactos.','ok');return}
 const cp=ev.target.closest('[data-cp]');if(cp){copiarTexto(obtenerElemento('msg_'+cp.dataset.cp).innerText);return}
 const dn=ev.target.closest('[data-done]'),un=ev.target.closest('[data-undo]');if(!dn&&!un)return;
 visitaActual.seg=visitaActual.seg||{};let msg;
 if(dn){const k=dn.dataset.done;visitaActual.seg[k]={r:obtenerElemento('sr_'+k).value,n:obtenerElemento('sn_'+k).value.trim(),at:fechaActual()};msg=`Contacto del día ${k} marcado como hecho.`}else{delete visitaActual.seg[un.dataset.undo];msg=`Contacto del día ${un.dataset.undo} vuelve a pendiente.`}
 if(obtenerElemento('emp').value.trim())guardarVisita(msg);else{actualizarTodo();mostrarError();mostrarAviso('Ponle nombre al negocio para guardar el seguimiento.','danger')}};

// ---------- Visitas guardadas ----------
let list=[];try{list=JSON.parse(localStorage.getItem('adm_visitas')||'[]')}catch(e){}
function guardarVisitas(){try{localStorage.setItem('adm_visitas',JSON.stringify(list));return true}catch(e){mostrarAviso('No se pudo guardar en este navegador. Revisa el espacio disponible.','danger');return false}}
function obtenerAgenda(){return list.map(v=>({v,p:obtenerSeguimientoPendiente(v)})).filter(x=>x.p).sort((a,b)=>b.p.late-a.p.late)}
const RESB={'Interesado':['info','target-arrow'],'Creó demo':['info','calendar-event'],'Volver otro día':['warn','clock'],'No está el dueño':['warn','clock'],'No interesado':['neutral','circle-x'],'Activó su plan':['ok','circle-check']};
async function mostrarVisitas(){const q=obtenerElemento('q').value.toLowerCase().trim();
 const A=obtenerAgenda();
 obtenerElemento('agenda').innerHTML=A.length?`<h2>Hoy toca (${A.length})</h2>`+A.map(({v,p})=>`<button type="button" class="row-btn" data-open="${escaparHTML(v.id)}" data-ir="cd"><span><b>${escaparHTML(v.emp)}</b><br><span class="small">Día ${p.t.d} · ${p.t.ch==='tel'?'Llamada':'WhatsApp'}: ${escaparHTML(p.t.t)}${p.n>1?` · ${p.n} pendientes`:''}</span></span>${p.late>0?crearInsignia('warn','alert-triangle',`Atrasado ${p.late} d`):crearInsignia('info','clock','Hoy')}</button>`).join('')
  :(list.some(v=>v.fdemo&&!STOP.includes(v.res))?`<h2>Hoy toca</h2>${crearAvisoVisual('ok','circle-check','Nada pendiente para hoy.')}`:'');
 if(!list.length){obtenerElemento('list').innerHTML=`<div class="card empty">${crearIcono('map-pin')}<h3 class="empty-heading">Todavía no hay visitas</h3><p>Aquí se guardan los negocios que visitas, con su foto, ubicación, plan y seguimiento.</p><button type="button" class="btn btn-primary" data-new="1">${crearIcono('plus')}Registrar la primera visita</button></div>`;return}
 const fr=obtenerElemento('fres').value;
 const L=list.filter(v=>(!fr||v.res===fr)&&(!q||[v.emp,v.giro,v.res,v.con,v.tel].join(' ').toLowerCase().includes(q))).sort((a,b)=>(b.saved||0)-(a.saved||0));
 if(!L.length){obtenerElemento('list').innerHTML=`<div class="card empty"><h3>Ninguna visita coincide con la búsqueda</h3><p>Hay ${list.length} visita${list.length===1?'':'s'} en total. Quita los filtros para verlas.</p><button type="button" class="btn" data-clear="1">${crearIcono('x')}Quitar los filtros</button></div>`;return}
 const th=await Promise.all(L.map(v=>v.photos&&v.photos[0]?obtenerUrlDeFoto(v.photos[0]):null));
 obtenerElemento('list').innerHTML=`<p class="small">${L.length} de ${list.length} clientes · el más reciente primero</p>`+L.map((v,i)=>{const r=calcularRecomendacion({...v},false),d=obtenerDiaDePrueba(v),ml=obtenerEnlaceDelMapa(v),[k,icn]=RESB[v.res]||['neutral','circle'],nh=obtenerHistorial(v).length;
  return`<article class="vis"><div class="th">${th[i]?`<img alt="" src="${th[i]}">`:crearIcono('camera')}</div><div><b>${escaparHTML(v.emp||'Sin definir')}</b><div class="m">${escaparHTML(v.giro||'')}${v.fvis?` · visitado el <span class="dt">${formatearFecha(v.fvis)}</span>`:''}</div><div class="m">${escaparHTML(r.recN)}${d!=null&&d>=0&&d<=15?` · día ${d} de 15`:''}${v.fprox?` · próximo contacto <span class="dt">${formatearFecha(v.fprox)}</span>`:''}</div><div class="m">${crearIcono('history')} ${v.saved?`Actualizado el <span class="dt">${formatearFechaHora(v.saved)}</span> · `:''}${nh} movimiento${nh===1?'':'s'}</div><div class="visit-status">${crearInsignia(k,icn,v.res)}</div>
  <div class="acts"><button type="button" class="btn btn-sm btn-primary" data-det="${escaparHTML(v.id)}">${crearIcono('history')}Ver detalle</button><button type="button" class="btn btn-sm" data-open="${escaparHTML(v.id)}">Editar</button>${v.fdemo?`<button type="button" class="btn btn-sm" data-open="${escaparHTML(v.id)}" data-ir="cd">Seguimiento</button>`:''}${ml?`<a class="btn btn-sm" href="${escaparHTML(ml)}" target="_blank" rel="noopener">${crearIcono('map-pin')}Mapa</a>`:''}<button type="button" class="btn btn-sm" data-del="${escaparHTML(v.id)}" aria-label="Borrar la visita de ${escaparHTML(v.emp||'Sin definir')}" title="Borrar la visita de ${escaparHTML(v.emp||'Sin definir')}">${crearIcono('trash')}Borrar</button></div></div></article>`}).join('')}
obtenerElemento('q').addEventListener('input',mostrarVisitas);
obtenerElemento('fres').addEventListener('change',mostrarVisitas);
function abrirVisita(id,pane){const v=list.find(x=>x.id===id);if(!v)return;
 manual=null;escribirFormulario(v);actualizarTodo();navegarA(pane||'vi');window.scrollTo(0,0);mostrarAviso(`Abierta la visita de ${v.emp}.`,'info')}
obtenerElemento('li').onclick=ev=>{
 if(ev.target.closest('[data-new]')){crearVisitaNueva();navegarA('vi');return}
 if(ev.target.closest('[data-clear]')){obtenerElemento('q').value='';obtenerElemento('fres').value='';mostrarVisitas();obtenerElemento('q').focus();return}
 const det=ev.target.closest('[data-det]');if(det){mostrarDetalle(det.dataset.det,det);return}
 const del=ev.target.closest('[data-del]');if(del){const v=list.find(x=>x.id===del.dataset.del);if(!v)return;
  mostrarConfirmacion(`¿Borrar la visita de ${v.emp||'Sin definir'}?`,'Se borran sus datos, fotos y seguimiento de este teléfono. No se puede deshacer.','Borrar visita',del,()=>{(v.photos||[]).forEach(eliminarFoto);list=list.filter(x=>x.id!==v.id);guardarVisitas();if(visitaActual.id===v.id)visitaActual.id=null;mostrarVisitas();actualizarTodo();mostrarAviso(`Visita de ${v.emp||'Sin definir'} borrada.`,'ok')});return}
 const op=ev.target.closest('[data-open]');if(op)abrirVisita(op.dataset.open,op.dataset.ir)};

// ---------- Historial y detalle de cada cliente ----------
const etiquetasCampos={emp:'Negocio',con:'Contacto',tel:'Teléfono',dir:'Dirección',giro:'Giro',res:'Resultado',fvis:'Fecha de visita',fdemo:'Inicio de la prueba',fprox:'Próximo contacto',usr:'Usuarios',tx:'Transacciones al mes',alm:'Almacenes',nemp:'Empleados',hoy:'Hoy usa',dolor:'Dolor principal',nota:'Notas'};
const camposDeFecha=['fvis','fdemo','fprox'];
const recortar=(t,n=60)=>{t=String(t??'').trim();return t.length>n?t.slice(0,n-1)+'…':t};
const formatearFechaHora=ts=>{const d=new Date(ts);return`${formatearFecha(d)}, ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
const valorLegible=(f,v)=>v===''?'vacío':camposDeFecha.includes(f)?formatearFecha(v):`«${recortar(v)}»`;
// Compara la versión anterior con la nueva y describe cada cambio en una línea
function calcularCambios(a,b){
 if(!a)return['Cliente registrado'];const c=[];
 Object.keys(etiquetasCampos).forEach(f=>{const x=String(a[f]??'').trim(),y=String(b[f]??'').trim();if(x!==y)c.push(`${etiquetasCampos[f]}: ${valorLegible(f,x)} → ${valorLegible(f,y)}`)});
 const puestas=todasLasNecesidades.filter(i=>b[i.id]&&!a[i.id]).map(i=>i.l),quitadas=todasLasNecesidades.filter(i=>a[i.id]&&!b[i.id]).map(i=>i.l);
 if(puestas.length)c.push('Necesidades agregadas: '+puestas.join(', '));
 if(quitadas.length)c.push('Necesidades quitadas: '+quitadas.join(', '));
 const fa=(a.photos||[]).length,fb=(b.photos||[]).length;if(fa!==fb)c.push(`Fotos: ${fa} → ${fb}`);
 if(a.lat!==b.lat||a.lng!==b.lng)c.push(b.lat!=null?'Ubicación actualizada':'Ubicación quitada');
 const sa=a.seg||{},sb=b.seg||{};
 Object.keys(sb).filter(k=>!sa[k]).forEach(k=>c.push(`Seguimiento del día ${k} hecho: ${sb[k].r}${sb[k].n?' · '+recortar(sb[k].n,40):''}`));
 Object.keys(sa).filter(k=>!sb[k]).forEach(k=>c.push(`Seguimiento del día ${k} vuelve a pendiente`));
 const pa=calcularRecomendacion({...a},false).recN,pb=calcularRecomendacion({...b},false).recN;if(pa!==pb)c.push(`Pack recomendado: ${pa} → ${pb}`);
 return c}
// Movimientos del cliente, del más reciente al más antiguo. Las visitas guardadas antes del historial muestran su fecha de registro.
function obtenerHistorial(v){const h=[...(v.hist||[])];
 if(!h.length||h[0].c[0]!=='Cliente registrado'){const t=parseInt(String(v.id||'').slice(1),10);if(t)h.unshift({at:t,c:['Cliente registrado'],previo:true})}
 return h.reverse()}

async function mostrarDetalle(id,from){const v=list.find(x=>x.id===id);if(!v)return;
 const r=calcularRecomendacion({...v},false),ml=obtenerEnlaceDelMapa(v),[k,icn]=RESB[v.res]||['neutral','circle'],d=obtenerDiaDePrueba(v);
 const fotos=(await Promise.all((v.photos||[]).map(obtenerUrlDeFoto))).filter(Boolean);
 const vacio='<span class="det-empty">Sin dato</span>';
 const txt=x=>String(x??'').trim()?escaparHTML(x):vacio;
 const fecha=x=>x?`<span class="dt">${formatearFecha(x)}</span>`:vacio;
 const dato=(t,x)=>`<div class="det-item"><dt>${t}</dt><dd>${x}</dd></div>`;
 const seccion=(t,x)=>`<section class="det-sec"><h3>${t}</h3>${x}</section>`;
 const tel=String(v.tel||'').trim();
 const seg=Object.entries(v.seg||{}).sort((a,b)=>a[0]-b[0]);
 const hist=obtenerHistorial(v);
 let h=`<div class="det-top"><div>${crearInsignia(k,icn,v.res)} <span class="small">${escaparHTML(v.giro||'Sin giro')}</span></div></div>`;
 if(fotos.length)h+=`<div class="det-fotos">${fotos.map((u,i)=>`<img src="${u}" alt="Foto ${i+1} de ${escaparHTML(v.emp)}">`).join('')}</div>`;
 h+=seccion('Contacto',`<dl class="det-grid">${dato('Contacto',txt(v.con))}${dato('Teléfono',tel?`<a href="tel:${escaparHTML(tel.replace(/[^\d+]/g,''))}">${escaparHTML(tel)}</a>`:vacio)}${dato('Dirección',txt(v.dir))}${dato('Ubicación',ml?`<a href="${escaparHTML(ml)}" target="_blank" rel="noopener">Ver en Google Maps</a>`:vacio)}</dl>`);
 h+=seccion('Visita y prueba',`<dl class="det-grid">${dato('Fecha de visita',fecha(v.fvis))}${dato('Inicio de la prueba',v.fdemo?`${fecha(v.fdemo)}${d!=null&&d>=0&&d<=15?` · día ${d} de 15`:d>15?' · vencida':''}`:vacio)}${dato('Próximo contacto',fecha(v.fprox))}${dato('Hoy usa',txt(v.hoy))}</dl>`);
 h+=seccion('Operación',`<dl class="det-grid det-grid-4">${dato('Usuarios',convertirNumero(v.usr))}${dato('Transacciones al mes',convertirNumero(v.tx).toLocaleString('en-US'))}${dato('Almacenes',convertirNumero(v.alm))}${dato('Empleados',convertirNumero(v.nemp))}</dl>`);
 h+=seccion('Pack recomendado',`<p class="det-plan"><b>${escaparHTML(r.recN)}</b> · ${formatearPrecio(r.plan.a)} al mes con pago anual · ${formatearPrecio(r.plan.m)} mes a mes</p>${r.out.length?crearAvisoVisual('warn','alert-triangle','No cabe en un pack: '+escaparHTML(r.out.join('; '))):''}`);
 h+=seccion('Qué necesita',r.sel.length?`<ul class="det-tags">${r.sel.map(i=>`<li>${escaparHTML(i.l)}</li>`).join('')}</ul>`:`<p>${vacio}</p>`);
 h+=seccion('Dolor y notas',`<dl class="det-grid det-grid-1">${dato('Dolor principal',txt(v.dolor))}${dato('Notas de la visita',txt(v.nota))}</dl>`);
 h+=seccion(`Seguimiento (${seg.length} contacto${seg.length===1?'':'s'})`,seg.length?`<ul class="det-list">${seg.map(([dia,x])=>`<li><b>Día ${dia}</b> · <span class="dt">${formatearFecha(x.at)}</span> · ${escaparHTML(x.r)}${x.n?` · ${escaparHTML(x.n)}`:''}</li>`).join('')}</ul>`:`<p class="small">${v.fdemo?'Todavía no hay contactos hechos.':'La prueba no ha empezado.'}</p>`);
 h+=seccion(`Historial (${hist.length})`,`<ol class="tl">${hist.map(e=>`<li><div class="tl-hd"><span class="dt">${formatearFechaHora(e.at)}</span>${e.res?(([kk,ii])=>crearInsignia(kk,ii,e.res))(RESB[e.res]||['neutral','circle']):''}${e.plan?`<span class="small">${escaparHTML(e.plan)}</span>`:''}</div><ul>${e.c.map(x=>`<li>${escaparHTML(x)}</li>`).join('')}</ul>${e.previo?'<p class="small">Guardado antes de que existiera el historial; los cambios anteriores no se registraron.</p>':''}</li>`).join('')}</ol>`);
 obtenerElemento('detT').textContent=v.emp||'Sin definir';
 obtenerElemento('detB').innerHTML=h;
 obtenerElemento('detActs').innerHTML=`<button type="button" class="btn" data-crm="${escaparHTML(v.id)}">${crearIcono('copy')}Copiar nota CRM</button>${v.fdemo?`<button type="button" class="btn" data-open="${escaparHTML(v.id)}" data-ir="cd">${crearIcono('calendar-event')}Seguimiento</button>`:''}<button type="button" class="btn btn-primary" data-open="${escaparHTML(v.id)}">Editar visita</button>`;
 detFrom=from;const dl=obtenerElemento('det');try{dl.showModal()}catch(e){dl.setAttribute('open','')}obtenerElemento('detB').scrollTop=0;obtenerElemento('detX').focus()}
let detFrom=null;
// La ventana de detalle se crea aquí si no está en el HTML, para que su ausencia no detenga el resto de la app
if(!obtenerElemento('det')){const dl=document.createElement('dialog');dl.id='det';dl.className='dlg-det';dl.setAttribute('aria-labelledby','detT');
 dl.innerHTML=`<div class="det-in"><div class="det-head"><h2 id="detT"></h2><button type="button" class="btn btn-sm" id="detX" aria-label="Cerrar detalle" title="Cerrar detalle">${crearIcono('x')}</button></div><div class="det-body" id="detB"></div><div class="det-foot acts" id="detActs"></div></div>`;
 document.body.appendChild(dl)}
function cerrarDetalle(){try{obtenerElemento('det').close()}catch(e){obtenerElemento('det').removeAttribute('open')}}
obtenerElemento('det').addEventListener('close',()=>{if(detFrom&&document.contains(detFrom))detFrom.focus()});
obtenerElemento('det').onclick=ev=>{const dl=obtenerElemento('det');
 if(ev.target===dl||ev.target.closest('#detX')){cerrarDetalle();return}
 const crm=ev.target.closest('[data-crm]');if(crm){const v=list.find(x=>x.id===crm.dataset.crm);if(v)copiarTexto(crearNotaParaCRM(v,calcularRecomendacion({...v},false)));return}
 const op=ev.target.closest('[data-open]');if(op){detFrom=null;cerrarDetalle();abrirVisita(op.dataset.open,op.dataset.ir)}};

// ---------- Ventana de confirmación propia ----------
let dlgCb=null,dlgFrom=null;
function mostrarConfirmacion(t,b,yes,from,cb){obtenerElemento('dlgT').textContent=t;obtenerElemento('dlgB').textContent=b;obtenerElemento('dlgYes').textContent=yes;dlgCb=cb;dlgFrom=from;try{obtenerElemento('dlg').showModal()}catch(e){if(confirmacionAlternativa(t))cb()}obtenerElemento('dlgNo').focus()}
function confirmacionAlternativa(){return false}
function cerrarConfirmacion(){try{obtenerElemento('dlg').close()}catch(e){}if(dlgFrom&&document.contains(dlgFrom))dlgFrom.focus()}
obtenerElemento('dlgNo').onclick=cerrarConfirmacion;obtenerElemento('dlgX').onclick=cerrarConfirmacion;obtenerElemento('dlgYes').onclick=()=>{const cb=dlgCb;cerrarConfirmacion();if(cb)cb()};
obtenerElemento('dlg').addEventListener('click',ev=>{if(ev.target===obtenerElemento('dlg'))cerrarConfirmacion()});
obtenerElemento('dlg').addEventListener('close',()=>{if(dlgFrom&&document.contains(dlgFrom)&&!obtenerElemento('dlg').contains(document.activeElement))dlgFrom.focus()});

function crearNotaParaCRM(s,r){const d=obtenerDiaDePrueba(s),ml=obtenerEnlaceDelMapa(s);
 return `Negocio: ${s.emp||'Sin definir'} | Contacto: ${s.con||'Sin definir'} | Tel: ${s.tel||'Sin definir'}
Giro: ${s.giro||'Sin definir'} | Dirección: ${s.dir||'Sin definir'}${ml?`\nUbicación: ${ml}`:''}
Visita: ${s.fvis?formatearFecha(s.fvis):'-'} | Resultado: ${s.res}${s.fdemo?` | Prueba desde: ${formatearFecha(s.fdemo)}${d!=null?` (día ${d} de 15)`:''}`:''}${s.fprox?` | Próximo contacto: ${formatearFecha(s.fprox)}`:''}
Hoy usa: ${s.hoy} | Volumen: ${convertirNumero(s.usr)} usuarios, ${convertirNumero(s.tx)} transacciones al mes, ${convertirNumero(s.alm)} almacenes${convertirNumero(s.nemp)?`, ${convertirNumero(s.nemp)} empleados`:''}
Necesita: ${r.sel.map(i=>i.l).join(', ')||'Sin definir'}
Dolor: ${s.dolor||'Sin definir'}${s.nota?`\nNotas: ${s.nota}`:''}
Seguimiento: ${Object.keys(s.seg||{}).length} contactos hechos${Object.entries(s.seg||{}).map(([k,x])=>`\n  Día ${k} (${formatearFecha(x.at)}): ${x.r}${x.n?' - '+x.n:''}`).join('')}
Pack: ${r.plan.n} (USD ${r.plan.a} al mes con pago anual, USD ${r.plan.m} mensual)${r.out.length?'\nNo cabe en pack: '+r.out.join('; '):''}`}
function copiarTexto(t){try{navigator.clipboard.writeText(t).then(()=>mostrarAviso('Copiado.','ok'),()=>mostrarAviso('No se pudo copiar. Selecciona el texto y cópialo a mano.','danger'))}catch(e){mostrarAviso('No se pudo copiar. Selecciona el texto y cópialo a mano.','danger')}}

// ---------- Errores de campo ----------
function mostrarError(){obtenerElemento('emp').setAttribute('aria-invalid','true');obtenerElemento('empErr').innerHTML=`${crearIcono('alert-circle')}Escribe el nombre del negocio para poder guardar.`}
function limpiarError(){obtenerElemento('emp').removeAttribute('aria-invalid');obtenerElemento('empErr').textContent=''}
obtenerElemento('emp').addEventListener('input',()=>{if(obtenerElemento('emp').value.trim())limpiarError()});

// ---------- Navegación, render y guardado ----------
function navegarA(p){document.body.classList.toggle('no-bar',p!=='vi');[...obtenerElemento('tabs').children].forEach(x=>x.setAttribute('aria-selected',String(x.dataset.p===p)));document.querySelectorAll('.pane').forEach(x=>x.classList.toggle('on',x.id===p));if(p==='li')mostrarVisitas()}
obtenerElemento('tabs').onclick=ev=>{const b=ev.target.closest('button');if(b){navegarA(b.dataset.p);window.scrollTo(0,0)}};
function actualizarEncabezado(s,r){const ag=obtenerAgenda().length;obtenerElemento('hsub').textContent=`${ag?`${ag} seguimiento${ag>1?'s':''} para hoy · `:''}${list.length} prospecto${list.length===1?'':'s'} · ${s.emp?`${s.emp}: ${r.plan.n}`:'visita nueva'}`}
function actualizarVista(){const s=leerFormulario(),r=calcularRecomendacion(s);mostrarPlan(s,r);mostrarComparativa(r);mostrarGuion(s,r);mostrarSeguimiento(s,r);actualizarEncabezado(s,r);
 document.querySelectorAll('#presets .chip').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.k===s.giro)));
 document.querySelectorAll('#txChips .chip').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.v===convertirNumero(s.tx))));
 try{localStorage.setItem('adm_borrador',JSON.stringify(s))}catch(e){}}
function actualizarTodo(){actualizarVista();mostrarUbicacion();mostrarFotos()}
let rT;const soft=()=>{clearTimeout(rT);rT=setTimeout(actualizarVista,150)};
obtenerElemento('vi').addEventListener('input',ev=>{if(ev.target.id!=='mapIn')soft()});
obtenerElemento('vi').addEventListener('change',ev=>{if(ev.target.type==='checkbox'||ev.target.tagName==='SELECT'||ev.target.type==='date')soft()});
obtenerElemento('presets').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const p=perfilesDeNegocio[b.dataset.k];
 todasLasNecesidades.forEach(i=>{if(i.id!=='cnt')obtenerElemento('n_'+i.id).checked=false});
 Object.entries(p).forEach(([k,v])=>{if(obtenerElemento('n_'+k))obtenerElemento('n_'+k).checked=true;else if(obtenerElemento(k))obtenerElemento(k).value=v});obtenerElemento('giro').value=b.dataset.k;manual=null;actualizarVista()};
obtenerElemento('txChips').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;obtenerElemento('tx').value=b.dataset.v;actualizarVista()};
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const[f,d]=b.dataset.d.split(':');const el=obtenerElemento(f);el.value=Math.max(+el.min||0,convertirNumero(el.value)+ +d);actualizarVista()});
obtenerElemento('ladder').onclick=ev=>{const b=ev.target.closest('.step');if(!b)return;const i=+b.dataset.i;manual=(manual===i)?null:i;actualizarVista()};
obtenerElemento('res').addEventListener('change',()=>{if(obtenerElemento('res').value==='Creó demo'&&!obtenerElemento('fdemo').value){obtenerElemento('fdemo').value=fechaActual();soft()}});
function guardarVisita(msg){const s=leerFormulario();if(!s.emp.trim()){navegarA('vi');mostrarError();obtenerElemento('emp').focus();return false}
 if(!s.id){s.id='v'+Date.now();visitaActual.id=s.id}
 const i=list.findIndex(v=>v.id===s.id),prev=i>=0?list[i]:null,cambios=calcularCambios(prev,s);
 // Cada guardado con cambios queda en el historial del cliente
 s.hist=[...((prev&&prev.hist)||[])];
 if(cambios.length){s.saved=Date.now();s.hist.push({at:s.saved,res:s.res,plan:calcularRecomendacion({...s},false).recN,c:cambios})}else s.saved=prev.saved||Date.now();
 if(i>=0)list[i]=s;else list.unshift(s);
 if(!cambios.length&&!msg){mostrarAviso(`Sin cambios desde el último guardado de ${s.emp}.`,'info');return true}
 if(guardarVisitas()){actualizarVista();mostrarAviso(msg||`Visita de ${s.emp} guardada.`,'ok')}return true}
obtenerElemento('bSave').onclick=()=>{obtenerElemento('bSave').disabled=true;try{guardarVisita()}finally{setTimeout(()=>obtenerElemento('bSave').disabled=false,400)}};
function crearVisitaNueva(){manual=null;escribirFormulario({fvis:fechaActual(),res:'Interesado',usr:1,tx:0,alm:0,nemp:0,hoy:'Excel o manual',cnt:true});obtenerElemento('geoMsg').innerHTML='';obtenerElemento('phMsg').textContent='';actualizarTodo()}
obtenerElemento('bNew').onclick=()=>{crearVisitaNueva();navegarA('vi');window.scrollTo(0,0);obtenerElemento('emp').focus()};
obtenerElemento('bNote').onclick=()=>{const s=leerFormulario();copiarTexto(crearNotaParaCRM(s,calcularRecomendacion(s)))};

// ---------- Arranque ----------
// La app se pinta de inmediato; la base de fotos se conecta cuando responda
(()=>{let d=null;try{d=JSON.parse(localStorage.getItem('adm_borrador')||'null')}catch(e){}
 if(d){escribirFormulario(d);actualizarTodo();if(obtenerAgenda().length)navegarA('li')}
 else{crearVisitaNueva();escribirFormulario({fvis:fechaActual(),fdemo:fechaISO(sumarDias(fechaActual(),-4)),emp:'Ferretería El Progreso (ejemplo)',con:'Don Ramón',tel:'809-555-0123',giro:'Ferretería',res:'Creó demo',usr:3,tx:900,alm:1,nemp:0,hoy:'Excel o manual',dolor:'Nunca sé qué tengo en almacén hasta que me falta',cnt:true,inv:true,oc:true,fe:true,pos:true});actualizarTodo()}})();
abrirBaseDeFotos().then(()=>{mostrarFotos();if(obtenerElemento('li').classList.contains('on'))mostrarVisitas()});
}
