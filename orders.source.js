// Kladi private page: orders, invoices, margins and settings.
import {store,demo} from './store.js';
import {pdf} from './invoice-pdf.js';
import {int,qty,garmentCost,orderCost,margin,totals,status,suggest,sides} from './money.js';
const K=window.KladiDesign,$=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const low=s=>String(s).toLowerCase().replace('egyptian','Egyptian');
const ksh=n=>(n<0?'−':'')+'KSh '+Math.abs(Math.round(+n||0)).toLocaleString('en-KE'),pc=n=>(Math.round(n*10)/10).toLocaleString('en-KE').replace('-','−')+'%';
const iso=d=>d.toLocaleDateString('en-CA',{timeZone:'Africa/Nairobi'}),today=()=>iso(new Date()),plus=n=>iso(new Date(Date.now()+n*864e5));
const nice=d=>d?new Date(d+'T12:00').toLocaleDateString('en-KE',{day:'numeric',month:'short',year:'numeric'}):'';
const made=o=>o.created?.toDate?o.created.toDate():new Date(o.created||Date.now());
const when=o=>made(o).toLocaleString('en-KE',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'Africa/Nairobi'});
const phone=p=>{let d=String(p||'').replace(/\D/g,'');if(d.startsWith('0'))d='254'+d.slice(1);else if(d.length==9)d='254'+d;return d};
const ST={new:'New',confirmed:'Confirmed',printing:'Printing',ready:'Ready',delivered:'Delivered',cancelled:'Cancelled'},GN=k=>CONFIG.garments[k]?.name||k;
let orders=[],invoices=[],costs={},shop={},biz={},view='orders',open='',tab='active',find='',ivTab='open',ivOpen='',edit=null,max=300,subs=[],month=today().slice(0,7),target=40,loaded={},dirty=false;
const note=t=>{$('msg').textContent=t||'';$('msg').hidden=!t;if(t)$('msg').scrollIntoView({block:'nearest'})};
let tt;const toast=t=>{$('toast').textContent=t;$('toast').style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>$('toast').style.opacity=0,2400)};
const attempt=async(f,bad)=>{try{const r=await f();note('');return r??true}catch(e){console.warn(e);note(bad+' Check your connection and try again.');return null}};

/* ---------- sign in and live data ---------- */
$('in').onclick=async()=>{note('');try{await store.signIn()}catch(e){if(!/closed|cancelled/.test(e.code||''))note(e.code=='auth/popup-blocked'?'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.':'Sign-in did not work. Please try again.')}};
$('out').onclick=()=>store.signOut();
store.onUser(u=>{subs.forEach(f=>f());subs=[];orders=[];invoices=[];costs={};biz={};loaded={};edit=null;dirty=false;$('gate').hidden=!!u;$('main').hidden=!u;$('out').hidden=!u;if(u)listen()});
function listen(){const no=e=>{note(e.code=='permission-denied'?`${store.user()} is not allowed to see this page. Sign out and use the owner's Google account.`:'Could not load everything. Check your connection.')};
 const got=(k,f)=>v=>{f(v);loaded[k]=1;draw()};
 subs=[store.orders(max,got('orders',v=>orders=v),no),store.invoices(max,got('invoices',v=>invoices=v),no),store.setting('costs',got('costs',v=>costs=v),no),store.setting('business',got('biz',v=>biz=v),no),store.setting('shop',got('shop',v=>{shop=v;K.applyShop(v)}),no)];draw()}

/* ---------- drawing ---------- */
const stat=a=>`<div class="stats">${a.map(([v,l,c])=>`<div><b class="${c||''}">${v}</b><span>${l}</span></div>`).join('')}</div>`;
const chips=(a,cur,k)=>`<div class="tabs">${a.map(([v,l])=>`<button data-${k}="${v}" aria-pressed="${v==cur}">${l}</button>`).join('')}</div>`;
const F=(l,id,v='',o='')=>`<label>${l}<input id="${id}" value="${esc(v)}" ${o}></label>`,N=(l,id,v,o='')=>F(l,id,v||v===0?v:'','type="number" inputmode="numeric" min="0" step="1" '+o);
const busy=()=>edit||dirty||(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&$('body').contains(document.activeElement));
function draw(force){document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view==view));if(!force&&busy())return;
 const y=scrollY;$('body').innerHTML={orders:vOrders,invoices:vInvoices,margins:vMargins,settings:vSettings}[view]();scrollTo(0,y);if(view=='orders'&&open)shots();if(view=='margins')sumPrices();if(edit)sumInvoice()}
const go=v=>{if(dirty&&!confirmLeave())return;view=v;edit=null;dirty=false;draw(true);scrollTo(0,0)};
let leave=0;const confirmLeave=()=>{if(Date.now()-leave<4000)return true;leave=Date.now();toast('Not saved yet. Tap again to leave without saving.');return false};

