
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Adm Cloud Packs (índice = nivel)
const P=[
 {n:'Basic',m:36,a:30,u:2,tx:500,wh:2},
 {n:'Standard',m:60,a:50,u:3,tx:1000,wh:10},
 {n:'Premium',m:84,a:70,u:5,tx:3000,wh:10},
 {n:'Premium Plus',m:108,a:90,u:8,tx:3000,wh:100}
];
const V={nom:{n:'Premium Plus Nómina',m:144,a:120},man:{n:'Premium Plus Manufactura',m:144,a:120}};
// Necesidades: t = nivel mínimo; v = variante Premium Plus
const G=[
 {g:'Operación básica (todos los packs)',items:[
  {id:'cnt',l:'Contabilidad, bancos, CxC y CxP',t:0},
  {id:'inv',l:'Control de inventario',t:0,b:'saber cuánto inventario tiene sin esperar al conteo'},
  {id:'rec',l:'Facturas recurrentes (igualas, rentas)',t:0,b:'cobrar igualas y rentas cada mes sin volver a digitar'},
  {id:'fe',l:'Facturación electrónica (e-CF)',t:0,x:true,b:'emitir e-CF y sacar el 606, 607 y 608 sin re-digitar'},
  {id:'pos',l:'Punto de venta',t:0,x:true}
 ]},
 {g:'Desde Standard',items:[
  {id:'oc',l:'Órdenes de compra',t:1,b:'controlar lo que se compra antes de que llegue la factura'},
  {id:'mas',l:'Facturación masiva',t:1,b:'facturar a todos sus clientes de una vez'},
  {id:'tra',l:'Conteo físico y transferencias',t:1,b:'mover mercancía entre almacenes y cuadrar el inventario'},
  {id:'imp',l:'Importaciones (costos de importación)',t:1,b:'saber el costo real de lo que importa, con flete y aduana'},
  {id:'pro',l:'Proyectos',t:1,b:'ver si cada proyecto u obra gana o pierde dinero'},
  {id:'che',l:'Impresión de cheques',t:1}
 ]},
 {g:'Desde Premium',items:[
  {id:'ped',l:'Pedidos de venta y despachos parciales',t:2,b:'tomar pedidos, aprobarlos y despachar por partes'},
  {id:'kit',l:'Kits o combos',t:2,b:'vender combos que descuentan cada componente del inventario'},
  {id:'cc',l:'Centros de costo, sucursales o departamentos',t:2,b:'ver estados financieros por sucursal o línea de negocio'},
  {id:'fc',l:'Proyección de flujo de caja',t:2,b:'saber hoy cuánto efectivo tendrá en las próximas semanas'}
 ]},
 {g:'Premium Plus especializado (uno por pack)',items:[
  {id:'nom',l:'Nómina y portal de colaboradores',v:'nom',b:'calcular la nómina y que cada empleado vea su volante'},
  {id:'man',l:'Manufactura / producción',v:'man',b:'controlar materia prima, producción y costo del producto terminado'}
 ]}
];
const ALL=G.flatMap(g=>g.items);
const PRE={
 'Distribuidora':{inv:1,oc:1,tra:1,imp:1,ped:1,fe:1,usr:5,tx:1200,alm:3},
 'Comercio / tienda':{inv:1,fe:1,pos:1,kit:1,usr:3,tx:900,alm:1},
 'Servicios profesionales':{rec:1,fe:1,pro:1,usr:2,tx:150,alm:0},
 'Constructora':{pro:1,oc:1,cc:1,fe:1,usr:4,tx:400,alm:1},
 'Manufactura':{inv:1,oc:1,man:1,fe:1,usr:6,tx:1500,alm:2},
 'Con empleados en nómina':{nom:1,nemp:20}
};

$('needs').innerHTML=G.map(g=>`<fieldset><legend>${g.g}</legend><div class="chk">${g.items.map(i=>`<label><input type="checkbox" id="n_${i.id}"><span>${i.l}${i.x?' <span class="tag">(se contrata aparte)</span>':''}</span></label>`).join('')}</div></fieldset>`).join('');
$('presets').innerHTML=Object.keys(PRE).map(k=>`<button type="button" data-k="${k}">${k}</button>`).join('');

const F=['emp','con','giro','fdemo','usr','tx','alm','nemp','hoy','dolor'];
function read(){const s={};F.forEach(f=>s[f]=$(f).value);ALL.forEach(i=>s[i.id]=$('n_'+i.id).checked);return s}
function write(s){F.forEach(f=>{if(s[f]!==undefined)$(f).value=s[f]});ALL.forEach(i=>$('n_'+i.id).checked=!!s[i.id])}
const num=v=>Math.max(0,parseInt(v,10)||0);
const money=v=>v==null?'—':'US$'+v.toLocaleString('en-US');

