// Kladi orders page: sign in with Google, see and manage orders.
import {initializeApp} from 'firebase/app';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from 'firebase/auth';
import {getFirestore,collection,query,orderBy,limit,onSnapshot,doc,getDocs,updateDoc,writeBatch} from 'firebase/firestore';
const app=initializeApp(CONFIG.firebase),auth=getAuth(app),db=getFirestore(app),K=window.KladiDesign;
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ksh=n=>'KSh '+Math.round(+n||0).toLocaleString('en-KE');
const ST={new:'New',confirmed:'Confirmed',printing:'Printing',ready:'Ready',delivered:'Delivered',cancelled:'Cancelled'};
let orders=[],open='',tab='active',find='',stop=null,max=200,cards={};
const when=o=>o.created?.toDate?o.created.toDate().toLocaleString('en-KE',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'Africa/Nairobi'}):'Just now';
const phone=p=>{let d=String(p).replace(/\D/g,'');if(d.startsWith('0'))d='254'+d.slice(1);else if(d.length==9)d='254'+d;return d};
const expected=o=>{ // the price list decides, not what the phone sent
 let n=0,sub=0;for(const i of o.items||[]){const g=CONFIG.garments[i.garment],q=Object.values(i.sizes||{}).reduce((a,b)=>a+(+b||0),0);if(!g)return null;n+=q;sub+=q*(g.price+(i.custom?CONFIG.customFee:0))}
 const pc=CONFIG.bulk.reduce((a,[q,p])=>n>=q?p:a,0),d=CONFIG.delivery.find(x=>x[0]==o.delivery);return d?sub-Math.round(sub*pc/100)+d[1]:null};
const note=t=>{$('msg').textContent=t;$('msg').hidden=!t};
$('in').onclick=async()=>{note('');try{await signInWithPopup(auth,new GoogleAuthProvider())}catch(e){if(!/closed|cancelled/.test(e.code||''))note(e.code=='auth/popup-blocked'?'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.':'Sign-in did not work. Please try again.')}};
$('out').onclick=()=>signOut(auth);
onAuthStateChanged(auth,u=>{stop?.();stop=null;orders=[];$('gate').hidden=!!u;$('main').hidden=!u;$('out').hidden=!u;if(u)listen()});
function listen(){stop?.();$('list').innerHTML='<p class="empty">Loading orders…</p>';
 stop=onSnapshot(query(collection(db,'orders'),orderBy('created','desc'),limit(max)),s=>{note('');orders=s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));draw()},
 e=>{orders=[];$('list').innerHTML='';note(e.code=='permission-denied'?`${auth.currentUser?.email||'This account'} is not allowed to see Kladi orders. Sign out and use the owner's Google account.`:'Could not load the orders. Check your connection.')})}
const inTab=(o,t)=>t=='all'||(t=='done'?['delivered','cancelled'].includes(o.status):!['delivered','cancelled'].includes(o.status));
function draw(){
 const live=orders.filter(o=>inTab(o,'active'));
 $('sum').innerHTML=`<div><b>${orders.filter(o=>o.status=='new').length}</b><span>New</span></div><div><b>${live.length}</b><span>Open orders</span></div><div><b>${ksh(live.reduce((a,o)=>a+(+o.total||0),0))}</b><span>Open value</span></div>`;
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab==tab));
 const f=find.toLowerCase(),L=orders.filter(o=>inTab(o,tab)&&(!f||[o.no,o.name,o.phone,o.area,...(o.items||[]).map(i=>i.name)].join(' ').toLowerCase().includes(f)));
 const typing=document.activeElement?.dataset?.note!==undefined?document.activeElement:null;if(typing)return;
 $('list').innerHTML=L.map(o=>`<article class="${o.id==open?'on':''}"><button class="head" data-open="${esc(o.id)}" aria-expanded="${o.id==open}"><span><b>${esc(o.name)}</b><small>${esc(o.no)}, ${esc(when(o))}</small></span><span class="r"><b>${ksh(o.total)}</b><small class="s ${esc(o.status)}">${esc(ST[o.status]||o.status)}</small></span></button>${o.id==open?detail(o):''}</article>`).join('')||`<p class="empty">${orders.length?'Nothing here.':'No orders yet. They show up here the moment a customer places one.'}</p>`;
 $('more').hidden=orders.length<max;if(open)shots();
}
function detail(o){const x=expected(o),p=phone(o.phone);
 return`<div class="body">${x!==null&&x!=o.total?`<p class="warn">Check the price: your current price list gives ${ksh(x)} for this order.</p>`:''}
 <p>${esc(o.phone)}, ${esc(o.area)}<br>${esc(o.delivery)}, ${o.deliveryFee?ksh(o.deliveryFee):'free'}</p>
 <div class="row"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${p}?text=${encodeURIComponent(`Hi ${o.name}, this is Kladi Urban Wear about your order ${o.no}.`)}">WhatsApp</a><a class="btn l" href="tel:+${p}">Call</a></div>
 ${(o.items||[]).map((i,n)=>`<div class="item"><div class="pics" data-n="${n}"><canvas data-side="front"></canvas><canvas data-side="back"></canvas></div><b>${esc(i.name)}</b><p>${esc(CONFIG.garments[i.garment]?.name||i.garment)}, ${esc(String(i.colour).toLowerCase())}<br>${Object.entries(i.sizes||{}).filter(z=>+z[1]).map(([s,q])=>esc(q)+' × '+esc(s)).join(', ')}, ${ksh(i.each)} each</p><button class="btn l" data-print="${n}">Download print files</button></div>`).join('')}
 <p>${esc(o.pieces)} pieces, ${ksh(o.subtotal)}${o.discount?`<br>Bulk discount, −${ksh(o.discount)}`:''}<br><b>Total ${ksh(o.total)}</b></p>
 <label>Status<select data-status>${Object.entries(ST).map(([k,v])=>`<option value="${k}" ${k==o.status?'selected':''}>${v}</option>`).join('')}</select></label>
 <label>Your notes<textarea data-note rows="2" maxlength="1000">${esc(o.note||'')}</textarea></label>
 <button class="del" data-del>Delete order</button></div>`}