/* ---------- orders ---------- */
const done=o=>['delivered','cancelled'].includes(o.status),inTab=(o,t)=>t=='all'||(t=='done')==done(o);
const inv=o=>invoices.find(v=>v.id==o.invoice&&!v.void);
const sales=o=>{const v=inv(o);return v?totals(v).net:int(o.total)}; // an edited invoice is what the customer really pays; VAT is never income
function oMargin(o){const c=orderCost(o,costs),s=sales(o),cost=c.goods+c.delivery+c.other;return{...c,sales:s,cost,known:!c.missing.length,...margin(s,cost)}}
const expected=o=>{let n=0,sub=0;for(const i of o.items||[]){const g=CONFIG.garments[i.garment],q=qty(i);if(!g)return null;n+=q;sub+=q*(g.price+(i.custom?CONFIG.customFee:0))}
 const p=CONFIG.bulk.reduce((a,[q,x])=>n>=q?x:a,0),d=CONFIG.delivery.find(x=>x[0]==o.delivery);return d?sub-Math.round(sub*p/100)+d[1]:null};
function vOrders(){const live=orders.filter(o=>!done(o)),f=find.toLowerCase(),L=orders.filter(o=>inTab(o,tab)&&(!f||[o.no,o.name,o.phone,o.area,o.invoice,...(o.items||[]).map(i=>i.name)].join(' ').toLowerCase().includes(f)));
 return`<h1>Orders</h1>${stat([[orders.filter(o=>o.status=='new').length,'New'],[live.length,'Open'],[ksh(live.reduce((a,o)=>a+sales(o),0)),'Open value']])}${chips([['active','Open'],['done','Finished'],['all','All']],tab,'tab')}
 <input type="search" id="find" placeholder="Search name, phone or order number" aria-label="Search orders" value="${esc(find)}"><div id="olist">${olist(L)}</div>${orders.length>=max?'<button class="btn l" data-a="more">Load older orders</button>':''}`}
const olist=L=>L.map(o=>`<article><button class="head" data-open="${esc(o.id)}" aria-expanded="${o.id==open}"><span><b>${esc(o.name)}</b><small>${esc(o.no)}, ${esc(when(o))}</small></span><span class="r"><b>${ksh(sales(o))}</b><small class="s ${esc(o.status)}">${esc(ST[o.status]||o.status)}</small></span></button>${o.id==open?detail(o):''}</article>`).join('')||`<p class="empty">${!loaded.orders?'Loading orders…':orders.length?'Nothing here.':'No orders yet. They show up here the moment a customer places one.'}</p>`;
function detail(o){const x=expected(o),p=phone(o.phone),m=oMargin(o),v=inv(o);
 return`<div class="in">${o.status=='new'&&x!==null&&x!=o.total?`<p class="warn">Check the price: your current price list gives ${ksh(x)} for this order.</p>`:''}
 <p>${esc(o.phone)}, ${esc(o.area)}<br>${esc(o.delivery)}, ${o.deliveryFee?ksh(o.deliveryFee):'free'}</p>
 <div class="row"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${p}?text=${encodeURIComponent(`Hi ${o.name}, this is Kladi Urban Wear about your order ${o.no}.`)}">WhatsApp</a><a class="btn l" href="tel:+${p}">Call</a>${v?`<button class="btn l" data-a="goinv" data-id="${esc(v.id)}">${esc(v.no)}, ${status(v,today()).toLowerCase()}</button>`:`<button class="btn l" data-a="fromorder">Create invoice</button>`}</div>
 ${(o.items||[]).map((i,n)=>`<div class="item"><div class="pics" data-n="${n}"><canvas data-side="front"></canvas><canvas data-side="back"></canvas></div><b>${esc(i.name)}</b><p>${esc(GN(i.garment))}, ${esc(low(i.colour))}<br>${Object.entries(i.sizes||{}).filter(z=>+z[1]).map(([s,q])=>esc(q)+' × '+esc(s)).join(', ')}, ${ksh(i.each)} each</p><button class="btn l" data-print="${n}">Download print files</button></div>`).join('')}
 <p>${esc(o.pieces)} piece${o.pieces==1?'':'s'}, ${ksh(o.subtotal)}${o.discount?`<br>Bulk discount, −${ksh(o.discount)}`:''}<br><b>Total ${ksh(o.total)}</b></p>
 <div class="box"><h2>Margin</h2>${m.known?stat([[ksh(m.profit),'Profit',m.profit<0?'bad':'good'],[pc(m.pct),'Margin'],[ksh(m.cost),'Cost']]):`<p>Add what ${esc([...new Set(m.missing)].map(GN).join(' and ').toLowerCase())} costs you in Margins, or type the real cost here.</p>`}
 <div class="three">${N('Goods','cg',m.known||m.goods?m.goods:'')}${N('Delivery','cd',m.delivery)}${N('Other','co',m.other)}</div><small>${m.saved?'Costs saved for this order.':'Estimated from your cost list. Change any figure to what you really paid.'}</small></div>
 <label>Status<select id="ost">${Object.entries(ST).map(([k,n])=>`<option value="${k}" ${k==o.status?'selected':''}>${n}</option>`).join('')}</select></label>
 <label>Your notes<textarea id="onote" rows="2" maxlength="1000">${esc(o.note||'')}</textarea></label><button class="del" data-a="delorder">Delete order</button></div>`}