function decide(s){
 const u=Math.max(1,num(s.usr)),tx=num(s.tx),wh=num(s.alm),ne=num(s.nemp);
 const sel=ALL.filter(i=>s[i.id]);
 const why=[],warn=[],notes=[],out=[];
 let t=0;sel.forEach(i=>{if(i.t>t)t=i.t});
 const fitU=P.findIndex(p=>p.u>=u),fitT=P.findIndex(p=>p.tx>=tx),fitW=P.findIndex(p=>p.wh>=wh);
 if(fitU<0)out.push(`${u} usuarios (el pack más grande trae 8)`);
 if(fitT<0)out.push(`${tx.toLocaleString()} transacciones al mes (el tope de los packs es 3,000)`);
 if(fitW<0)out.push(`${wh} almacenes (el tope de los packs es 100)`);
 const vs=sel.filter(i=>i.v);
 if(vs.length>1)out.push('nómina y manufactura juntas (cada Premium Plus trae solo uno de los dos)');
 const level=Math.max(t,fitU<0?3:fitU,fitT<0?3:fitT,fitW<0?3:fitW);
 if(fitU===level&&level>0)why.push(`${u} usuario${u>1?'s':''} simultáneo${u>1?'s':''}`);
 if(fitT===level&&level>0)why.push(`${tx.toLocaleString()} facturas y compras al mes`);
 if(fitW===level&&level>0)why.push(`${wh} almacenes`);
 sel.filter(i=>!i.v&&!i.x&&i.t===level&&level>0).forEach(i=>why.push(i.l));
 let plan,lv=level;
 if(vs.length){const v=V[vs[0].v];plan={...v,u:8,tx:3000,wh:100};lv=3;why.push(vs[0].l);}
 else plan={...P[level]};
 if(out.length)warn.unshift('No cabe en un pack: '+out.join('; ')+'. Muestra el pack más cercano y pásalo a un asesor de Enterprise.');
 if(s.nom&&ne>25)notes.push(`El pack de nómina incluye 25 empleados; tiene ${ne}. Se compran paquetes adicionales de empleados.`);
 if(lv<3&&!out.length){const nx=P[lv+1];
  if(u===plan.u)warn.push(`Usa los ${plan.u} usuarios del plan. Si suma uno más necesita ${nx.n}.`);
  if(tx>plan.tx*0.8)warn.push(`Usa ${Math.round(tx/plan.tx*100)}% de las transacciones. Con crecimiento, ${nx.n} le da holgura.`);
 }
 if(s.fe)notes.push('Facturación electrónica: se activa contratando el servicio de e-CF, en cualquier pack.');
 if(s.pos)notes.push('Punto de venta: se cotiza por licencias aparte del pack.');
 if(out.length)why.unshift('Es el pack más cercano, pero no cubre todo (ver aviso)');
 if(!why.length)why.push('Lo que contó cabe en el pack de entrada');
 return{plan,lv,why,warn,notes,sel,u,tx,wh,ne,out};
}

function dayOf(s){if(!s.fdemo)return null;const d0=new Date(s.fdemo+'T00:00:00'),t=new Date();t.setHours(0,0,0,0);return Math.round((t-d0)/864e5)}

function renderRes(s,r){
 const p=r.plan,d=dayOf(s);
 const meter=(lab,v,max)=>{if(!max)return'';const pc=Math.min(100,Math.round(v/max*100));return`<div class="meter"><div class="l"><span>${lab}</span><span>${v.toLocaleString()} de ${max.toLocaleString()}</span></div><div class="bar"><i class="${pc>80?'hot':''}" style="width:${pc}%"></i></div></div>`};
 let h=`<div class="small">${d==null?'Sin fecha de demo':d<0?'La demo aún no empieza':d>15?`Demo vencida hace ${d-15} día${d-15>1?'s':''}`:`Día ${d} de 15 de la demo`}${s.emp?' · '+esc(s.emp):''}</div>`;
 h+=`<div class="small" style="margin-top:8px">Plan recomendado</div><div class="plan">${esc(p.n)}</div>`;
 {
  h+=`<div class="price"><b class="nowrap">${money(p.a)}</b><span class="nowrap">/mes</span> <span class="small nowrap">pago anual · ${money(p.m)} pago mensual</span></div>`;
  if(p.a)h+=`<div class="small">Pago anual: ${money(p.a*12)} al año, ahorra ${money((p.m-p.a)*12)} (2 meses).</div>`;
  h+=`<h3>Por qué este plan</h3><ul class="why">${r.why.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`;
  h+=meter('Usuarios',r.u,p.u)+meter('Transacciones al mes',r.tx,p.tx)+(r.wh?meter('Almacenes',r.wh,p.wh):'');
 }
 r.warn.forEach(w=>h+=`<div class="warn">${esc(w)}</div>`);
 r.notes.forEach(w=>h+=`<div class="note">${esc(w)}</div>`);
 $('res').innerHTML=h;
 const steps=P.map(x=>x.n);
 $('ladder').innerHTML=steps.map((n,i)=>{const pp=P[i];const on=i===r.lv;const no=i<r.lv;return`<div class="step ${on?'on':''} ${no?'no':''}"><b>${n}</b>${money(pp.a)}<br><span>${pp.u} usr · ${pp.tx.toLocaleString()} tx</span>${on&&r.plan.n!==n?`<br><span>${esc(r.plan.n)}</span>`:''}</div>`}).join('');
}