// designs come from customers, so anything unexpected is dropped before drawing
function design(i){try{const d=JSON.parse(i.design),hex=(v,f)=>/^#[0-9a-f]{6}$/i.test(v)?v:f,num=(v,a,b,f)=>Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):f;if(!K.AREA[d.g])return null;
 const L=a=>(Array.isArray(a)?a:[]).slice(0,40).map(l=>({t:l.t,k:l.k,id:String(l.id||''),text:String(l.text||'').slice(0,200),font:K.FONTS[l.font]?l.font:'Anton',x:num(l.x,0,1000,500),y:num(l.y,0,1000,500),r:num(l.r,-7,7,0),s:num(l.s,.01,60,1),ar:num(l.ar,.02,50,1),curve:num(l.curve,-100,100,0),out:!!l.out,flip:!!l.flip,c:hex(l.c,'#121317'),c2:hex(l.c2,'#ffffff')})).filter(l=>l.t=='text'||l.t=='img'||(l.t=='art'&&Object.hasOwn(K.ART,l.k)));
 return{g:d.g,body:hex(d.body,'#ffffff'),trim:hex(d.trim,'#ffffff'),worn:!!d.worn,wash:!!d.wash,sides:{front:L(d.sides?.front),back:L(d.sides?.back)}}}catch(e){return null}}
const got={};
async function pictures(id){return got[id]||(got[id]=(async()=>{const s=await getDocs(collection(db,'orders',id,'pictures'));await Promise.all(s.docs.map(d=>{const v=d.data().data;if(!/^data:image\/(png|jpeg|webp);base64,/.test(v))return;K.IMGS[d.id]=v;const i=K.imgOf(d.id);return i.ok||i.decode().catch(()=>{})}))})().catch(e=>{delete got[id];throw e}))}
async function shots(){const o=orders.find(x=>x.id==open);if(!o)return;const id=open;try{await fonts;await pictures(id)}catch(e){note('Could not load the uploaded pictures for this order.')}if(open!=id)return;await new Promise(r=>setTimeout(r));
 document.querySelectorAll('.pics').forEach(p=>{const d=design(o.items[p.dataset.n]);if(d)p.querySelectorAll('canvas').forEach(c=>K.picture(c,d,c.dataset.side,480))})}
const save=(c,n)=>new Promise(r=>c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>{URL.revokeObjectURL(a.href);r()},500)},'image/png'));
async function print(o,n){await fonts;await pictures(o.id);const i=o.items[n],d=design(i);if(!d)return note('This design could not be read.');
 for(const s of['front','back']){const nm=`${o.no}-${+n+1}-${i.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}`;const m=document.createElement('canvas');K.picture(m,d,s,1200,'#dcdee4');await save(m,`${nm}-${s}.png`);
  if(d.sides[s].length){const a=K.areaOf(d.g,s),z=3000/Math.max(a[2],a[3]),k=document.createElement('canvas');k.width=a[2]*z;k.height=a[3]*z;const y=k.getContext('2d');y.scale(z,z);y.translate(-a[0],-a[1]);K.artwork(y,d,s,z);await save(k,`${nm}-print-${s}.png`)}}}
const fonts=Promise.all(Object.keys(K.FONTS).map(f=>document.fonts.load(`100px "${f}"`,'KLADI 254').catch(()=>0)));
$('list').onclick=async e=>{const h=e.target.closest('[data-open]');if(h){open=open==h.dataset.open?'':h.dataset.open;return draw()}
 const o=orders.find(x=>x.id==open),b=e.target.closest('button');if(!b||!o)return;
 if(b.dataset.print!==undefined){b.disabled=true;b.textContent='Preparing…';try{await print(o,b.dataset.print)}catch(x){note('Could not make the print files. Try again.')}b.disabled=false;b.textContent='Download print files'}
 if(b.dataset.del!==undefined){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to delete for good';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Delete order'}},4000);return}
  try{const s=await getDocs(collection(db,'orders',o.id,'pictures')),w=writeBatch(db);s.docs.forEach(d=>w.delete(d.ref));w.delete(doc(db,'orders',o.id));open='';await w.commit()}catch(x){note('Could not delete the order. Try again.')}}};
$('list').onchange=async e=>{const t=e.target,u=t.dataset.status!==undefined?{status:t.value}:t.dataset.note!==undefined?{note:t.value}:null;if(!u||!open)return;try{await updateDoc(doc(db,'orders',open),u);note('')}catch(x){note('That change was not saved. Check your connection and try again.')}};
$('list').addEventListener('focusout',e=>{if(e.target.dataset.note!==undefined)setTimeout(draw,300)});
$('find').oninput=e=>{find=e.target.value;draw()};document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;draw()});$('more').onclick=()=>{max+=200;listen()};
if(location.hostname=='localhost'&&location.hash=='#sample')window.kladiTest=(o)=>{orders=o;$('gate').hidden=true;$('main').hidden=false;o.forEach(x=>got[x.id]=Promise.resolve());draw()};