// designs come from customers, so anything unexpected is dropped before drawing
function design(i){try{const d=JSON.parse(i.design),hex=(v,f)=>/^#[0-9a-f]{6}$/i.test(v)?v:f,num=(v,a,b,f)=>Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):f;if(!Object.hasOwn(K.AREA,d.g))return null;
 const L=a=>(Array.isArray(a)?a:[]).slice(0,40).map(l=>({t:l.t,k:l.k,id:String(l.id||''),text:String(l.text||'').slice(0,200),font:Object.hasOwn(K.FONTS,l.font)?l.font:'Anton',x:num(l.x,0,1000,500),y:num(l.y,0,1000,500),r:num(l.r,-7,7,0),s:num(l.s,.01,60,1),ar:num(l.ar,.02,50,1),curve:num(l.curve,-100,100,0),out:!!l.out,flip:!!l.flip,c:hex(l.c,'#121317'),c2:hex(l.c2,'#ffffff')})).filter(l=>l.t=='text'||l.t=='img'||(l.t=='art'&&Object.hasOwn(K.ART,l.k)));
 return{g:d.g,body:hex(d.body,'#ffffff'),trim:hex(d.trim,'#ffffff'),worn:!!d.worn,wash:!!d.wash,sides:{front:L(d.sides?.front),back:L(d.sides?.back)}}}catch(e){return null}}
const got={},ready=i=>!i||i.ok?0:i.decode().then(()=>{i.ok=1}).catch(()=>{});
const pictures=id=>got[id]||(got[id]=(async()=>{const s=await store.pictures(id);await Promise.all(s.map(d=>{if(d.id.startsWith('kladi-')||!/^data:image\/(png|jpeg|webp);base64,/.test(d.data))return;K.IMGS[d.id]=d.data;return ready(K.imgOf(d.id))}))})().catch(e=>{delete got[id];throw e}));
const fonts=Promise.all([...Object.keys(K.FONTS).map(f=>document.fonts.load(`100px "${f}"`,'KLADI 254').catch(()=>0)),...['kladi-pattern','kladi-nairobi','kladi-matatu'].map(x=>ready(K.imgOf(x)))]);
async function shots(){const id=open,o=orders.find(x=>x.id==id);if(!o)return;try{await fonts;await pictures(id)}catch(e){note('Could not load the uploaded pictures for this order.')}if(open!=id||view!='orders')return;await new Promise(r=>setTimeout(r));
 for(const p of document.querySelectorAll('.pics')){const d=design(o.items[p.dataset.n]);if(!d)continue;try{await K.photosFor(d)}catch(e){continue}p.querySelectorAll('canvas').forEach(c=>K.picture(c,d,c.dataset.side,480))}}
const keep=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)};
async function print(o,n){await fonts;await pictures(o.id);const i=o.items[n],d=design(i);if(!d)return note('This design could not be read.');await K.photosFor(d);const save=(c,f)=>new Promise(r=>c.toBlob(b=>{keep(b,f);setTimeout(r,500)},'image/png'));
 for(const s of['front','back']){const nm=`${o.no}-${+n+1}-${i.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}`,m=document.createElement('canvas');K.picture(m,d,s,1200,'#c9d6e0');await save(m,`${nm}-${s}.png`);
  if(d.sides[s].length){const a=K.areaOf(d.g,s),z=3000/Math.max(a[2],a[3]),k=document.createElement('canvas');k.width=a[2]*z;k.height=a[3]*z;const y=k.getContext('2d');y.scale(z,z);y.translate(-a[0],-a[1]);K.artwork(y,d,s,z);await save(k,`${nm}-print-${s}.png`)}}}