function benefits(r){const b=r.sel.filter(i=>i.b).map(i=>i.b);return b.length?b:['tener la contabilidad, las ventas y el inventario en un solo lugar, desde el celular']}

function renderSpeech(s,r){
 const c=esc(s.con||'[nombre]'),e=esc(s.emp||'su empresa'),pn=esc(r.plan.n),b=benefits(r).slice(0,3).map(esc);
 const d=dayOf(s),dt=d==null?'':d<=2?'hace un par de días':`hace ${d} días`;
 const quedan=d==null?'':Math.max(0,15-d);
 const dolor=s.dolor?esc(s.dolor):'';
 const price=`${money(r.plan.a)} al mes en pago anual`;
 $('sp').innerHTML=`<div class="script" id="spt">
<h3 style="margin-top:0">1. Apertura (15 segundos)</h3>
<p class="say">Buenos días, ${c}, le habla [tu nombre] de Adm Cloud. Vi que creó su cuenta de prueba ${dt||'recientemente'} y quería asegurarme de que le saque provecho. ¿Tiene dos minutos?</p>
<h3>2. Si dice que no</h3>
<p class="say">Sin problema. ¿Le queda mejor mañana a las 10:00 o a las 3:00? Son 15 minutos y le dejo la cuenta lista para ${e}.</p>
<h3>3. Descubrimiento</h3>
<p class="q">¿Qué lo llevó a buscar un sistema ahora?</p>
<p class="q">¿Cómo lleva hoy la facturación y la contabilidad? (Hoy: ${esc(s.hoy)})</p>
<p class="q">¿Cuántas personas tendrían que entrar al sistema, y cuántas facturas y compras hacen al mes?</p>
<p class="q">¿Maneja inventario? ¿En cuántos almacenes o sucursales?</p>
<p class="q">¿Tiene empleados en nómina? ¿Produce o transforma algo?</p>
<p class="q">¿Qué tendría que pasar en estos 15 días para que diga "esto es lo que necesito"?</p>
<h3>4. Puente al valor</h3>
<p class="say">${dolor?`Me dijo que su mayor problema es: "${dolor}". `:''}Por lo que me cuenta, a ${e} le serviría poder ${b.join('; ')}. Eso lo puede probar dentro de su demo esta misma semana.</p>
<h3>5. Recomendación</h3>
<p class="say">Para su operación el plan que le queda es <b>${pn}</b>, en ${price}. Incluye actualizaciones, respaldo y acceso desde cualquier dispositivo, y si crece puede subir de plan sin migrar nada.</p>
<h3>6. Cierre del paso siguiente</h3>
<p class="say">Le propongo una sesión de 30 minutos por videollamada donde cargamos ${r.sel.some(i=>i.id==='inv')?'sus productos y ':''}sus primeros clientes y emitimos una factura real juntos. ${quedan!==''?`Le quedan ${quedan} días de prueba. `:''}¿Le funciona el [día] a las [hora]?</p>
<h3>7. Mensaje de voz</h3>
<p class="say">${c}, [tu nombre] de Adm Cloud. Lo llamo por la cuenta de prueba que creó para ${e}. Tengo una idea de cómo dejarla funcionando en 30 minutos. Le escribo por WhatsApp para coordinar.</p>
<h3>8. WhatsApp después de la llamada</h3>
<p class="say">Hola ${c}, gracias por su tiempo. Como hablamos, para ${e} el plan que mejor encaja es ${pn}. Le reservo la sesión del [día] a las [hora] para dejar su cuenta lista. ¿Se lo confirmo?</p>
</div><div class="presets" style="margin-top:10px"><button id="bSp">Copiar speech</button></div>`;
 $('bSp').onclick=()=>copy($('spt').innerText);
}

