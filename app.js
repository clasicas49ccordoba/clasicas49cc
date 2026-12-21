{
const WA='https://chat.whatsapp.com/LY7yff1waw67GgpXfJGmai';
const CONFIG = {
  // Cuando la web esté en producción: true y rellenar lo de abajo.
  live: false,
  stripeCheckoutEndpoint: '',  // función que crea la sesión de pago en Stripe
  uploadEndpoint: '',          // almacenamiento de fotos (Supabase o Cloudinary)
  joinEndpoint: ''             // guarda las solicitudes de alta
};
const R='#C42F2B',Y='#FFDE59',G='#2BC445',K='#141414',W='#FFFFFF';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur=n=>n.toFixed(2).replace('.',',').replace(',00','')+' €';
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

const PROVS=['Almería','Cádiz','Córdoba','Granada','Huelva','Jaén','Málaga','Sevilla'];
const ACTIVE=['Córdoba'];

/* ---------- Rutas (ejemplo) ---------- */
const scene=(sky,hill,label)=>`<svg class="ph" viewBox="0 0 220 165" role="img" aria-label="${esc(label)}"><rect width="220" height="165" fill="${sky}"/><circle cx="170" cy="40" r="18" fill="${Y}"/><path d="M0 110 Q60 70 120 100 T220 90 V165 H0Z" fill="${hill}"/><path d="M90 165 L120 104 L130 104 L150 165Z" fill="#555"/><path d="M118 165 L124 104 L126 104 L124 165Z" fill="${W}"/><g transform="translate(40 118)" fill="${K}"><circle cx="0" cy="20" r="10" fill="none" stroke="${K}" stroke-width="4"/><circle cx="40" cy="20" r="10" fill="none" stroke="${K}" stroke-width="4"/><path d="M0 20 L14 6 H30 L40 20" fill="none" stroke="${K}" stroke-width="4"/><rect x="12" y="0" width="16" height="6" rx="2" fill="${R}"/></g></svg>`;
const DRV='https://drive.google.com/drive/folders/';
const ROUTES=[
  {id:'r-2026-03-15',date:'2026-03-15',title:'Ruta del 15 de marzo',prov:'Córdoba',drive:DRV+'1kZydO7AOV13ZFOIXfdzskrJPJ2DYYKIS',pics:[['img/rutas/r0315_1.jpg','Todo el grupo desde el dron'],['img/rutas/r0315_2.jpg','Parada junto a la pared de roca del embalse de La Breña'],['img/rutas/r0315_3.jpg','Salida desde el punto de encuentro']]},
  {id:'r-2026-03-01',date:'2026-03-01',title:'Concentración El Higuerón',prov:'Córdoba',drive:DRV+'1bpE6HwvF2cBiIyY7uk8NAnRN6N2mN_aA',pics:[['img/rutas/r0301_2.jpg','Las nuestras en fila, con su placa del Higuerón'],['img/rutas/r0301_1.jpg','Aparcadas bajo las macetas'],['img/rutas/r0301_3.jpg','Vespinos, Derbis y la Vespa']]},
  {id:'r-2026-02-22',date:'2026-02-22',title:'Ruta del 22 de febrero',prov:'Córdoba',drive:DRV+'13KVZRiooRHE2NkCSEzNpwFq1zALG28Y4',pics:[['img/rutas/r0222_1.jpg','Parada en la sierra'],['img/rutas/r0222_2.jpg','La AL abriendo la fila'],['img/rutas/r0222_3.jpg','Vuelta al pueblo']]}
];
const NEXT={id:'r-2026-12-26',date:'2026-12-26',title:'Ruta navideña',start:'Hora y punto de salida por confirmar',prov:'Córdoba'};
NEXT.when=fmtDate(NEXT.date);window.C49_NEXT=NEXT;
const qs0=new URLSearchParams(location.search);if(qs0.has('dueno'))localStorage.setItem('c49_dueno',qs0.get('dueno')==='no'?'':'1');
const OWNER=!!localStorage.getItem('c49_dueno');document.body.classList.toggle('owner',OWNER);
let fProv='Todas';
const sessionOk=[];
const approved=()=>store.get('c49_ok',[]);
const pending=()=>store.get('c49_pend',[]);
function fmtDate(s,o={day:'numeric',month:'long',year:'numeric'}){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('es-ES',o)}
function renderNext(){const [y,m,d]=NEXT.date.split('-').map(Number);const dt=new Date(y,m-1,d);
  const today=new Date();today.setHours(0,0,0,0);const days=Math.round((dt-today)/864e5);
  const cnt=days>1?`dentro de ${days} días`:days===1?'mañana':days===0?'hoy':'';
  $('#nextRoute').innerHTML=`<div class="date"><span>${dt.toLocaleDateString('es-ES',{month:'short'}).toUpperCase()}</span><b>${d}</b></div><div class="grow"><span style="font-weight:600">Próxima salida${cnt?', '+cnt:''}</span><h3>${esc(NEXT.title)}</h3><span>${esc(NEXT.start)}</span></div><a class="btn" href="#rutas" data-goto-after="apuntarse">Me apunto</a>`}
function renderHome(){
  const list=[...ROUTES].sort((a,b)=>b.date.localeCompare(a.date));
  $('#homeRoutes').innerHTML=list.slice(0,3).map(r=>`<a class="hm-rt" href="#rutas"><img class="ph" src="${r.pics[0][0]}" alt="${esc(r.pics[0][1])}" loading="lazy"><div><h3>${esc(r.title)}</h3><span class="muted">${fmtDate(r.date)} · ${esc(r.prov)}</span></div></a>`).join('');
  const feat=[['img/hood_alxb.png','Sudadera de tu moto',32],['img/gorro.png','Gorro con escudo',22],['img/orig_gl.jpg','Camiseta de tu modelo',18]];
  $('#homeShop').innerHTML=feat.map(([src,n,pr])=>`<a href="#tienda"><img src="${src}" alt="${esc(n)}" loading="lazy">${esc(n)}<span class="price">${pr} €</span></a>`).join('');
  $('#homeProvs').innerHTML=PROVS.map(p=>{const on=ACTIVE.includes(p);return `<a href="${on?'#rutas':'#provincias'}" class="${on?'on':''}"><b>${p}</b>${on?'Activa':'Próximamente'}</a>`}).join('');
}
function renderRoutes(){
  $('#provFilter').innerHTML=['Todas',...PROVS].map(p=>`<button type="button" data-p="${p}" aria-pressed="${p===fProv}">${p}</button>`).join('');
  const nx=window.C49_NEXT,showNext=!nx||fProv==='Todas'||fProv===nx.prov;
  $('#apuntarse').hidden=!showNext;$('#rtNone').hidden=showNext;
  if(!showNext)$('#rtNone').innerHTML=`No hay salidas próximas en ${esc(fProv)} todavía. La siguiente es en ${esc(nx.prov)}: <a href="#rutas" data-p="Todas" class="rt-all">${esc(nx.title)}, ${esc(nx.when)}</a>. <a href="#provincias">¿Organizas rutas en ${esc(fProv)}?</a>`;
  const ok=[...approved(),...sessionOk];
  const list=ROUTES.filter(r=>fProv==='Todas'||r.prov===fProv).sort((a,b)=>b.date.localeCompare(a.date));
  $('#routeList').innerHTML=list.length?list.map(r=>{
    const extra=ok.filter(u=>u.route===r.id);
    return `<article class="route"><img class="cover" src="${r.pics[0][0]}" alt="${esc(r.pics[0][1])}" loading="lazy"><header><div class="date"><span>${fmtDate(r.date,{month:'short'}).toUpperCase()}</span><b>${+r.date.slice(8)}</b></div><div><h3>${esc(r.title)}</h3><span class="muted">${fmtDate(r.date)} · ${esc(r.prov)} · <a href="${r.drive}" target="_blank" rel="noopener">Todas las fotos y vídeos ↗</a></span></div><a class="btn ghost" href="#subir" data-up="${r.id}" style="margin-left:auto">Subir fotos</a></header>
    <div class="gal" tabindex="0" aria-label="Galería de ${esc(r.title)}">${r.pics.slice(1).map(p=>`<figure><img src="${p[0]}" alt="${esc(p[1])}" loading="lazy"><figcaption>${esc(p[1])}</figcaption></figure>`).join('')}${extra.map(u=>`<figure>${u.kind==='video'?`<video src="${u.src}" controls muted></video>`:u.kind==='link'?`<a class="ph" style="display:grid;place-items:center;text-decoration:none;font-weight:600" href="${esc(u.src)}">Ver vídeo ↗</a>`:`<img src="${u.src}" alt="Foto de ${esc(u.name)}">`}<figcaption>Por ${esc(u.name)}</figcaption></figure>`).join('')}</div></article>`}).join('')
  :`<p class="route">Aún no hay rutas en ${esc(fProv)}. <a href="#provincias">¿La coordinas tú?</a></p>`;
}
document.addEventListener('click',e=>{const b=e.target.closest('#provFilter button,.rt-all');if(b){if(b.matches('.rt-all'))e.preventDefault();fProv=b.dataset.p;renderRoutes()}
  const u=e.target.closest('[data-up]');if(u){setTimeout(()=>{$('#upRoute').value=u.dataset.up},0)}});

/* ---------- Subida ---------- */
function fillRouteSelect(){$('#upRoute').innerHTML=ROUTES.map(r=>`<option value="${r.id}">${fmtDate(r.date,{day:'numeric',month:'short'})} · ${esc(r.title)}</option>`).join('')}
const readFile=f=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=ko;r.readAsDataURL(f)});
async function shrink(f){ // reduce fotos a 1600 px para que suban rápido
  const url=await readFile(f);const img=new Image();img.src=url;await img.decode();
  const s=Math.min(1,1600/Math.max(img.width,img.height));const c=document.createElement('canvas');
  c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}
