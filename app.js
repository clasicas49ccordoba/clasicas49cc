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
  {id:'r-2026-12-26',date:'2026-12-26',title:'Papanoelada Motera 2026',prov:'Córdoba',pics:[['img/rutas/r1226_1.webp','Papá Noel con su Vespino, en medio de la Papanoelada'],['img/rutas/r1226_2.webp','Barba, casco y Vespino'],['img/rutas/r1226_3.webp','La Vespa, de gala'],['img/rutas/r1226_4.webp','Vespino AL y compañía'],['img/rutas/r1226_5.webp','De rojo hasta la moto'],['img/rutas/r1226_6.webp','Papá Noel, sin trineo'],['img/rutas/r1226_7.webp','Quedada en el Estadio El Arcángel'],['img/rutas/r1226_8.webp','Hasta vinieron las Honda NSR']]},
  {id:'r-2026-03-15',date:'2026-03-15',title:'Ruta del 15 de marzo',prov:'Córdoba',drive:DRV+'1kZydO7AOV13ZFOIXfdzskrJPJ2DYYKIS',pics:[['img/rutas/r0315_1.jpg','Todo el grupo desde el dron'],['img/rutas/r0315_2.jpg','Parada junto a la pared de roca del embalse de La Breña'],['img/rutas/r0315_3.jpg','Salida desde el punto de encuentro']]},
  {id:'r-2026-03-01',date:'2026-03-01',title:'Concentración El Higuerón',prov:'Córdoba',drive:DRV+'1bpE6HwvF2cBiIyY7uk8NAnRN6N2mN_aA',pics:[['img/rutas/r0301_2.jpg','Las nuestras en fila, con su placa del Higuerón'],['img/rutas/r0301_1.jpg','Aparcadas bajo las macetas'],['img/rutas/r0301_3.jpg','Vespinos, Derbis y la Vespa']]},
  {id:'r-2026-02-22',date:'2026-02-22',title:'Ruta del 22 de febrero',prov:'Córdoba',drive:DRV+'13KVZRiooRHE2NkCSEzNpwFq1zALG28Y4',pics:[['img/rutas/r0222_1.jpg','Parada en la sierra'],['img/rutas/r0222_2.jpg','La AL abriendo la fila'],['img/rutas/r0222_3.jpg','Vuelta al pueblo']]}
];
const NEXT={id:'r-2026-12-26',date:'2026-12-26',title:'Papanoelada Motera 2026',quedada:'10:00',hora:'11:30',lugar:'Recinto Ferial El Arenal',prov:'Córdoba',
  nota:'Salida abierta: puedes venir con cualquier moto, clásica o moderna. Llega con tiempo, aparca bien y sigue las indicaciones de la organización. El recorrido depende de la autorización municipal y puede cambiar.',
  recorrido:'Recinto Ferial El Arenal, Puente del Arenal, Av. de Cádiz, Puente de San Rafael, Av. de Vallellano, Paseo de la Victoria, Av. de Cervantes, Av. de América, Plaza de Colón, Av. de Ollerías, Ronda del Marrubial'};
// «Quedada a las 10:00, salida sobre las 11:30. Recinto Ferial El Arenal»
const textoSalida=o=>{const h=o.quedada?'quedada a las '+o.quedada+(o.hora?', salida sobre las '+o.hora:''):o.hora?'a las '+o.hora:'';const t=[h,o.lugar].filter(Boolean).join(o.quedada?'. ':', ')||'Hora y punto de salida por confirmar';return t[0].toUpperCase()+t.slice(1)};
NEXT.cartel='img/carteles/papanoelada-2026.webp';const CARTEL={[NEXT.id]:NEXT.cartel};
// Los reels de la portada, del más nuevo al más antiguo. El administrador los cambia desde la web («🎬 Reels»).
const REELS=[
 {t:'Así es nuestra web',u:'https://www.instagram.com/clasicas49ccordoba/reel/DhQ5ny8iw6V/',f:'img/reels/asi-es-nuestra-web.webp'},
 {t:'Papanoelada Motera 2026',u:'https://www.instagram.com/clasicas49ccordoba/reel/DhQ0kxTimEX/',f:'img/reels/papanoelada-motera.webp'},
 {t:'Motor de 2 tiempos: así funciona por dentro',u:'https://www.instagram.com/clasicas49ccordoba/reel/DhJcFrPiRhA/',f:'img/reels/motor-de-2-tiempos.webp'}];