function renderCad(s,r){
 const d=dayOf(s),pn=esc(r.plan.n),e=esc(s.emp||'el prospecto');
 const C=[
  [0,'Bienvenida en la primera hora','WhatsApp o correo: agradece, ofrece la sesión guiada de 30 minutos y pregunta qué quiere lograr en la prueba. La demo empieza con un solo usuario y el módulo Core: ofrece mostrarle tú lo demás.'],
  [1,'Llamada de descubrimiento','Usa el speech. Llena esta ficha en la llamada. Meta: sesión guiada agendada.'],
  [2,'Sesión guiada (30 min)','Cargar productos o clientes reales y emitir una factura juntos. Muestra las 2 o 3 funciones que resuelven su dolor.'],
  [4,'Revisión de uso','Mensaje corto: "¿Pudo registrar sus compras?" Si no ha entrado, llama y ofrece hacerlo en pantalla compartida.'],
  [7,'Mitad de la prueba: propuesta',`Envía la propuesta de ${pn} con el pago anual (2 meses de ahorro) y el plan de implementación.`],
  [10,'Resolver dudas y al decisor','Pregunta quién más decide (socio, contador). Ofrece una llamada de 15 minutos con esa persona.'],
  [12,'Faltan 3 días','Recuerda la fecha de vencimiento. Pregunta qué falta para decidir. Ofrece dejar todo configurado al activar.'],
  [14,'Llamada de cierre','Confirma el plan, la frecuencia de pago y si necesita factura fiscal y e-CF. Acompáñalo al formulario de suscripción.'],
  [15,'Vence la prueba','Al entrar, el sistema lo lleva al formulario de suscripción hasta que active el plan. Lo que configuró sigue en la cuenta.'],
  [20,'Rescate','Si no activó: "Su información sigue ahí. ¿Qué le faltó?" Ofrece una segunda sesión o un plan menor.']
 ];
 let cur=-1;if(d!=null)C.forEach((x,i)=>{if(x[0]<=d)cur=i});
 $('cd').innerHTML=`<p class="sub" style="margin-bottom:10px">${d==null?'Pon la fecha de la demo para marcar el paso de hoy.':`Hoy es el día ${d} para ${e}.`}</p><ol class="cad">${C.map((x,i)=>`<li class="${i===cur?'now':i<cur?'past':''}"><div class="d">Día ${x[0]}</div><div><b>${x[1]}</b><br>${x[2]}</div></li>`).join('')}</ol>`;
}

function renderObj(){
 const O=[
  ['"Está caro."','Compáralo con lo que cuesta hoy: horas de digitación, el contador re-haciendo reportes, errores de inventario. Con pago anual ahorra 2 meses. Si el presupuesto es el freno, baja un plan y sube cuando crezca: no se migra nada.'],
  ['"Ya tengo Excel / mi contador lo lleva."','Excel no le dice cuánto inventario tiene ni cuánto le deben hoy. Invite al contador a la sesión: el sistema le saca los 606, 607 y 608 y él trabaja menos.'],
  ['"No he tenido tiempo de probarlo."','Por eso llamo: en 30 minutos lo dejamos configurado con usted. ¿Mañana o el jueves?'],
  ['"Necesito más usuarios."','Premium llega a 5 usuarios y Premium Plus a 8. Si necesita más, lo paso con un asesor de Enterprise.'],
  ['"Necesito nómina y producción juntos."','Cada Premium Plus trae uno de los dos. Para tener ambos lo paso con un asesor de Enterprise.'],
  ['"Lo voy a pensar."','Claro. ¿Qué le falta ver para decidir? Agendemos 15 minutos el [día] para responderlo antes de que venza la prueba.'],
  ['"¿Y la facturación electrónica?"','Funciona en cualquier plan contratando el servicio de e-CF. Podemos dejarlo como parte de la implementación.'],
  ['"Tengo otro sistema."','¿Qué le gusta de él y qué no? Si lo que le falta es inventario, nómina o reportes por sucursal, eso es lo que le muestro en su demo.']
 ];
 $('ob').innerHTML=`<div class="obj">${O.map(o=>`<div><b>${o[0]}</b><p style="margin:6px 0 0">${o[1]}</p></div>`).join('')}</div>`;
}