/* ---------- invoices ---------- */
const blank=()=>({customer:{name:'',phone:'',area:'',pin:''},lines:[{desc:'',qty:1,price:''}],discount:0,delivery:0,vat:false,date:today(),due:plus(7),notes:'',payments:[],cost:0});
const fromOrder=o=>({...blank(),orderId:o.id,customer:{name:o.name,phone:o.phone,area:o.area,pin:''},discount:int(o.discount),delivery:int(o.deliveryFee),lines:(o.items||[]).map(i=>({desc:`${i.name} (${GN(i.garment)}, ${low(i.colour)}): ${Object.entries(i.sizes||{}).filter(z=>+z[1]).map(([s,q])=>q+' × '+s).join(', ')}`,qty:qty(i),price:int(i.each)}))});
function vInvoices(){if(edit)return editor();const live=invoices.filter(v=>!v.void),owed=live.reduce((a,v)=>a+totals(v).due,0),T=today(),late=live.filter(v=>status(v,T)=='Overdue');
 const L=invoices.filter(v=>ivTab=='all'||(ivTab=='paid')==(status(v,T)=='Paid')&&!v.void);
 return`<div class="hd"><h1>Invoices</h1><button class="btn" data-a="newinv">New invoice</button></div>${stat([[ksh(owed),'Owed to you',owed?'bad':''],[late.length,'Overdue'],[ksh(live.reduce((a,v)=>a+(v.payments||[]).filter(p=>p.date?.startsWith(T.slice(0,7))).reduce((b,p)=>b+int(p.amount),0),0)),'Received this month']])}${chips([['open','Unpaid'],['paid','Paid'],['all','All']],ivTab,'iv')}
 ${L.map(v=>{const t=totals(v),s=status(v,T);return`<article><button class="head" data-inv="${esc(v.id)}" aria-expanded="${v.id==ivOpen}"><span><b>${esc(v.customer.name)}</b><small>${esc(v.no)}, due ${nice(v.due)}</small></span><span class="r"><b>${ksh(t.total)}</b><small class="s ${s.replace(' ','').toLowerCase()}">${s}${t.paid&&t.due&&!v.void?', '+ksh(t.due)+' left':''}</small></span></button>${v.id==ivOpen?ivDetail(v,t,s):''}</article>`}).join('')||`<p class="empty">${!loaded.invoices?'Loading invoices…':invoices.length?'Nothing here.':'No invoices yet. Create one here, or from any order.'}</p>`}`}
function ivDetail(v,t,s){return`<div class="in"><p>${esc(v.customer.phone)}${v.customer.area?', '+esc(v.customer.area):''}${v.orderId?`<br>For order ${esc(v.orderId)}`:''}</p>
 <div class="lines">${v.lines.map(l=>`<div><span>${esc(l.qty)} × ${esc(l.desc)}</span><span>${ksh(l.qty*l.price)}</span></div>`).join('')}${t.disc?`<div><span>Discount</span><span>−${ksh(t.disc)}</span></div>`:''}${int(v.delivery)?`<div><span>Delivery</span><span>${ksh(v.delivery)}</span></div>`:''}${v.vat?`<div><span>VAT 16%</span><span>${ksh(t.vat)}</span></div>`:''}<div class="tot"><span>Total</span><span>${ksh(t.total)}</span></div>
 ${(v.payments||[]).map((p,n)=>`<div><span>Paid ${nice(p.date)}${p.ref?', '+esc(p.ref):''} <button class="lk" data-a="unpay" data-n="${n}">Remove</button></span><span>−${ksh(p.amount)}</span></div>`).join('')}${t.paid?`<div class="tot"><span>Balance</span><span>${ksh(t.due)}</span></div>`:''}</div>
 <div class="row"><button class="btn" data-a="share">Send PDF</button><button class="btn l" data-a="pdf">Download PDF</button>${phone(v.customer.phone)?`<a class="btn l" target="_blank" rel="noopener" href="https://wa.me/${phone(v.customer.phone)}?text=${encodeURIComponent(remind(v,t))}">WhatsApp message</a>`:''}</div>
 ${v.void||!t.due?'':`<div class="box"><h2>Record a payment</h2><div class="three">${N('Amount','pa',t.due)}${F('Date','pd',today(),'type="date"')}${F('M-Pesa code','pr','','maxlength="40" autocapitalize="characters"')}</div><button class="btn l" data-a="pay">Save payment</button></div>`}
 <div class="row">${v.void?'':`<button class="lk" data-a="editinv">Edit</button><button class="del" data-a="void">Cancel invoice</button>`}</div></div>`}