const reelOk=r=>r&&/^https:\/\/(www\.)?instagram\.com\/[\w./-]+/.test(r.u||'')&&/^(img\/|https:\/\/)/.test(r.f||'')&&r.t;
window.C49_reels=l=>{const L=(Array.isArray(l)?l:REELS).filter(reelOk).slice(0,3);window.C49_REELS=L;$('#hmReels').hidden=!L.length;
  $('#homeReels').innerHTML=L.map(r=>`<a href="${esc(r.u)}" target="_blank" rel="noopener"><span class="re-f"><img src="${esc(r.f)}" alt="" loading="lazy" width="540" height="960" referrerpolicy="no-referrer"></span><b>${esc(r.t)}</b></a>`).join('')};
// Las salidas que ya han pasado y aún no tienen fotos salen solas en «Salidas anteriores», con su cartel
const FUERA=new Set();
const pasada=f=>{const [y,m,d]=f.split('-').map(Number),h=new Date();h.setHours(0,0,0,0);return new Date(y,m-1,d)<h};
function hecha(o){if(!o||!/^\d{4}-\d{2}-\d{2}$/.test(o.date||'')||!pasada(o.date)||FUERA.has('r-'+o.date)||ROUTES.some(r=>r.id==='r-'+o.date))return;
  const c=/^(img\/|https:\/\/)/.test(o.cartel||'')?o.cartel:'';
  ROUTES.push({id:'r-'+o.date,date:o.date,title:o.title||'Salida',prov:PROVS.includes(o.prov)?o.prov:'Córdoba',drive:'',cartel:c,pics:[[c||'img/compartir.jpg',c?'Cartel de '+(o.title||'la salida'):'']]})}