function renderPlans(){
 const hd=['',...P.map(p=>p.n),'PP Nómina','PP Manufactura'];
 const X=[...P,{...V.nom,u:8,tx:3000,wh:100},{...V.man,u:8,tx:3000,wh:100}];
 const rows=[['Pago anual (por mes)',...X.map(p=>money(p.a))],['Pago mensual',...X.map(p=>money(p.m))],['Usuarios completos',...X.map(p=>p.u)],['Transacciones al mes',...X.map(p=>p.tx.toLocaleString())],['Almacenes',...X.map(p=>p.wh)]];
 ALL.filter(i=>!i.x).forEach(i=>rows.push([i.l,...X.map((_,k)=>i.v?((k===4&&i.v==='nom')||(k===5&&i.v==='man')?'Sí':'—'):(Math.min(k,3)>=i.t?'Sí':'—'))]));
 $('pl').innerHTML=`<div class="scroll"><table><thead><tr>${hd.map((h,i)=>`<th class="${i?'n':''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td class="${i?'n':''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="small">Todos los packs incluyen portal de clientes, API, asistente de IA, multimoneda y facturación electrónica como servicio contratado. PP Nómina incluye 25 empleados; se compran paquetes adicionales.</p>`;
}

function crmNote(s,r){
 const d=dayOf(s);
 return `Prospecto: ${s.emp||'-'} | Contacto: ${s.con||'-'} | Giro: ${s.giro||'-'}
Demo: ${s.fdemo||'-'}${d!=null?` (día ${d}/15)`:''}
Hoy usa: ${s.hoy}
Volumen: ${num(s.usr)} usuarios, ${num(s.tx)} tx/mes, ${num(s.alm)} almacenes${num(s.nemp)?`, ${num(s.nemp)} empleados`:''}
Necesita: ${r.sel.map(i=>i.l).join(', ')||'-'}
Dolor: ${s.dolor||'-'}
Plan recomendado: ${r.plan.n} (US$${r.plan.a}/mes anual, US$${r.plan.m} mensual)${r.out.length?'\nNo cabe en pack: '+r.out.join('; '):''}`;
}

let toastT;
function copy(t){try{navigator.clipboard.writeText(t).then(()=>{$('toast').style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>$('toast').style.display='none',1400)},()=>{})}catch(e){}}

function render(){const s=read(),r=decide(s);renderRes(s,r);renderSpeech(s,r);renderCad(s,r);try{localStorage.setItem('adm_draft',JSON.stringify(s))}catch(e){}}

// Prospectos guardados
let list=[];try{list=JSON.parse(localStorage.getItem('adm_pros')||'[]')}catch(e){}
function renderSaved(){$('saved').innerHTML=list.map((p,i)=>`<button type="button" data-i="${i}">${esc(p.emp||'Sin nombre')} · día ${dayOf(p)??'-'}</button>`).join('')}
$('saved').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;write(list[+b.dataset.i]);render()};
$('bSave').onclick=()=>{const s=read();const i=list.findIndex(p=>p.emp&&p.emp===s.emp);if(i>=0)list[i]=s;else list.unshift(s);try{localStorage.setItem('adm_pros',JSON.stringify(list))}catch(e){}renderSaved()};
$('bNew').onclick=()=>{write({emp:'',con:'',giro:'',fdemo:new Date().toISOString().slice(0,10),usr:1,tx:0,alm:0,nemp:0,dolor:''});ALL.forEach(i=>$('n_'+i.id).checked=i.id==='cnt');render()};
$('bNote').onclick=()=>{const s=read();copy(crmNote(s,decide(s)))};
$('presets').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const p=PRE[b.dataset.k];Object.entries(p).forEach(([k,v])=>{if($('n_'+k))$('n_'+k).checked=true;else if($(k))$(k).value=v});if(!$('giro').value)$('giro').value=b.dataset.k;render()};
document.querySelector('main').addEventListener('input',render);
document.querySelector('main').addEventListener('change',render);
$('tabs').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;[...$('tabs').children].forEach(x=>x.setAttribute('aria-selected',x===b));document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.id===b.dataset.p))};

// Arranque: borrador guardado o ejemplo
let draft=null;try{draft=JSON.parse(localStorage.getItem('adm_draft')||'null')}catch(e){}
const ex=new Date();ex.setDate(ex.getDate()-4);
write(draft||{emp:'Distribuidora del Caribe (ejemplo)',con:'Laura Méndez',giro:'Distribuidora de alimentos',fdemo:ex.toISOString().slice(0,10),usr:5,tx:1400,alm:3,nemp:0,hoy:'Excel / manual',dolor:'No sé cuánto inventario tengo hasta que hago el conteo'});
if(!draft)['cnt','inv','oc','tra','ped','fe'].forEach(k=>$('n_'+k).checked=true);
renderObj();renderPlans();renderSaved();render();
}