const remind=(v,t)=>`Hi ${v.customer.name}, this is ${biz.name||'Kladi Urban Wear'}. ${t.due?`Invoice ${v.no} has ${ksh(t.due)} to pay, due ${nice(v.due)}.${payText()?'\n\n'+payText():''}`:`Invoice ${v.no} is fully paid. Thank you!`}`;
const payText=()=>biz.pay||(CONFIG.till?`M-Pesa Buy Goods till ${CONFIG.till}`:'');
const file=v=>new File([pdf(v,{...biz,pay:payText()},today())],`${v.no} ${v.customer.name.replace(/[^\p{L}\d ]+/gu,'').trim()}.pdf`,{type:'application/pdf'});
function editor(){const v=edit;return`<div class="hd"><h1>${v.no?'Edit '+esc(v.no):'New invoice'}</h1><button class="lk" data-a="closeedit">Close</button></div>${v.orderId?`<p>For order ${esc(v.orderId)}</p>`:''}<div class="form card">
 ${F('Customer name','vn',v.customer.name,'maxlength="80"')}<div class="two">${F('Phone','vp',v.customer.phone,'inputmode="tel" maxlength="20"')}${F('Area or town','va',v.customer.area,'maxlength="120"')}</div>
 <h2>Items</h2>${v.lines.map((l,n)=>`<div class="line"><label>Description<textarea data-l="desc" data-n="${n}" rows="2" maxlength="300">${esc(l.desc)}</textarea></label><div class="lq"><label>Qty<input type="number" inputmode="numeric" min="1" data-l="qty" data-n="${n}" value="${esc(l.qty)}"></label><label>Price each<input type="number" inputmode="numeric" min="0" data-l="price" data-n="${n}" value="${esc(l.price)}"></label>${v.lines.length>1?`<button class="del" data-a="delline" data-n="${n}">Remove</button>`:''}</div></div>`).join('')}
 <button class="btn l" data-a="addline">Add item</button><div class="two">${N('Discount (KSh)','vd',v.discount)}${N('Delivery (KSh)','vv',v.delivery)}${F('Invoice date','vdate',v.date,'type="date"')}${F('Due date','vdue',v.due,'type="date"')}</div>
 <label class="ck"><input type="checkbox" id="vvat" ${v.vat?'checked':''}> Add 16% VAT (only if Kladi is VAT registered)</label>
 <label>Note on the invoice<textarea id="vnote" rows="2" maxlength="600">${esc(v.notes)}</textarea></label>${v.orderId?'':N('What this job costs you (never shown to the customer)','vcost',v.cost)}
 <div class="lines" id="vsum"></div><button class="btn" data-a="saveinv">${v.no?'Save changes':'Create invoice'}</button></div>`}
function readInv(){const v=edit;v.customer={...v.customer,name:$('vn').value,phone:$('vp').value,area:$('va').value};for(const e of document.querySelectorAll('[data-l]'))v.lines[e.dataset.n][e.dataset.l]=e.value;Object.assign(v,{discount:$('vd').value,delivery:$('vv').value,date:$('vdate').value,due:$('vdue').value,vat:$('vvat').checked,notes:$('vnote').value});if($('vcost'))v.cost=$('vcost').value}
function sumInvoice(){readInv();const t=totals(edit),o=edit.orderId&&orders.find(x=>x.id==edit.orderId),c=o?orderCost(o,costs):null,cost=c?(c.missing.length?0:c.goods+c.delivery+c.other):int(edit.cost),m=margin(t.net,cost);$('vsum').innerHTML=`${t.vat?`<div><span>VAT 16%</span><span>${ksh(t.vat)}</span></div>`:''}<div class="tot"><span>Total</span><span>${ksh(t.total)}</span></div>${cost?`<div><span>Your profit</span><span class="${m.profit<0?'bad':'good'}">${ksh(m.profit)}, ${pc(m.pct)}</span></div>`:''}`}
async function saveInv(b){readInv();const v=edit,lines=v.lines.map(l=>({desc:l.desc.trim(),qty:int(l.qty),price:int(l.price)})).filter(l=>l.desc||l.price);
 if(!v.customer.name.trim())return note('Add the customer name.');if(!lines.length||lines.some(l=>!l.desc||!l.qty))return note('Every item needs a description and a quantity.');if(!v.date||!v.due)return note('Add the invoice date and due date.');if(int(v.discount)>lines.reduce((a,l)=>a+l.qty*l.price,0))return note('The discount is bigger than the items.');
 const d={customer:{name:v.customer.name.trim(),phone:v.customer.phone.trim(),area:v.customer.area.trim(),pin:v.customer.pin||''},lines,discount:int(v.discount),delivery:int(v.delivery),vat:!!v.vat,date:v.date,due:v.due,notes:v.notes.trim(),cost:int(v.cost)};b.disabled=true;
 const id=v.no?await attempt(async()=>{await store.updateInvoice(v.id,d);return v.id},'The invoice was not saved.'):await attempt(()=>store.newInvoice({...d,payments:[],void:false,...(v.orderId?{orderId:v.orderId}:{})}),'The invoice was not created.');b.disabled=false;
 if(id){edit=null;dirty=false;ivOpen=id;ivTab='all';toast(v.no?'Invoice saved':id+' created');draw(true);scrollTo(0,0)}}