window.C49_hechas=(l,fuera)=>{(fuera||[]).forEach(id=>{FUERA.add(id);const i=ROUTES.findIndex(r=>r.id===id&&!r.drive);if(i>=0)ROUTES.splice(i,1)});(l||[]).forEach(hecha);renderHome();renderRoutes();fillRouteSelect()};
hecha(NEXT);
NEXT.start=textoSalida(NEXT);NEXT.when=fmtDate(NEXT.date);window.C49_NEXT=NEXT;window.C49_ROUTES=ROUTES;
const qs0=new URLSearchParams(location.search);if(qs0.has('dueno'))localStorage.setItem('c49_dueno',qs0.get('dueno')==='no'?'':'1');
const OWNER=!!localStorage.getItem('c49_dueno');document.body.classList.toggle('owner',OWNER);
let fProv='Todas';
const sessionOk=[];
const approved=()=>store.get('c49_ok',[]);
const pending=()=>store.get('c49_pend',[]);
function fmtDate(s,o={day:'numeric',month:'long',year:'numeric'}){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('es-ES',o)}
const diasPara=()=>{const [y,m,d]=NEXT.date.split('-').map(Number),h=new Date();h.setHours(0,0,0,0);return Math.round((new Date(y,m-1,d)-h)/864e5)};
// Enlace para guardar la salida en Google Calendar (día completo si aún no hay hora)
function calLink(){const d=NEXT.date.replace(/-/g,''),[y,m,x]=NEXT.date.split('-').map(Number),h=/^(\d{1,2}):(\d{2})$/.exec(NEXT.quedada||NEXT.hora||'');
  const f=t=>`${t.getFullYear()}${String(t.getMonth()+1).padStart(2,'0')}${String(t.getDate()).padStart(2,'0')}`;
  const dates=h?`${d}T${h[1].padStart(2,'0')}${h[2]}00/${f(new Date(y,m-1,x,+h[1]+4))}T${String((+h[1]+4)%24).padStart(2,'0')}${h[2]}00`:`${d}/${f(new Date(y,m-1,x+1))}`;
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&'+new URLSearchParams({text:NEXT.title+' · Clásicas 49cc',dates,ctz:'Europe/Madrid',location:NEXT.lugar||NEXT.prov,details:'https://clasicas49ccordoba.github.io/clasicas49cc/#rutas'})}
function renderNext(){const n=diasPara(),[y,m,d]=NEXT.date.split('-').map(Number);
  if(n<0){$('#nextRoute').innerHTML=`<div class="pl-info"><span class="pl-k">Próxima salida</span><h2>La estamos preparando</h2><p>En cuanto haya fecha sale aquí y en el grupo de WhatsApp.</p></div><div class="pl-acc"><a class="btn" href="#rutas">Ver las anteriores</a></div>`;return}
  const c=n>1?`Faltan ${n} días`:n===1?'Es mañana':'Es hoy';
  $('#nextRoute').innerHTML=`<div class="pl-fecha"><b>${d}</b><span>${new Date(y,m-1,d).toLocaleDateString('es-ES',{month:'long'})}</span></div><div class="pl-info"><span class="pl-k">Próxima salida · ${c}</span><h2>${esc(NEXT.title)}</h2><p>${esc(NEXT.prov)} · ${esc(NEXT.start)}</p></div>${NEXT.cartel?`<a class="pl-cartel" href="${esc(NEXT.cartel)}" target="_blank" rel="noopener"><img src="${esc(NEXT.cartel.replace(/^(img\/.+)\.webp$/,'$1-mini.webp'))}" alt="Cartel de ${esc(NEXT.title)}. Se abre en grande" width="540" height="675" referrerpolicy="no-referrer"></a>`:''}<div class="pl-acc"><a class="btn" href="#rutas" data-goto-after="apuntarse">Me apunto</a><a class="pl-cal" href="${esc(calLink())}" target="_blank" rel="noopener">Guardar en el calendario</a></div>`}
// El administrador puede cambiar la próxima salida desde la web
window.C49_setNext=o=>{if(!o||!/^\d{4}-\d{2}-\d{2}$/.test(o.date||''))return false;
  Object.assign(NEXT,{id:'r-'+o.date,date:o.date,title:o.title||'Próxima ruta',quedada:o.quedada||'',hora:o.hora||'',lugar:o.lugar||'',nota:o.nota||'',recorrido:o.recorrido||'',cartel:/^(img\/|https:\/\/)/.test(o.cartel||'')?o.cartel:CARTEL['r-'+o.date]||'',prov:PROVS.includes(o.prov)?o.prov:'Córdoba',start:textoSalida(o)});
  hecha(NEXT);NEXT.when=fmtDate(NEXT.date);renderNext();renderHome();renderRoutes();fillRouteSelect();return true};
function renderHome(){
  const list=[...ROUTES].sort((a,b)=>b.date.localeCompare(a.date));
  $('#homeRoutes').innerHTML=list.slice(0,3).map(r=>`<a href="#rutas" data-goto-after="${r.id}"><img src="${esc(r.pics[0][0])}" alt="${esc(r.pics[0][1])}" loading="lazy" referrerpolicy="no-referrer"${r.cartel?' class="es-cartel"':''}><span><b>${esc(r.title)}</b>${fmtDate(r.date)} · ${esc(r.prov)}</span></a>`).join('');
  const feat=[['img/invierno/sudadera_alxb.webp','Sudadera de tu moto',32],['img/gorro.png','Gorro con escudo',22],['img/orig_gl.jpg','Camiseta de tu modelo',18]];
  $('#homeShop').innerHTML=feat.map(([src,n,pr])=>`<a href="#tienda"><img src="${src}" alt="${esc(n)}" loading="lazy">${esc(n)}<span class="price">${pr} €</span></a>`).join('');
  $('#homeProvs').innerHTML=PROVS.map(p=>{const on=ACTIVE.includes(p);return `<a href="${on?'#rutas':'#provincias'}" class="${on?'on':''}"><b>${p}</b>${on?'Activa':'Próximamente'}</a>`}).join('');
}
function renderRoutes(){
  const conR=PROVS.filter(p=>ROUTES.some(r=>r.prov===p)||(window.C49_NEXT&&window.C49_NEXT.prov===p));$('#provFilter').hidden=conR.length<2;
  $('#provFilter').innerHTML=['Todas',...conR].map(p=>`<button type="button" data-p="${p}" aria-pressed="${p===fProv}">${p}</button>`).join('');
  const nx=window.C49_NEXT,showNext=!nx||fProv==='Todas'||fProv===nx.prov;
  $('#apuntarse').hidden=!showNext;$('#rtNone').hidden=showNext;
  if(!showNext)$('#rtNone').innerHTML=`No hay salidas próximas en ${esc(fProv)} todavía. La siguiente es en ${esc(nx.prov)}: <a href="#rutas" data-p="Todas" class="rt-all">${esc(nx.title)}, ${esc(nx.when)}</a>. <a href="#provincias">¿Organizas rutas en ${esc(fProv)}?</a>`;
  const ok=[...approved(),...sessionOk];
  $('#rtBox').parentElement.classList.toggle('is-past',diasPara()<0);
  const list=ROUTES.filter(r=>fProv==='Todas'||r.prov===fProv).sort((a,b)=>b.date.localeCompare(a.date));
  $('#routeList').innerHTML=list.length?list.map(r=>{
    const extra=ok.filter(u=>u.route===r.id);
    return `<article class="route" id="${r.id}">${r.cartel?`<a class="rt-cartel rt-pas" href="${esc(r.cartel)}" target="_blank" rel="noopener"><img src="${esc(r.cartel)}" alt="${esc(r.pics[0][1])}. Se abre en grande" loading="lazy" referrerpolicy="no-referrer"></a>`:`<img class="cover" src="${esc(r.pics[0][0])}" alt="${esc(r.pics[0][1])}" loading="lazy">`}<header><div class="date"><span>${fmtDate(r.date,{month:'short'}).toUpperCase()}</span><b>${+r.date.slice(8)}</b></div><div><h3>${esc(r.title)}</h3><span class="muted">${fmtDate(r.date)} · ${esc(r.prov)}${r.drive?` · <a href="${r.drive}" target="_blank" rel="noopener">Todas las fotos y vídeos ↗</a>`:' · ¿Estuviste? Manda tus fotos y vídeos.'}</span></div><a class="btn ghost" href="#subir" data-up="${r.id}" style="margin-left:auto">Subir fotos</a></header>
    <div class="gal"${r.pics.length>1||extra.length?` tabindex="0" aria-label="Galería de ${esc(r.title)}"`:' hidden'}>${r.pics.slice(1).map(p=>`<figure><img src="${p[0]}" alt="${esc(p[1])}" loading="lazy"><figcaption>${esc(p[1])}</figcaption></figure>`).join('')}${extra.map(u=>`<figure>${u.kind==='video'?`<video src="${u.src}" controls muted></video>`:u.kind==='link'?`<a class="ph" style="display:grid;place-items:center;text-decoration:none;font-weight:600" href="${esc(u.src)}">Ver vídeo ↗</a>`:`<img src="${u.src}" alt="Foto de ${esc(u.name)}">`}<figcaption>Por ${esc(u.name)}</figcaption></figure>`).join('')}</div></article>`}).join('')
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
const tee=(id,name,desc)=>({id:'tee-'+id,name,price:18,sizes:SZ,desc,art:`<img src="img/orig_${id}.jpg" alt="Camiseta ${name}" style="width:100%;height:100%;object-fit:contain">`});
const MODELS=[['al','Vespino AL','#fff'],['gl','Vespino GL roja','#fff'],['sc','Vespino SC','#fff'],['derbi','Derbi Variant Botón Rojo','#fff'],['box','Derbi Box','#fff'],['alxb','Vespino ALX','#fff']];
const STRIPE_TEE='https://buy.stripe.com/test_7sYbJ2cWR0GmdpSbxOd3i02';
const STRIPE_GORRO='https://buy.stripe.com/test_fZueVee0Vdt81Ha1Xed3i01';
const STRIPE_HOODIE='https://buy.stripe.com/test_3cI5kE5upcp41HaatKd3i00';
const garment=id=>{const m=MODELS.find(x=>x[0]===id)||MODELS[0];return `<img src="img/invierno/sudadera_${m[0]}.webp" alt="Sudadera ${m[1]}" loading="lazy" style="width:100%;height:100%;object-fit:contain">`};
const winter=(id,name,price,kind,desc)=>({id,name,price,sizes:SZ,models:MODELS,kind,desc,winter:1,art:garment('al')});
const PRODUCTS=[
 tee('al','Camiseta Vespino AL','Blanca. Detrás, la AL negra con su manillar y su historia; delante, escudo y nombre.'),
 tee('alx','Camiseta Vespino ALX negra','Negra. La ALX blanca con letras rojas; delante, escudo y nombre.'),
 tee('gl','Camiseta Vespino GL','Blanca. La GL roja; delante, escudo y nombre.'),
 tee('sc','Camiseta Vespino SC','Blanca. La SC azul; delante, escudo y nombre.'),
 tee('derbi','Camiseta Derbi Botón Rojo','Blanca. La Variant roja de llantas doradas; delante, escudo y nombre.'),
 tee('box','Camiseta Derbi Box','Blanca. La Box en negro; delante, escudo y nombre.'),
 {...winter('sud-cap','Sudadera con capucha · tu modelo',32,'hood','Blanca, Gildan Heavy Blend, con el diseño de tu moto a la espalda. Elige el modelo y la talla. Se fabrica bajo pedido y llega en 5–8 días. Tallas S a XXL.')},
 {id:'gorro',name:'Gorro con escudo',price:22,winter:1,sizes:['S','M','L'],desc:'Negro, con el escudo del club impreso al frente. Se fabrica bajo pedido y llega en 5–8 días. Tallas S, M y L.',
  art:`<img src="img/gorro.png" alt="Gorro negro con el escudo de Clásicas 49cc" style="width:100%;height:100%;object-fit:contain">`},
 {id:'braga',soon:1,name:'Braga de cuello polar',price:10,winter:1,desc:'Forro polar negro para las rutas de frío, con el escudo y CLÁSICAS 49CC. Talla única.',
  art:`<img src="img/invierno/braga.webp" alt="Braga de cuello negra con el escudo del club" loading="lazy" style="width:100%;height:100%;object-fit:contain">`},
 {id:'parche',soon:1,name:'Parche bordado',price:6,desc:'Escudo de Clásicas 49cc Córdoba, 8 cm, termoadhesivo.',
  art:`<img src="img/invierno/parche.webp" alt="Parche bordado con el escudo del club" loading="lazy" style="width:100%;height:100%;object-fit:contain">`},
 {id:'pegatina',soon:1,name:'Pegatina del escudo',price:2,desc:'Vinilo troquelado resistente al agua, 9 cm. Para casco, escudo o baúl.',
  art:`<img src="img/invierno/pegatina.webp" alt="Pegatina con el escudo del club" loading="lazy" style="width:100%;height:100%;object-fit:contain">`}
];
let cart=store.get('c49_cart',[]);
const precio=p=>{const o=+((window.C49_CFG||{}).tienda?.precios||{})[p.id];return o>0?o:p.price};
window.C49_renderShop=()=>{renderShop();if(location.hash==='#carrito')renderCart()};
const pick={};
function renderShop(){const card=p=>`<article class="card"><div class="art">${p.models?garment(pick[p.id+'#m']||'al',p.kind):p.art}</div>${p.chest?`<img class="chest" src="${p.chest}" alt="Delantera de la ${esc(p.name)}">`:''}<div class="body">
  <div class="row" style="justify-content:space-between;align-items:baseline"><h3>${esc(p.name)}</h3><span class="price">${eur(precio(p))}</span></div>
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
function renderCart(){
  const box=$('#cartBox');if(!box)return;cart=cart.filter(l=>PRODUCTS.some(p=>p.id===l.id));
  if(!cart.length){box.innerHTML='<p>Tu carrito está vacío.</p><a class="btn" href="#tienda">Ir a la tienda</a>';return}
  const T=(window.C49_CFG||{}).tienda||{},SHIP=+T.envio||0,pick0=T.recogida!==false;
  const sub=cart.reduce((a,l)=>a+precio(PRODUCTS.find(p=>p.id===l.id))*l.q,0);
  box.innerHTML=cart.map(l=>{const p=PRODUCTS.find(x=>x.id===l.id);return `<div class="line"><span><b>${esc(p.name)}</b>${l.size?` · ${/·/.test(l.size)?esc(l.size):'talla '+esc(l.size)}`:''}</span><span class="qty"><button aria-label="Quitar uno" data-q="${l.key}#-1">−</button><span>${l.q}</span><button aria-label="Añadir uno" data-q="${l.key}#1">+</button></span><b>${eur(precio(p)*l.q)}</b></div>`}).join('')+
  `<form id="payForm" style="margin-top:20px;max-width:560px" novalidate>
    <label>Entrega<select id="pShip">${pick0?'<option value="0">Recogida gratis en la próxima quedada</option>':''}<option value="1">Envío a casa (+${eur(SHIP)})</option></select></label>
    <label>Nombre y apellidos<input id="pName" required autocomplete="name"></label>
    <label>Correo (te mandamos el recibo)<input id="pMail" type="email" required autocomplete="email"></label>
    <label>Nota para el pedido (opcional)<input id="pNota" maxlength="300" placeholder="Por ejemplo: es un regalo"></label>
    <p style="font-size:20px;margin:0">Total: <b id="pTot">${eur(sub)}</b></p>
    <p class="note" id="pShipNote" hidden>La dirección de envío la eliges en PayPal al pagar.</p>
    <div id="ppBtns"></div>
    <div id="pMsg" role="status"></div></form>`;
  const upd=()=>{const s=$('#pShip').value==='1';$('#pShipNote').hidden=!s;$('#pTot').textContent=eur(sub+(s?SHIP:0))};
  $('#pShip').addEventListener('change',upd);upd();
  const msg=h=>{$('#pMsg').innerHTML=h};
  const PP=window.C49_PP;
  if(!PP){msg('<div class="err">Los pagos online todavía no están activados. Vuelve muy pronto.</div>');return}
  const datos=()=>{const name=$('#pName').value.trim(),mail=$('#pMail').value.trim();
    if(!name||!/^\S+@\S+\.\S+$/.test(mail)){msg('<div class="err">Pon tu nombre y un correo válido antes de pagar.</div>');return null}
    msg('');return {nombre:name,email:mail,nota:$('#pNota').value.trim(),envio:$('#pShip').value==='1',lineas:cart.map(l=>({id:l.id,size:l.size,q:l.q}))}};
  const pintar=()=>{if(!window.paypal||!$('#ppBtns'))return;
    window.paypal.Buttons({style:{layout:'vertical',color:'gold',shape:'rect',label:'pay'},
      onClick:(d,actions)=>datos()?actions.resolve():actions.reject(),
      createOrder:async()=>{const j=await window.C49_post({tipo:'ppCrear',token:JSON.parse(localStorage.getItem('c49_sesion')||'null')?.token,...datos()});return j.id},
      onApprove:async d=>{msg('<div class="ok">Confirmando el pago…</div>');
        try{const j=await window.C49_post({tipo:'ppCapturar',orderID:d.orderID});cart=[];saveCart();
          box.innerHTML=`<div class="ok"><b>¡Pedido ${esc(j.pedido)} pagado!</b> Total ${esc(j.total)} €. Te hemos mandado un correo con el resumen.</div><p style="margin-top:16px"><a class="btn" href="#inicio">Volver al inicio</a></p>`}
        catch(e){msg('<div class="err">No se ha podido confirmar el pago. Si te han cobrado, escríbenos a clasicas49ccordoba@gmail.com y lo revisamos.</div>')}},
      onError:()=>msg('<div class="err">Ha habido un problema con PayPal. Prueba otra vez en un momento.</div>')
    }).render('#ppBtns')};
  if(window.paypal)pintar();else{const sc=document.createElement('script');sc.src='https://www.paypal.com/sdk/js?client-id='+encodeURIComponent(PP.clientId)+'&currency=EUR&locale=es_ES&intent=capture';sc.onload=pintar;sc.onerror=()=>msg('<div class="err">No se ha podido cargar PayPal. Revisa tu conexión.</div>');document.head.appendChild(sc)}
}
function showDlg(h){$('#dlgBody').innerHTML=h;$('#dlg').showModal()}

/* ---------- Provincias y alta ---------- */
function renderProvs(){const act=PROVS.filter(p=>ACTIVE.includes(p)),rest=PROVS.filter(p=>!ACTIVE.includes(p));$('#provList').innerHTML=act.map(p=>`<div class="pv-on"><img src="img/rutas/r0301_1.jpg" alt="" loading="lazy"><div><span class="pill g">Activa</span><h3>${p}</h3><p>Grupo de WhatsApp y una ruta al mes. Aquí empezó todo.</p><div class="row"><a class="btn" href="#unete">Unirme</a><a class="btn ghost" href="#rutas">Ver sus rutas</a></div></div></div>`).join('')+`<div class="pv-rest"><h3>Todavía sin grupo</h3><p class="muted">Si tienes una clásica en alguna de estas provincias y te animas a organizar las rutas, escríbenos y te echamos una mano para arrancar.</p><div class="pv-list">${rest.map(p=>`<a href="#unete" data-coord="${p}">${p}<span>Quiero coordinar</span></a>`).join('')}</div></div>`
  $('#jProv').innerHTML=PROVS.map(p=>`<option${p==='Córdoba'?' selected':''}>${p}</option>`).join('')}
document.addEventListener('click',e=>{const c=e.target.closest('[data-coord]');if(c)setTimeout(()=>{$('#jProv').value=c.dataset.coord;$('#jMoto').focus()},0)});
$('#joinForm').addEventListener('submit',e=>{e.preventDefault();
  const v={name:$('#jName').value.trim(),prov:$('#jProv').value,moto:$('#jMoto').value.trim(),ok:$('#jOk').checked};
  if(!v.name||!v.moto){$('#jMsg').innerHTML='<div class="err">Rellena tu nombre y tu moto.</div>';return}
  if(!v.ok){$('#jMsg').innerHTML='<div class="err">Tienes que aceptar el reglamento.</div>';return}
  const intro=`Hola, soy ${v.name}, de ${v.prov}, y tengo una ${v.moto}.`;
  $('#jMsg').innerHTML=`<div class="ok">¡Ya casi estás, ${esc(v.name)}! Entra en la comunidad y preséntate en el grupo de tu provincia con este mensaje y una foto de tu moto:</div><p class="intro" style="background:var(--soft);padding:10px 12px;border-radius:8px;margin:10px 0">${esc(intro)}</p><div class="row"><a class="btn" href="${WA}" target="_blank" rel="noopener">Entrar en la comunidad de WhatsApp ↗</a><button type="button" class="btn ghost" data-copy="${esc(intro)}">Copiar presentación</button></div>`;
  e.target.reset();renderProvs()});
document.addEventListener('click',e=>{const c=e.target.closest('[data-copy]');if(!c)return;
  navigator.clipboard?.writeText(c.dataset.copy).then(()=>{c.textContent='¡Copiado!'},()=>{c.textContent='Selecciona el texto y cópialo'})});


/* ---------- Mercadillo ---------- */
const waShare=t=>'https://api.whatsapp.com/send?text='+encodeURIComponent(t);

/* ---------- Navegación ---------- */
const VIEWS=['inicio','en-ruta','moto-del-mes','taller','rutas','subir','reglamento','tienda','carrito','mercadillo','mecanica','provincias','unete','cuenta','mensajes','privacidad'];
function route(force){const full=typeof force==='string'?force:location.hash.slice(1);const h=full.split('/')[0];let v=VIEWS.includes(h)?h:'inicio';const PRIV=OWNER||window.C49_ADMIN;if((v==='tienda'||v==='carrito')&&!PRIV&&!window.C49_TIENDA)v='inicio';if((window.C49_OFF||[]).includes(v)&&!PRIV)v='inicio';if(v==='carrito')renderCart();if($('#dlg').open)$('#dlg').close();
  document.querySelectorAll('section.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));
  document.querySelectorAll('nav a').forEach(a=>a.getAttribute('href')==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  {const t=document.querySelector('#v-'+v+' h1');document.title=(v==='inicio'||!t?'':t.textContent.trim()+' · ')+'Clásicas 49cc Andalucía'}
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