$('#upForm').addEventListener('submit',async e=>{e.preventDefault();const msg=$('#upMsg');
  const name=$('#upName').value.trim(),files=[...$('#upFiles').files],link=$('#upLink').value.trim(),rid=$('#upRoute').value;
  if(!name){msg.innerHTML='<div class="err">Pon tu nombre o tu @.</div>';return}
  if(!files.length&&!link){msg.innerHTML='<div class="err">Añade al menos una foto, un vídeo o un enlace.</div>';return}
  if(link&&!/^https:\/\/(www\.)?(instagram\.com|youtube\.com|youtu\.be|tiktok\.com)\//.test(link)){msg.innerHTML='<div class="err">El enlace tiene que ser de Instagram, YouTube o TikTok.</div>';return}
  const r=ROUTES.find(x=>x.id===rid);
  const txt=`Fotos de la ruta «${r?r.title:''}»${r?` (${fmtDate(r.date)})`:''}, por ${name}${link?`\n${link}`:''}\n#clasicas49ccandalucia`;
  if(files.length&&navigator.canShare?.({files})){
    try{await navigator.share({files,text:txt});msg.innerHTML=`<div class="ok">¡Gracias, ${esc(name)}! Compártelas en el grupo <b>Fotos y vídeos</b>.</div>`;e.target.reset();fillRouteSelect();return}
    catch(err){if(err&&err.name==='AbortError'){msg.textContent='';return}}
  }
  window.open(waShare(txt),'_blank','noopener');
  msg.innerHTML=`<div class="ok">Se ha abierto WhatsApp con el mensaje. Elige el grupo <b>Fotos y vídeos</b>${files.length?' y adjunta tus fotos':''}. Si no se ha abierto, <a href="${waShare(txt)}" target="_blank" rel="noopener">pulsa aquí</a>.</div>`;
  e.target.reset();fillRouteSelect()});


/* ---------- Tienda ---------- */
const TEE='M95 40 L128 28 Q150 46 172 28 L205 40 L262 88 L234 122 L212 106 L212 272 L88 272 L88 106 L66 122 L38 88 Z';
const F='font-family:Oswald,sans-serif;font-weight:700';
const sv=(inner)=>`<svg viewBox="0 0 300 300" aria-hidden="true">${inner}</svg>`;
const stripe=(x,y,w,h,cs)=>cs.map((c,i)=>`<rect x="${x+i*w/cs.length}" y="${y}" width="${w/cs.length}" height="${h}" fill="${c}"/>`).join('');
const arch=`<path d="M110 150 A40 40 0 0 1 190 150" fill="none" stroke="${W}" stroke-width="14"/><path d="M110 150 A40 40 0 0 1 190 150" fill="none" stroke="${R}" stroke-width="14" stroke-dasharray="7 7"/>`;
const SZ=['S','M','L','XL','XXL'];
const tee=(id,name,desc)=>({id:'tee-'+id,name,price:18,buy:STRIPE_TEE,buyTxt:'Comprar · eliges modelo y talla al pagar ↗',desc,art:`<img src="img/orig_${id}.jpg" alt="Camiseta ${name}" style="width:100%;height:100%;object-fit:contain">`});
const MODELS=[['al','Vespino AL','#fff'],['gl','Vespino GL roja','#fff'],['sc','Vespino SC','#fff'],['derbi','Derbi Variant Botón Rojo','#fff'],['box','Derbi Box','#fff'],['alxb','Vespino ALX','#fff']];
const STRIPE_TEE='https://buy.stripe.com/test_7sYbJ2cWR0GmdpSbxOd3i02';
const STRIPE_GORRO='https://buy.stripe.com/test_fZueVee0Vdt81Ha1Xed3i01';
const STRIPE_HOODIE='https://buy.stripe.com/test_3cI5kE5upcp41HaatKd3i00';
const HOOD='M82 72 L218 72 L264 116 L246 156 L222 136 L222 280 L78 280 L78 136 L54 156 L36 116 Z';
const garment=(id,kind)=>{if(id==='alxb')return `<img src="img/hood_alxb.png" alt="Sudadera Vespino ALX" style="width:100%;height:100%;object-fit:contain">`;const m=MODELS.find(x=>x[0]===id)||MODELS[0];const bg=m[2],dk=bg==='#fff';const st=dk?'#c4c4c4':'#000',rib=dk?'#ececec':'#0b0b0b';
  const sl=`<path d="M92 82 L70 92 Q54 150 44 246 L72 250 L90 150 Z" fill="${bg}" stroke="${st}" stroke-width="1.5"/><path d="M208 82 L230 92 Q246 150 256 246 L228 250 L210 150 Z" fill="${bg}" stroke="${st}" stroke-width="1.5"/><path d="M44 246 L72 250 L71 264 L42 260 Z" fill="${rib}" stroke="${st}"/><path d="M256 246 L228 250 L229 264 L258 260 Z" fill="${rib}" stroke="${st}"/>`;
  const neck=kind==='hood'?`<path d="M100 84 Q102 26 150 24 Q198 26 200 84 Q178 118 150 120 Q122 118 100 84 Z" fill="${bg}" stroke="${st}" stroke-width="1.5"/><path d="M114 84 Q150 104 186 84" fill="none" stroke="${st}"/>`:`<path d="M120 80 Q150 92 180 80" fill="none" stroke="${st}" stroke-width="5"/>`;
  return sv(`${sl}<path d="M92 80 Q150 92 208 80 L212 268 L88 268 Z" fill="${bg}" stroke="${st}" stroke-width="1.5"/><rect x="88" y="262" width="124" height="16" fill="${rib}" stroke="${st}"/>${neck}<svg x="98" y="${kind==='hood'?122:98}" width="104" height="${kind==='hood'?128:150}" viewBox="180 90 440 ${kind==='hood'?540:600}" preserveAspectRatio="xMidYMin meet"><image href="img/orig_${id}.jpg" width="800" height="812"/></svg>`)};
const winter=(id,name,price,kind,desc)=>({id,name,price,sizes:SZ,models:MODELS,kind,desc,winter:1,art:garment('al',kind)});
const PRODUCTS=[
 tee('al','Camiseta Vespino AL','Blanca. Detrás, la AL negra con su manillar y su historia; delante, escudo y nombre.'),
 tee('alx','Camiseta Vespino ALX negra','Negra. La ALX blanca con letras rojas; delante, escudo y nombre.'),
 tee('gl','Camiseta Vespino GL','Blanca. La GL roja; delante, escudo y nombre.'),
 tee('sc','Camiseta Vespino SC','Blanca. La SC azul; delante, escudo y nombre.'),
 tee('derbi','Camiseta Derbi Botón Rojo','Blanca. La Variant roja de llantas doradas; delante, escudo y nombre.'),
 tee('box','Camiseta Derbi Box','Blanca. La Box en negro; delante, escudo y nombre.'),
 {...winter('sud-cap','Sudadera con capucha · tu modelo',32,'hood','Blanca, Gildan Heavy Blend, con el diseño de tu moto a la espalda. También Vespino GL azul, Vespa PK-XL y Vespino ALX. Se fabrica bajo pedido y llega en 5–8 días (envío 6,90 €). Tallas S a XXL.'),sizes:null,buy:STRIPE_HOODIE},
 {id:'gorro',name:'Gorro con escudo',price:22,winter:1,buy:STRIPE_GORRO,buyTxt:'Comprar · eliges talla al pagar ↗',desc:'Negro, con el escudo del club impreso al frente. Se fabrica bajo pedido y llega en 5–8 días (envío 6,90 €). Tallas S, M y L.',
  art:`<img src="img/gorro.png" alt="Gorro negro con el escudo de Clásicas 49cc" style="width:100%;height:100%;object-fit:contain">`},
 {id:'braga',soon:1,name:'Braga de cuello polar',price:10,winter:1,desc:'Forro polar negro para las rutas de frío, con el escudo y CLÁSICAS 49CC. Talla única.',
  art:sv(`<path d="M92 70 Q150 86 208 70 L214 236 Q150 254 86 236 Z" fill="${K}"/><path d="M92 70 Q150 86 208 70" fill="none" stroke="#333" stroke-width="6"/><path d="M86 236 Q150 254 214 236" fill="none" stroke="#333" stroke-width="6"/><image href="logo.png" x="116" y="104" width="68" height="68"/><text x="150" y="204" text-anchor="middle" fill="${W}" style="${F};font-size:17px;letter-spacing:1px">CLÁSICAS 49CC</text>`)},
 {id:'parche',soon:1,name:'Parche bordado',price:6,desc:'Escudo de Clásicas 49cc Córdoba, 8 cm, termoadhesivo.',
  art:sv(`<circle cx="150" cy="150" r="118" fill="${K}"/><image href="logo.png" x="38" y="38" width="224" height="224"/><circle cx="150" cy="150" r="106" fill="none" stroke="#555" stroke-width="2" stroke-dasharray="5 4"/>`)},
 {id:'pegatina',soon:1,name:'Pegatina del escudo',price:2,desc:'Vinilo troquelado resistente al agua, 9 cm. Para casco, escudo o baúl.',
  art:sv(`<image href="logo.png" x="40" y="40" width="220" height="220"/>`)}
];
let cart=store.get('c49_cart',[]);
const pick={};
function renderShop(){const card=p=>`<article class="card"><div class="art">${p.models?garment(pick[p.id+'#m']||'al',p.kind):p.art}</div>${p.chest?`<img class="chest" src="${p.chest}" alt="Delantera de la ${esc(p.name)}">`:''}<div class="body">
  <div class="row" style="justify-content:space-between;align-items:baseline"><h3>${esc(p.name)}</h3><span class="price">${eur(p.price)}</span></div>
  <p class="muted" style="margin:0">${esc(p.desc)}</p>
  ${p.models?`<label class="mdl">Ver diseño<select data-model="${p.id}">${p.models.map(m=>`<option value="${m[0]}"${(pick[p.id+'#m']||'al')===m[0]?' selected':''}>${esc(m[1])}</option>`).join('')}</select></label>`:''}
  ${p.sizes?`<div class="sizes row" role="group" aria-label="Talla de ${esc(p.name)}">${p.sizes.map(s=>`<button type="button" data-size="${p.id}|${s}" aria-pressed="${pick[p.id]===s}">${s}</button>`).join('')}</div>`:''}
  ${p.buy?`<a class="btn" href="${p.buy}" target="_blank" rel="noopener" style="margin-top:auto">${p.buyTxt||'Comprar · eliges modelo y talla al pagar ↗'}</a>`:p.soon?`<button class="btn ghost" disabled style="margin-top:auto;opacity:.6">Próximamente</button>`:`<button class="btn" data-add="${p.id}" style="margin-top:auto">Añadir al carrito</button>`}</div></article>`;
  $('#shopW').innerHTML=PRODUCTS.filter(p=>p.winter).map(card).join('');$('#shop').innerHTML=PRODUCTS.filter(p=>!p.winter).map(card).join('')}
document.addEventListener('change',e=>{const m=e.target.closest('[data-model]');if(m){pick[m.dataset.model+'#m']=m.value;renderShop()}});
document.addEventListener('click',e=>{
  const s=e.target.closest('[data-size]');if(s){const [id,v]=s.dataset.size.split('|');pick[id]=v;renderShop();return}
  const a=e.target.closest('[data-add]');if(a){const p=PRODUCTS.find(x=>x.id===a.dataset.add);
    if(p.sizes&&!pick[p.id]){showDlg(`<h3>Elige tu talla</h3><p>Selecciona la talla de la ${esc(p.name)} antes de añadirla.</p><button class="btn" data-close>Vale</button>`);return}
    const mdl=p.models?(p.models.find(m=>m[0]===(pick[p.id+'#m']||'al'))[1]):'';const sz=[mdl,pick[p.id]||''].filter(Boolean).join(' · talla ');const key=p.id+'|'+sz;const l=cart.find(x=>x.key===key);l?l.q++:cart.push({key,id:p.id,size:sz,q:1});saveCart();
    showDlg(`<h3>Añadido al carrito</h3><p>${esc(p.name)}${sz?' · '+esc(sz.startsWith(mdl)&&mdl?sz:'talla '+sz):''}</p><div class="row"><a class="btn" href="#carrito" data-close>Ver carrito</a><button class="btn ghost" data-close>Seguir comprando</button></div>`)}
  const q=e.target.closest('[data-q]');if(q){const [k,d]=q.dataset.q.split('#');const l=cart.find(x=>x.key===k);if(l){l.q+=+d;if(l.q<1)cart=cart.filter(x=>x!==l)}saveCart();renderCart()}
  if(e.target.closest('[data-close]'))$('#dlg').close();
});
function saveCart(){store.set('c49_cart',cart);$('#cartN').textContent=cart.reduce((a,b)=>a+b.q,0)}
const SHIP=4.5;
function renderCart(){
  if(!cart.length){$('#cartBox').innerHTML='<p>Tu carrito está vacío.</p><a class="btn" href="#tienda">Ir a la tienda</a>';return}
  const sub=cart.reduce((a,l)=>a+PRODUCTS.find(p=>p.id===l.id).price*l.q,0);
  $('#cartBox').innerHTML=cart.map(l=>{const p=PRODUCTS.find(x=>x.id===l.id);return `<div class="line"><span><b>${esc(p.name)}</b>${l.size?` · ${/·/.test(l.size)?esc(l.size):'talla '+esc(l.size)}`:''}</span><span class="qty"><button aria-label="Quitar uno" data-q="${l.key}#-1">−</button><span>${l.q}</span><button aria-label="Añadir uno" data-q="${l.key}#1">+</button></span><b>${eur(p.price*l.q)}</b></div>`}).join('')+
  `<form id="payForm" style="margin-top:20px;max-width:none">
    <label>Entrega<select id="pShip"><option value="0">Recogida gratis en la próxima quedada</option><option value="1">Envío a casa (+${eur(SHIP)})</option></select></label>
    <label>Nombre<input id="pName" required autocomplete="name"></label>
    <label>Email para el recibo<input id="pMail" type="email" required autocomplete="email"></label>
    <label id="addrL" hidden>Dirección de envío<textarea id="pAddr" rows="3" autocomplete="street-address"></textarea></label>
    <p style="font-size:20px">Total: <b id="pTot">${eur(sub)}</b></p>
    <button class="btn" type="submit">Pagar con tarjeta, Apple Pay o Google Pay</button>
    <p class="note">El pago se hace en la página segura de Stripe. En este borrador no se cobra nada.</p>
    <div id="pMsg" role="status"></div></form>`;
  const upd=()=>{const s=$('#pShip').value==='1';$('#addrL').hidden=!s;$('#pTot').textContent=eur(sub+(s?SHIP:0))};
  $('#pShip').addEventListener('change',upd);
  $('#payForm').addEventListener('submit',e=>{e.preventDefault();
    const s=$('#pShip').value==='1';const name=$('#pName').value.trim(),mail=$('#pMail').value.trim(),addr=$('#pAddr').value.trim();
    if(!name||!/^\S+@\S+\.\S+$/.test(mail)||(s&&!addr)){$('#pMsg').innerHTML='<div class="err">Completa nombre, email'+(s?' y dirección':'')+'.</div>';return}
    const order={n:'C49-'+Date.now().toString().slice(-6),lines:cart,ship:s,total:sub+(s?SHIP:0)};
    if(CONFIG.live&&CONFIG.stripeCheckoutEndpoint){/* producción: crear sesión y redirigir a Stripe */return}
    store.set('c49_orders',[...store.get('c49_orders',[]),order]);cart=[];saveCart();
    $('#cartBox').innerHTML=`<div class="ok">Pedido ${order.n} confirmado (demostración). Total ${eur(order.total)}. ${s?'Te lo enviamos a casa cuando cierre el drop.':'Lo recoges en la próxima quedada.'}</div><p style="margin-top:16px"><a class="btn" href="#inicio">Volver al inicio</a></p>`});
}
function showDlg(h){$('#dlgBody').innerHTML=h;$('#dlg').showModal()}

/* ---------- Provincias y alta ---------- */
function renderProvs(){$('#provList').innerHTML=PROVS.map(p=>{const on=ACTIVE.includes(p);return `<div class="card ${on?'on':''}"><h3>${p}</h3>${on?'<span class="pill g">Activa</span><p class="muted" style="margin:0">Grupo de WhatsApp, rutas mensuales y merch propio.</p><a class="btn" href="#unete">Unirme</a>':'<span class="pill">Próximamente</span><p class="muted" style="margin:0">Buscamos a alguien que coordine las rutas aquí.</p><a class="btn ghost" href="#unete" data-coord="'+p+'">Quiero coordinar</a>'}</div>`}).join('');
  $('#jProv').innerHTML=PROVS.map(p=>`<option${p==='Córdoba'?' selected':''}>${p}</option>`).join('')}
document.addEventListener('click',e=>{const c=e.target.closest('[data-coord]');if(c)setTimeout(()=>{$('#jProv').value=c.dataset.coord;$('#jMoto').focus()},0)});
$('#joinForm').addEventListener('submit',e=>{e.preventDefault();
  const v={name:$('#jName').value.trim(),prov:$('#jProv').value,moto:$('#jMoto').value.trim(),ok:$('#jOk').checked};
  if(!v.name||!v.moto){$('#jMsg').innerHTML='<div class="err">Rellena tu nombre y tu moto.</div>';return}
  if(!v.ok){$('#jMsg').innerHTML='<div class="err">Tienes que aceptar el reglamento.</div>';return}
  const intro=`Hola, soy ${v.name}, de ${v.prov}, y tengo una ${v.moto}.`;
  $('#jMsg').innerHTML=`<div class="ok">¡Bienvenido, ${esc(v.name)}! Entra en la comunidad y preséntate en el grupo de tu provincia con este mensaje y una foto de tu moto:</div><p class="intro" style="background:var(--soft);padding:10px 12px;border-radius:8px;margin:10px 0">${esc(intro)}</p><div class="row"><a class="btn" href="${WA}" target="_blank" rel="noopener">Entrar en la comunidad de WhatsApp ↗</a><button type="button" class="btn ghost" data-copy="${esc(intro)}">Copiar presentación</button></div>`;
  e.target.reset();renderProvs()});
document.addEventListener('click',e=>{const c=e.target.closest('[data-copy]');if(!c)return;
  navigator.clipboard?.writeText(c.dataset.copy).then(()=>{c.textContent='¡Copiado!'},()=>{c.textContent='Selecciona el texto y cópialo'})});


/* ---------- Mercadillo ---------- */
const waShare=t=>'https://api.whatsapp.com/send?text='+encodeURIComponent(t);

/* ---------- Navegación ---------- */
const VIEWS=['inicio','taller','rutas','subir','reglamento','tienda','mercadillo','mecanica','provincias','unete','cuenta','mensajes'];
function route(force){const full=typeof force==='string'?force:location.hash.slice(1);const h=full.split('/')[0];let v=VIEWS.includes(h)?h:'inicio';if(v==='tienda'&&!OWNER)v='inicio';if($('#dlg').open)$('#dlg').close();
  document.querySelectorAll('section.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));
  document.querySelectorAll('nav a').forEach(a=>a.getAttribute('href')==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  window.scrollTo(0,0);dispatchEvent(new CustomEvent('c49:route',{detail:full}));if(pendingGoto){const t=document.getElementById(pendingGoto);pendingGoto='';if(t)setTimeout(()=>t.scrollIntoView({block:'start'}),50)}}
let pendingGoto='';
document.addEventListener('click',e=>{const a=e.target.closest('[data-goto-after]');if(a)pendingGoto=a.dataset.gotoAfter},true);
addEventListener('hashchange',route);addEventListener('popstate',route);
// Logo y enlaces internos: siempre llevan a su sección, aunque ya estés en ella
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented)return;
  const v=a.getAttribute('href').slice(1);if(!VIEWS.includes(v))return;e.preventDefault();
  if(location.hash.slice(1)!==v){try{history.pushState(null,'','#'+v)}catch{}}route(v)});
if(CONFIG.live||!OWNER)$('#demo').remove();
$('#mkProv').innerHTML=PROVS.map(p=>`<option${p==='Córdoba'?' selected':''}>${p}</option>`).join('');
$('#mkProvF').insertAdjacentHTML('beforeend',PROVS.map(p=>`<option>${p}</option>`).join(''));
renderNext();renderHome();renderRoutes();fillRouteSelect();renderShop();renderProvs();route();
addEventListener('claude:export',e=>e.detail.setRows('#shop',PRODUCTS.map(p=>({Producto:p.name,Precio:eur(p.price),Descripción:p.desc}))));
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-goto]');if(!b)return;const t=document.getElementById(b.dataset.goto);if(t){t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});t.setAttribute('tabindex','-1');t.focus({preventScroll:true})}});