/* ---------- margins and prices ---------- */
function monthData(){const O=orders.filter(o=>o.status!='cancelled'&&o.status!='new'&&iso(made(o)).startsWith(month)),I=invoices.filter(v=>!v.void&&!v.orderId&&v.date?.startsWith(month));let s=0,c=0,k=0,gaps=0;const by={};
 for(const o of O){const m=oMargin(o);s+=m.sales;if(m.known){c+=m.cost;k+=m.sales}else gaps++;const items=o.items||[],goods=m.sales-(inv(o)?int(inv(o).delivery):int(o.deliveryFee)),raw=items.reduce((a,i)=>a+qty(i)*int(i.each),0)||1;
  for(const i of items){const g=by[i.garment]=by[i.garment]||{q:0,s:0,c:0,ok:true},u=garmentCost(costs,i.garment,...sides(i));g.q+=qty(i);g.s+=goods*qty(i)*int(i.each)/raw;u===null?g.ok=false:g.c+=u*qty(i)}}
 for(const v of I){const n=totals(v).net;s+=n;if(int(v.cost)){c+=int(v.cost);k+=n}else gaps++}
 return{s,c,k,gaps,by,n:O.length+I.length}}
const MON=()=>{const a=[],d=new Date(today()+'T12:00');d.setDate(1);for(let i=0;i<12;i++){a.push([iso(d).slice(0,7),d.toLocaleDateString('en-KE',{month:'long',year:'numeric'})]);d.setMonth(d.getMonth()-1)}return a};
function vMargins(){const m=monthData(),x=margin(m.k,m.c),B=Object.entries(m.by).sort((a,b)=>b[1].s-a[1].s),top=Math.max(1,...B.map(b=>b[1].s)),bulk=CONFIG.bulk.at(-1);
 return`<div class="hd"><h1>Margins</h1><select id="month" aria-label="Month">${MON().map(([v,l])=>`<option value="${v}" ${v==month?'selected':''}>${l}</option>`).join('')}</select></div>
 ${stat([[ksh(x.profit),m.gaps?'Profit so far':'Profit',x.profit<0?'bad':'good'],[m.k?pc(x.pct):'–','Margin'],[ksh(m.s),'Sales'],[ksh(m.c),'Costs']])}${m.gaps?`<p class="warn">${m.gaps} sale${m.gaps==1?' has':'s have'} no cost yet, so profit and margin leave ${m.gaps==1?'it':'them'} out.</p>`:''}
 ${B.length?`<div class="card bars">${B.map(([k,g])=>`<div><span>${esc(GN(k))}, ${g.q} sold</span><b>${g.ok?pc(margin(g.s,g.c).pct)+' margin':'Add costs'}</b><i style="width:${Math.max(2,g.s/top*100)}%"></i><small>${ksh(g.s)}</small></div>`).join('')}</div>`:`<p class="note">${m.n?'':'No confirmed sales this month yet.'} Orders count here once you mark them Confirmed.</p>`}
 <h1 class="sp">Prices and costs</h1><p>Type what each piece costs you and the page works out the margin. The prices you save here go live in the shop straight away.</p>
 <div class="card form"><div class="two">${N('Target margin (%)','target',target,'max="95"')}${N('Packing per piece','packing',costs.packing)}</div></div>
 ${Object.entries(CONFIG.garments).map(([k,g])=>{const c=costs.items?.[k]||{};return`<div class="card form" data-g="${k}"><h2>${esc(g.name)}</h2><div class="four">${N('Selling price','p-'+k,g.price)}${N('Blank','b-'+k,c.blank)}${N('Front print','f-'+k,c.front)}${N('Back print','k-'+k,c.back)}</div><div class="res" id="r-${k}"></div></div>`}).join('')}
 <div class="card form">${N('Extra charge when a customer designs their own','cfee',CONFIG.customFee)}<label class="ck"><input type="checkbox" id="real" ${CONFIG.samplePrices?'':'checked'}> These are my real prices (removes the “Sample prices” note in the shop)</label></div>
 <div class="stick"><button class="btn" data-a="saveprices">Save prices and costs</button></div><p class="note">The bulk line shows what is left after your biggest discount, ${bulk[1]}% off ${bulk[0]}+ pieces.</p>`}
const gather=()=>({packing:int($('packing').value),items:Object.fromEntries(Object.keys(CONFIG.garments).map(k=>[k,{blank:int($('b-'+k).value),front:int($('f-'+k).value),back:int($('k-'+k).value)}]))});
function sumPrices(){const c=gather(),off=CONFIG.bulk.at(-1)[1];target=Math.min(95,int($('target').value));for(const k in CONFIG.garments){const cost=garmentCost(c,k,1,1),p=int($('p-'+k).value),e=$('r-'+k);if(cost===null){e.innerHTML='<p class="note">Add the blank cost to see the margin.</p>';continue}
  const m=margin(p,cost),b=margin(Math.round(p*(1-off/100)),cost),s=suggest(cost,target),low=m.pct<target;
  e.innerHTML=`<div class="stats sm"><div><b class="${m.profit<0?'bad':low?'':'good'}">${pc(m.pct)}</b><span>Margin</span></div><div><b class="${m.profit<0?'bad':''}">${ksh(m.profit)}</b><span>Profit each</span></div><div><b class="${b.profit<0?'bad':''}">${pc(b.pct)}</b><span>At ${off}% off</span></div></div>${s!=p?`<button class="lk" data-a="use" data-k="${k}" data-p="${s}">Use ${ksh(s)} for a ${target}% margin</button>`:''}`}}

/* ---------- settings ---------- */
function vSettings(){const D=CONFIG.delivery;return`<h1>Settings</h1><div class="card form"><h2>In the shop</h2><div class="two">${F('WhatsApp for orders','swa',CONFIG.whatsapp,'inputmode="tel" placeholder="07…"')}${F('M-Pesa till','still',CONFIG.till,'inputmode="numeric"')}</div>
 <h2>Delivery options</h2>${[...D,['','']].slice(0,6).map((d,n)=>`<div class="dl"><label>Option ${n+1}<input data-dn value="${esc(d[0])}" maxlength="80"></label><label>Fee (KSh)<input data-df type="number" inputmode="numeric" min="0" value="${esc(d[1])}"></label></div>`).join('')}<p class="note">Clear a name to remove that option.</p></div>
 <div class="card form"><h2>On your invoices</h2>${F('Business name','bn',biz.name||'Kladi Urban Wear','maxlength="80"')}<div class="two">${F('Phone','bp',biz.phone,'inputmode="tel" maxlength="40"')}${F('Email','be',biz.email,'type="email" maxlength="80"')}</div>${F('Address','ba',biz.address,'maxlength="160"')}${F('KRA PIN (optional)','bk',biz.pin,'maxlength="20" autocapitalize="characters"')}
 <label>How to pay<textarea id="bpay" rows="3" maxlength="400" placeholder="M-Pesa Buy Goods till …">${esc(biz.pay)}</textarea></label>${F('Line at the bottom','bf',biz.footer||'Look good! Feel good!','maxlength="120"')}</div><div class="stick"><button class="btn" data-a="savesettings">Save settings</button></div>`}
const shopDoc=()=>({prices:Object.fromEntries(Object.entries(CONFIG.garments).map(([k,g])=>[k,g.price])),customFee:CONFIG.customFee,samplePrices:!!CONFIG.samplePrices,whatsapp:CONFIG.whatsapp,till:CONFIG.till,delivery:CONFIG.delivery.map(([name,fee])=>({name,fee}))});

/* ---------- actions ---------- */
const sure=(b,t)=>{if(b.dataset.sure)return true;const o=b.textContent;b.dataset.sure=1;b.textContent=t;setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent=o}},4000);return false};
const A={
 more(){max+=300;subs.forEach(f=>f());listen()},
 fromorder(){const o=orders.find(x=>x.id==open);edit=fromOrder(o);view='invoices';draw(true);scrollTo(0,0)},
 goinv(b){ivOpen=b.dataset.id;ivTab='all';go('invoices')},
 async delorder(b){if(!sure(b,'Tap again to delete for good'))return;const id=open;open='';if(!await attempt(()=>store.deleteOrder(id),'The order was not deleted.'))open=id;draw(true)},
 newinv(){edit=blank();draw(true);scrollTo(0,0)},closeedit(){if(dirty&&!confirmLeave())return;edit=null;dirty=false;note('');draw(true)},
 addline(){readInv();edit.lines.push({desc:'',qty:1,price:''});dirty=true;draw(true)},delline(b){readInv();edit.lines.splice(b.dataset.n,1);dirty=true;draw(true)},saveinv:saveInv,
 editinv(){edit=structuredClone({...cur(),created:null});draw(true);scrollTo(0,0)},
 async void(b){if(!sure(b,'Tap again to cancel it'))return;const v=cur();await attempt(async()=>{await store.updateInvoice(v.id,{void:true});if(v.orderId&&orders.find(o=>o.id==v.orderId)?.invoice==v.id)await store.updateOrder(v.orderId,{invoice:''})},'The invoice was not cancelled.');draw(true)},
 async pay(b){const v=cur(),a=int($('pa').value),d=$('pd').value;if(!a||!d)return note('Add the amount and date of the payment.');if(a>totals(v).due)return note(`That is more than the ${ksh(totals(v).due)} still owed.`);const ref=$('pr').value.trim().toUpperCase();b.disabled=true;if(await attempt(()=>store.updateInvoice(v.id,{payments:[...(v.payments||[]),{amount:a,date:d,ref}]}),'The payment was not saved.'))toast('Payment saved');draw(true)},
 async unpay(b){if(!sure(b,'Tap again'))return;const v=cur();await attempt(()=>store.updateInvoice(v.id,{payments:v.payments.filter((_,n)=>n!=b.dataset.n)}),'The payment was not removed.');draw(true)},
 pdf(){const f=file(cur());keep(f,f.name)},
 async share(){const v=cur(),f=file(v);if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],title:v.no})}catch(e){if(e.name!='AbortError')keep(f,f.name)}}else{keep(f,f.name);toast('PDF saved. Attach it to your message.')}},
 use(b){$('p-'+b.dataset.k).value=b.dataset.p;dirty=true;sumPrices()},
 async saveprices(b){const c=gather(),s=shopDoc();for(const k in s.prices)s.prices[k]=int($('p-'+k).value);if(Object.values(s.prices).some(p=>!p))return note('Every piece needs a selling price.');s.customFee=int($('cfee').value);s.samplePrices=!$('real').checked;b.disabled=true;
  if(await attempt(async()=>{await store.saveSetting('costs',c);await store.saveSetting('shop',s)},'Your prices were not saved.')){K.applyShop(s);costs=c;dirty=false;toast('Saved. The shop now uses these prices.');draw(true)}b.disabled=false},
 async savesettings(b){const s=shopDoc(),wa=phone($('swa').value);if(wa&&(wa.length<10||wa.length>15))return note('Check the WhatsApp number.');s.whatsapp=wa;s.till=$('still').value.trim();const n=[...document.querySelectorAll('[data-dn]')],f=[...document.querySelectorAll('[data-df]')];s.delivery=n.map((e,i)=>({name:e.value.trim(),fee:int(f[i].value)})).filter(d=>d.name);if(!s.delivery.length)return note('Keep at least one delivery option.');
  const z={name:$('bn').value.trim(),phone:$('bp').value.trim(),email:$('be').value.trim(),address:$('ba').value.trim(),pin:$('bk').value.trim().toUpperCase(),pay:$('bpay').value.trim(),footer:$('bf').value.trim()};b.disabled=true;
  if(await attempt(async()=>{await store.saveSetting('business',z);await store.saveSetting('shop',s)},'Your settings were not saved.')){K.applyShop(s);biz=z;dirty=false;toast('Settings saved');draw(true)}b.disabled=false}
};
const cur=()=>invoices.find(v=>v.id==ivOpen);
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>go(b.dataset.view));
$('body').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.open){open=open==d.open?'':d.open;return draw(true)}if(d.inv){ivOpen=ivOpen==d.inv?'':d.inv;return draw(true)}if(d.tab){tab=d.tab;return draw(true)}if(d.iv){ivTab=d.iv;return draw(true)}
 if(d.print!==undefined){const o=orders.find(x=>x.id==open);b.disabled=true;b.textContent='Preparing…';await attempt(()=>print(o,d.print),'Could not make the print files.');b.disabled=false;b.textContent='Download print files';return}
 A[d.a]?.(b)};
$('body').oninput=e=>{const t=e.target;if(t.id=='find'){find=t.value;const f=find.toLowerCase();$('olist').innerHTML=olist(orders.filter(o=>inTab(o,tab)&&(!f||[o.no,o.name,o.phone,o.area,o.invoice,...(o.items||[]).map(i=>i.name)].join(' ').toLowerCase().includes(f))));if(open)shots();return}
 if(edit){dirty=true;sumInvoice()}else if(view=='margins'&&t.id!='month'){if(t.id!='target')dirty=true;sumPrices()}else if(view=='settings')dirty=true};
$('body').onchange=async e=>{const t=e.target,o=orders.find(x=>x.id==open);if(t.id=='month'){month=t.value;t.blur();return draw(true)}if(view!='orders'||!o)return;
 if(t.id=='ost'){const u={status:t.value};const c=orderCost(o,costs);if(!o.cost&&!['new','cancelled'].includes(t.value)&&!c.missing.length)u.cost={goods:c.goods,delivery:c.delivery,other:c.other};if(await attempt(()=>store.updateOrder(o.id,u),'The status was not saved.'))toast('Status saved');t.blur();draw(true)}
 if(t.id=='onote')await attempt(()=>store.updateOrder(o.id,{note:t.value}),'Your note was not saved.');
 if(['cg','cd','co'].includes(t.id)){if($('cg').value==='')return;await attempt(()=>store.updateOrder(o.id,{cost:{goods:int($('cg').value),delivery:int($('cd').value),other:int($('co').value)}}),'The costs were not saved.');toast('Costs saved');setTimeout(()=>draw(),50)}};
$('body').addEventListener('focusout',()=>setTimeout(()=>draw(),250));
addEventListener('beforeunload',e=>{if(dirty)e.preventDefault()});
if(demo)window.kladiPdf=(id)=>{const v=invoices.find(x=>x.id==id);return new Promise(r=>{const f=new FileReader;f.onload=()=>r(f.result);f.readAsDataURL(file(v))})};
