// Kladi Urban Wear app
'use strict';
{
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const low=s=>String(s).toLowerCase().replace('egyptian','Egyptian');
const ksh=n=>'KSh '+Math.round(n).toLocaleString('en-KE'), clone=o=>JSON.parse(JSON.stringify(o));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const {offset,FRAME}=KladiGL,LW=1000;    // garments are drawn on a 1000-unit pattern
const lum=h=>{const n=parseInt(h.slice(1),16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255};
let toastT;const toast=t=>{$('toast').textContent=t;$('toast').style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').style.opacity=0,2200)};

const {ART,FONTS,IMGS,imgOf,box,areaOf,svgArt,artwork,getShot,picture,photosFor}=KladiDesign;
KladiDesign.onImage=()=>later();
/* ---------- the drop ---------- */
const T=(text,font,s,x,y,x2={})=>({t:'text',text,font,s,x,y,r:0,c:'@1',c2:'@2',...x2}), K=(k,s,x,y,x2={})=>({t:'art',k,s,x,y,r:0,c:'@1',c2:'@0',...x2});
// colourway: [name, cloth, trim, main ink, second ink]
const DROP=[
 {g:'tee',name:'Nairobi Sunrise Tee',ways:[['Bone','#e9e2d3','#e9e2d3','#0b1433','#e3210b'],['Stone blue','#6b8ba4','#6b8ba4','#f4f4f2','#f4f4f2'],['Black','#1d1e22','#1d1e22','#f4f4f2','#e3210b']],
  front:[T('NAIROBI','Michroma',.62,500,300),T('GREEN CITY IN THE SUN','Michroma',.135,500,343),{t:'img',id:'kladi-nairobi',ar:0.9615,s:1.83,x:500,y:552,r:0}],back:[K('mark',.5,500,290)]},
 {g:'varsity',name:'254 Varsity Jacket',ways:[['Egyptian and stone blue','#1034a6','#6b8ba4','#f4f4f2','#e3210b'],['Scarlet and bone','#e3210b','#e9e2d3','#e9e2d3','#1034a6'],['Black and stone blue','#1d1e22','#6b8ba4','#f4f4f2','#e3210b']],
  front:[K('mark',.72,392,375,{c:'@1'}),T('254','Graduate',.55,612,360)],back:[K('logo',1.75,500,410),T('NAIROBI','Graduate',.62,500,655)]},
 {g:'tee',name:'Mathree Tee',ways:[['White','#f4f4f2','#f4f4f2','#0b1433','#e3210b'],['Stone blue','#6b8ba4','#6b8ba4','#f4f4f2','#0b1433'],['Bone','#e9e2d3','#e9e2d3','#0b1433','#e3210b']],
  front:[{t:'img',id:'kladi-matatu',ar:1.1111,s:1.78,x:500,y:470,r:0},T('MATHREE CULTURE','Anton',.52,500,690),T('KLADI URBAN WEAR, NAIROBI','Michroma',.12,500,732)],back:[T('SHUKISHA\nHAPO','Archivo Black',.6,500,330)]},
 {g:'hoodie',name:'Eastlando Hoodie',ways:[['Bone','#e9e2d3','#e9e2d3','#1034a6','#e3210b'],['Stone blue','#6b8ba4','#6b8ba4','#f4f4f2','#1034a6'],['Scarlet','#e3210b','#e3210b','#f4f4f2','#1d1e22']],
  front:[T('Eastlando','Pirata One',.9,500,552)],back:[T('Eastlando','Pirata One',1.12,500,320),T('BURUBURU\nUMOJA\nDONHOLM\nKAYOLE\nJERICHO','Anton',.72,500,560)]},
 {g:'jersey',name:'Kladi FC Jersey',ways:[['Scarlet and Egyptian blue','#e3210b','#1034a6','#f4f4f2','#1034a6'],['Egyptian blue and scarlet','#1034a6','#e3210b','#f4f4f2','#e3210b'],['Stone blue and white','#6b8ba4','#f4f4f2','#1034a6','#f4f4f2']],
  front:[T('KLADI','Archivo Black',.82,500,470),K('mark',.4,592,335),T('07','Graduate',.5,408,335)],back:[T('MTAANI','Archivo Black',.55,500,265),T('07','Graduate',2.5,500,485)]},
 {g:'tee',name:'Kladi Pattern Tee',ways:[['Black','#1d1e22','#1d1e22','#f4f4f2','#e3210b'],['Egyptian blue','#1034a6','#1034a6','#f4f4f2','#e3210b'],['Scarlet','#e3210b','#e3210b','#f4f4f2','#1d1e22']],
  front:[{t:'img',id:'kladi-pattern',ar:1400/556,s:.74,x:500,y:400,r:0}],back:[K('mark',.6,500,270),T('LOOK GOOD!\nFEEL GOOD!','Anton',.5,500,400)]},
 {g:'hoodie',name:'Never Sleeps Hoodie',ways:[['Egyptian blue','#1034a6','#1034a6','#f4f4f2','#ff5a45'],['Black','#1d1e22','#1d1e22','#f4f4f2','#e3210b'],['Stone blue','#6b8ba4','#6b8ba4','#0b1433','#e3210b']],
  front:[K('logo',.52,592,425)],back:[T('NAI\nNEVER\nSLEEPS','Archivo Black',.93,500,430),K('sparkle',.55,640,650,{c:'@2'}),T('KLADI NIGHT SHIFT','Michroma',.19,440,650)]},
 {g:'tank',name:'Shamba la Mawe Tank',worn:1,wash:1,ways:[['Washed stone blue','#6b8ba4','#6b8ba4','#0b1433','#f4f4f2'],['Washed black','#26272b','#26272b','#f0eee8','#e3210b'],['Washed scarlet','#c93a28','#c93a28','#f7f0e2','#0b1433']],
  front:[T('Shamba\nla Mawe','Rubik Spray Paint',.78,500,500),K('wire',1.55,500,650)],back:[K('globe',1.5,500,470),T('NAIROBI','Michroma',.42,500,680)]},
 {g:'tee',name:'Nai Robi Tee',worn:1,ways:[['Egyptian blue','#1034a6','#1034a6','#f4f4f2','#a9bccb'],['Black','#1d1e22','#1d1e22','#f4f4f2','#6b8ba4'],['Scarlet','#e3210b','#e3210b','#f4f4f2','#1034a6']],
  front:[T('NAI\nROBI.','Archivo Black',1.18,500,385),K('mark',.34,500,545)],back:[K('logo',1.25,500,360),T('1.2921° S   36.8219° E','Michroma',.2,500,530)]},
 {g:'tote',name:'Soko Tote',ways:[['Canvas','#e2d5b8','#e2d5b8','#1034a6','#e3210b'],['Egyptian blue','#1034a6','#1034a6','#f4f4f2','#ff5a45'],['Scarlet','#e3210b','#e3210b','#f4f4f2','#f4f4f2']],
  front:[T('Soko','Pirata One',1.9,500,545),K('barcode',.95,500,725)],back:[K('stamp',2,500,610,{c:'@2'})]}
];
const N=DROP.length;DROP.forEach(d=>d.way=0);
const designOf=d=>{const w=d.ways[d.way],m={'@0':w[1],'@1':w[3],'@2':w[4]},f=a=>a.map(l=>({...l,c:m[l.c]||l.c,c2:m[l.c2]||l.c2}));return{g:d.g,body:w[1],trim:w[2],worn:d.worn,wash:d.wash,sides:{front:f(d.front),back:f(d.back)}}};

/* ---------- the rack: swipe through, one piece at a time ---------- */
const stage=$('stage'),rack=$('rack'),HD=54;
// the last hanger is an empty tee: design your own
const BLANK={g:'tee',body:'#f4f4f2',trim:'#f4f4f2',sides:{front:[],back:[]}};
const invite={...BLANK,sides:{front:[{t:'text',text:'YOUR\nDESIGN\nHERE',font:'Anton',s:1.02,x:500,y:470,r:0,c:'#b9c6d1',c2:'#b9c6d1'}],back:[]}};
const M=N+1,slides=[...Array(M)].map((_,i)=>{const el=document.createElement('button');el.className='slide';el.tabIndex=-1;el.setAttribute('aria-label',i<N?DROP[i].name:'Design your own');el.innerHTML='<span class="hung"><img class="shade" alt="" draggable="false"><canvas></canvas></span>';rack.append(el);return{el,h:el.firstChild,sh:el.querySelector('img'),cv:el.querySelector('canvas'),back:false,key:''}});
const look=i=>i<N?designOf(DROP[i]):invite;
let cur=0,W=0,H=0,GW=0,GH=0;
function size(){
 const w=stage.clientWidth,h=stage.clientHeight;if(w==W&&h==H)return;W=w;H=h;
 const room=H-HD-(W<700?172:176);GW=Math.min(room*FRAME.w/FRAME.h,W<700?W*1.02:760);GH=GW*FRAME.h/FRAME.w;const step=GW*(W<700?.82:.93),lead=Math.max(0,room-GH)*.42;
 rack.style.paddingTop=HD+lead+'px';rack.style.setProperty('--gw',GW+'px');rack.style.setProperty('--gh',GH+'px');rack.style.setProperty('--sw',step+'px');rack.style.setProperty('--pad',(W-step)/2+'px');
 $('pole').style.top=HD+lead+GH*(19/FRAME.h)+'px';$('cap').style.top=HD+lead+GH+4+'px';
 rack.scrollLeft=slides[cur].el.offsetLeft-(W-slides[cur].el.offsetWidth)/2;slides.forEach(s=>s.key='');paintAll();motion();
}
function paint(i){const s=slides[i],d=look(i),side=s.back?'back':'front',G=getShot();if(!GW)return;const q=Math.min(devicePixelRatio||1,2.2),w=Math.round(Math.min(GW*q,1144)),h=Math.round(w*FRAME.h/FRAME.w);
 if(!G.has(d.g,side)){G.ready(d.g,side).catch(()=>{setTimeout(()=>paint(i),4000)});return}
 const key=[i<N?DROP[i].way:0,side,w,artStamp].join();if(s.key==key)return;s.key=key;
 const z=w/FRAME.w;s.cv.width=w;s.cv.height=h;s.cv.getContext('2d').drawImage(G.draw(d,side,w,h,{s:z,x:-FRAME.x*z,y:-FRAME.y*z},0,true),0,0);
 const src=`photos/${d.g}-${s.back?'b':'f'}-w.webp`;if(!s.sh.src.endsWith(src))s.sh.src=src;s.el.classList.add('in')}
// nearest pieces first, so the first screen shows quickly on mobile data
let artStamp=0,q0=0;const paintAll=()=>{clearTimeout(q0);const o=slides.map((_,i)=>i).sort((a,b)=>Math.abs(a-cur)-Math.abs(b-cur)).filter(i=>Math.abs(i-cur)<(W<700?3:4));const next=()=>{const i=o.shift();if(i===undefined)return;paint(i);q0=setTimeout(next,16)};next()};
let lt=0;const later=()=>{artStamp++;clearTimeout(lt);lt=setTimeout(()=>{paintAll();redrawAll()},30)};
// gentle swing while the rack moves
let lastX=0,ang=0,vel=0,mf=0;
function motion(){if(!mf)mf=requestAnimationFrame(frame)}
function frame(){mf=0;const x=rack.scrollLeft,dx=x-lastX;lastX=x;if(!still){vel+=(-ang*.055-vel*.13)+Math.max(-40,Math.min(40,dx))*.010;ang+=vel}
 const mid=x+W/2;let best=0,bd=1e9;slides.forEach((s,i)=>{const c=s.el.offsetLeft+s.el.offsetWidth/2,t=(c-mid)/s.el.offsetWidth,a=Math.min(1,Math.abs(t));if(Math.abs(c-mid)<bd){bd=Math.abs(c-mid);best=i}if(Math.abs(t)<4)s.h.style.transform=`rotate(${(ang*(1+(i%3)*.18)).toFixed(3)}deg) scale(${(1-a*.1).toFixed(4)})`;s.el.style.zIndex=20-Math.round(Math.abs(t)*2)});
 if(best!=cur){const o=slides[cur];cur=best;if(o.back){o.back=false}ui();paintAll()}
 if(Math.abs(dx)>.2||Math.abs(vel)>.004||Math.abs(ang)>.02)motion()}
rack.addEventListener('scroll',motion,{passive:true});
const to=(i,smooth=true)=>{i=Math.max(0,Math.min(M-1,i));const e=slides[i].el;rack.scrollTo({left:e.offsetLeft-(W-e.offsetWidth)/2,behavior:smooth&&!still?'smooth':'auto'})};
function flip(){const s=slides[cur],i=cur;if(i>=N)return;const G=getShot(),side=s.back?'front':'back';const run=()=>{if(cur!=i)return;s.cv.style.transition='transform .16s ease-in';s.cv.style.transform='scaleX(.02)';setTimeout(()=>{s.back=!s.back;paint(i);ui();s.cv.style.transition='transform .2s ease-out';s.cv.style.transform=''},still?0:160)};G.has(DROP[i].g,side)?run():G.ready(DROP[i].g,side).then(run,()=>toast('Could not load the photo. Check your connection.'))}
let shown='';
function ui(){
 const own=cur>=N,d=DROP[cur],s=slides[cur],key=[cur,d?.way,s.back,d&&CONFIG.garments[d.g].price].join();if(key==shown)return;shown=key;$('prev').disabled=cur==0;$('next').disabled=cur==M-1;
 $('cap').innerHTML=own?`<h1>Design your own</h1><p>Your words, your logo, any piece, any colour.</p><div class="row"><button class="btn" data-a="blank">Start designing</button></div>`
  :`<h1>${esc(d.name)}</h1><p class="sub"><b>${ksh(CONFIG.garments[d.g].price)}</b><span class="dots">${d.ways.map((w,n)=>`<button data-w="${n}" aria-pressed="${n==d.way}" aria-label="${esc(w[0])}"><i style="background:linear-gradient(135deg,${w[1]} 50%,${w[2]} 50%)"></i></button>`).join('')}</span></p><div class="row"><button class="btn" data-a="buy">Pick your size</button><button class="btn w" data-a="custom">Customise</button><button class="btn o" data-a="flip">${s.back?'See front':'See back'}</button></div><p class="n">${cur+1} of ${M}</p>`;
}
$('prev').onclick=()=>to(cur-1);$('next').onclick=()=>to(cur+1);
$('cap').onclick=e=>{const b=e.target.closest('button'),a=b?.dataset.a,d=DROP[cur];if(!b)return;
 if(b.dataset.w){d.way=+b.dataset.w;paint(cur);ui()}
 if(a=='flip')flip();
 if(a=='blank')studio(BLANK,'My design');
 if(a=='custom')studio(designOf(d),'My '+d.name);
 if(a=='buy')sizes({name:d.name,colour:d.ways[d.way][0],design:designOf(d),custom:false})};
// a tap on the piece in front turns it round, a tap on a neighbour brings it forward
let drag=null;rack.addEventListener('click',e=>{const i=slides.findIndex(s=>s.el.contains(e.target));if(i<0||drag?.moved)return;i!=cur?to(i):i<N?flip():studio(BLANK,'My design')});
// mouse users can drag the rack or use the wheel
rack.addEventListener('pointerdown',e=>{drag=e.pointerType=='mouse'&&e.button==0?{x:e.clientX,s:rack.scrollLeft,on:1}:null});
addEventListener('pointermove',e=>{if(!drag?.on)return;const d=e.clientX-drag.x;if(Math.abs(d)>6){drag.moved=true;rack.style.scrollSnapType='none';rack.scrollLeft=drag.s-d}});
addEventListener('pointerup',e=>{if(!drag?.on)return;drag.on=0;if(drag.moved){const d=e.clientX-drag.x;to(Math.abs(d)>50&&cur==slides.findIndex(s=>Math.abs(s.el.offsetLeft-(W-s.el.offsetWidth)/2-drag.s)<4)?cur-Math.sign(d):cur);setTimeout(()=>{rack.style.scrollSnapType='';drag=null},420)}});
let wl=0;stage.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;e.preventDefault();if(Date.now()-wl<380||Math.abs(e.deltaY)<8)return;wl=Date.now();to(cur+Math.sign(e.deltaY))},{passive:false});
addEventListener('keydown',e=>{if($('dlg').open||!$('studio').hidden||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(e.key=='ArrowLeft'){e.preventDefault();to(cur-1)}if(e.key=='ArrowRight'){e.preventDefault();to(cur+1)}});

/* ---------- studio ---------- */
const CL=['#1034a6','#6b8ba4','#e3210b','#f4f4f2','#e9e2d3','#1d1e22','#8b8e95','#1a2550','#a9bccb','#5c1029','#e8641b','#f7c916','#0c6b38','#f3a6c8'];
const PHR=['NAIROBI','254','EASTLANDO','WESTY','RONGAI','FORM NI GANI','MTAANI','SHAMBA LA MAWE','TUKO PAMOJA'];
let D=null,dName='',sd='front',sel=-1,tab='item',hist=[],hi=0,V={s:1,x:0,y:0},editId=null;
const cv=$('cv'),L=()=>D.sides[sd],ink=()=>lum(D.body)>.5?'#1d1e22':'#f4f4f2';
const TABS={item:'Item',text:'Text',art:'Graphics',logo:'Your logo'};
function studio(d,name,id=null){D=clone(d);dName=name;editId=id;sd='front';sel=-1;tab=D.sides.front.length?'item':'item';hist=[JSON.stringify(D)];hi=0;$('studio').hidden=false;fit();panel()}
const push=()=>{const j=JSON.stringify(D);if(j==hist[hi])return;hist=hist.slice(0,hi+1);hist.push(j);if(hist.length>60)hist.shift();hi=hist.length-1;bar()};
const jump=n=>{hi+=n;D=JSON.parse(hist[hi]);sel=-1;draw();panel()};
$('undo').onclick=()=>jump(-1);$('redo').onclick=()=>jump(1);
const unit=()=>CONFIG.garments[D.g].price+CONFIG.customFee;
const bar=()=>{$('undo').disabled=hi<1;$('redo').disabled=hi>=hist.length-1;$('sPrice').textContent=ksh(unit());$('side').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.side==sd))};
function fit(){const r=$('cvw').getBoundingClientRect(),q=Math.min(devicePixelRatio||1,2);cv.width=r.width*q;cv.height=r.height*q;
 const h=r.height-58,s=Math.min(r.width/900,h/900);V={s,x:(r.width-LW*s)/2,y:4+(h-900*s)/2-(D.g=='tote'?100:D.g=='hoodie'?10:60)*s,q};draw()}
let dq=0;const draw=()=>{if(!dq)dq=requestAnimationFrame(()=>{dq=0;if(!D||$('studio').hidden)return;const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
 c.setTransform(1,0,0,1,0,0);c.drawImage(getShot().draw(D,sd,cv.width,cv.height,{s:V.s*V.q,x:V.x*V.q,y:V.y*V.q},0,true),0,0);c.setTransform(V.s*V.q,0,0,V.s*V.q,V.x*V.q,V.y*V.q);
 const a=areaOf(D.g,sd),u=1/V.s;c.setLineDash([8*u,7*u]);c.lineWidth=1.6*u;c.strokeStyle=lum(D.body)>.5?'rgba(18,19,23,.5)':'rgba(255,255,255,.55)';{c.beginPath();const e=(x,y)=>{const f=offset(D.g,sd=='back',x,y);c.lineTo(x+f[0],y+f[1])};for(let i=0;i<=8;i++)e(a[0]+a[2]*i/8,a[1]);for(let i=1;i<=8;i++)e(a[0]+a[2],a[1]+a[3]*i/8);for(let i=7;i>=0;i--)e(a[0]+a[2]*i/8,a[1]+a[3]);for(let i=7;i>0;i--)e(a[0],a[1]+a[3]*i/8);c.closePath();c.stroke()}c.setLineDash([]);
 const l=L()[sel];if(l){const[w,h]=box(l),x=w*l.s/2+8*u,y=h*l.s/2+8*u;const f=offset(D.g,sd=='back',l.x,l.y);c.save();c.translate(l.x+f[0],l.y+f[1]);c.rotate(l.r);c.lineWidth=2.2*u;c.strokeStyle='#1034a6';c.strokeRect(-x,-y,2*x,2*y);c.beginPath();c.arc(x,y,13*u,0,7);c.fillStyle='#1034a6';c.fill();c.strokeStyle='#fff';c.stroke();c.beginPath();c.arc(x,y,5*u,.6,5.4);c.stroke();c.restore()}
})};
const swatch=(k,cur)=>`<div class="sw">${CL.map(c=>`<button style="--c:${c}" data-c="${k}" data-v="${c}" aria-label="Colour ${c}" aria-pressed="${c==cur}"></button>`).join('')}</div>`;
const rng=(k,n,a,b,v)=>`<label><span class="lab">${n}</span><input type="range" id="r-${k}" data-r="${k}" min="${a}" max="${b}" value="${v}"></label>`;
const smax=l=>{const[w,h]=box(l),a=areaOf(D.g,sd);return Math.min(a[2]*1.5/w,a[3]*1.5/h)};
const common=l=>`<div class="two">${rng('s','Size',4,100,l.s/smax(l)*100)}${rng('r','Turn',-180,180,l.r*180/Math.PI)}</div><div class="lt"><button data-x="mid">Centre</button><button data-x="up">Bring forward</button><button data-x="flip">Flip</button><button data-x="dup">Duplicate</button><button data-x="other">Move to ${sd=='front'?'back':'front'}</button><button class="del" data-x="del">Delete</button></div>`;
function panel(){
 bar();const l=L()[sel];$('tabs').innerHTML=Object.entries(TABS).map(([k,n])=>`<button role="tab" data-t="${k}" aria-selected="${k==tab}">${n}</button>`).join('');
 let h='';
 if(tab=='item')h=`<div><span class="lab">Piece</span><div class="chips">${Object.entries(CONFIG.garments).map(([k,g])=>`<button data-g="${k}" aria-pressed="${k==D.g}">${esc(g.name)}</button>`).join('')}</div></div><div><span class="lab">Main colour</span>${swatch('body',D.body)}</div><div><span class="lab">${D.g=='varsity'?'Sleeves and trim':D.g=='tote'?'Handles':D.g=='hoodie'?'Cords':'Collar'}</span>${swatch('trim',D.trim)}</div><div><span class="lab">Finish</span><div class="chips"><button data-fin="worn" aria-pressed="${!!D.worn}">Vintage print</button><button data-fin="wash" aria-pressed="${!!D.wash}">Acid wash</button></div></div>`;
 if(tab=='text')h=l&&l.t=='text'?`<label><span class="lab">Your words</span><textarea id="tx" rows="2" maxlength="80">${esc(l.text)}</textarea></label><div><span class="lab">Style</span><div class="chips">${Object.entries(FONTS).map(([f,n])=>`<button data-f="${f}" aria-pressed="${f==l.font}" style="font-family:'${f}'">${n}</button>`).join('')}</div></div><div><span class="lab">Colour</span>${swatch('c',l.c)}</div><div class="lt"><button data-x="out">${l.out?'Remove outline':'Add outline'}</button><button data-x="new">Add more text</button></div>${l.out?`<div><span class="lab">Outline colour</span>${swatch('c2',l.c2)}</div>`:''}${l.text.includes('\n')?'':rng('curve','Curve',-100,100,l.curve||0)}${common(l)}`
  :`<button class="btn" data-x="new">Add your own words</button><div><span class="lab">Or start with one of these</span><div class="chips">${PHR.map(p=>`<button data-p="${p}">${p}</button>`).join('')}</div></div>`;
 if(tab=='art')h=(l&&l.t=='art'?`<div><span class="lab">Main colour</span>${swatch('c',l.c)}</div><div><span class="lab">Second colour</span>${swatch('c2',l.c2)}</div>${common(l)}`:'')+`<div><span class="lab">${l&&l.t=='art'?'Add another graphic':'Tap to add'}</span><div class="gr">${Object.keys(ART).map(k=>`<button data-k="${k}" aria-label="${ART[k][0]}">${svgArt(k)}</button>`).join('')}</div></div>`;
 if(tab=='logo')h=(l&&l.t=='img'?`${common(l)}<div class="lt"><button data-x="white">Remove white background</button></div>`:'')+`<button class="btn" data-x="up-img">${l&&l.t=='img'?'Add another picture':'Upload a logo or picture'}</button><p class="note">PNG or JPG, the bigger and sharper the better for printing. Only use artwork that is yours or that you have permission to print.</p>`;
 $('pb').innerHTML=h;
}
const mid=()=>{const a=areaOf(D.g,sd);return[a[0]+a[2]/2,a[1]+a[3]*.42]};
function add(l,w=.72){const[x,y]=mid();l={x,y,r:0,s:1,...l};const b=box(l),a=areaOf(D.g,sd);l.s=Math.min(a[2]*w/b[0],a[3]*.6/b[1]);L().push(l);sel=L().length-1;tab={text:'text',art:'art',img:'logo'}[l.t];push();draw();panel()}
const addText=t=>add({t:'text',text:t,font:'Archivo Black',c:ink(),c2:'#e3210b'},.8);
function clampAll(g0,g1){for(const s of['front','back']){const a=areaOf(g0,s),b=areaOf(g1,s),k=Math.min(b[2]/a[2],b[3]/a[3]);for(const l of D.sides[s]){l.x=b[0]+b[2]/2+(l.x-a[0]-a[2]/2)*k;l.y=b[1]+b[3]/2+(l.y-a[1]-a[3]/2)*k;l.s*=k}}}
$('tabs').onclick=e=>{const t=e.target.dataset.t;if(!t)return;tab=t;const l=L()[sel];if(l&&{text:'text',art:'art',img:'logo'}[l.t]!=t)sel=-1;$('pb').scrollTop=0;draw();panel()};
$('pb').onclick=e=>{const b=e.target.closest('button');if(!b)return;const q=b.dataset,l=L()[sel];
 if(q.g){clampAll(D.g,q.g);D.g=q.g;fit()}
 else if(q.c){if(q.c=='body'){if(D.trim==D.body)D.trim=q.v;D.body=q.v}else if(q.c=='trim')D.trim=q.v;else l[q.c]=q.v}
 else if(q.fin)D[q.fin]=D[q.fin]?0:1;
 else if(q.f)l.font=q.f;else if(q.p)return addText(q.p);
 else if(q.k)return add({t:'art',k:q.k,c:ink(),c2:lum(D.body)>.5?'#f4f4f2':'#1d1e22'},.6);
 else if(q.x=='new'){addText('KLADI');$('tx').focus();$('tx').select();return}
 else if(q.x=='up-img')return $('file').click();
 else if(q.x=='white')return dropWhite(l);
 else if(q.x=='out')l.out=l.out?0:1;else if(q.x=='flip')l.flip=!l.flip;
 else if(q.x=='mid')l.x=mid()[0];
 else if(q.x=='up'){const a=L();if(sel<a.length-1){[a[sel],a[sel+1]]=[a[sel+1],a[sel]];sel++}else toast('Already on top')}
 else if(q.x=='dup'){L().push({...clone(l),x:l.x+24,y:l.y+24});sel=L().length-1}
 else if(q.x=='other'){L().splice(sel,1);sd=sd=='front'?'back':'front';L().push(l);sel=L().length-1}
 else if(q.x=='del'){L().splice(sel,1);sel=-1}else return;
 const sc=$('pb').scrollTop;push();draw();panel();$('pb').scrollTop=sc};
$('pb').oninput=e=>{const l=L()[sel],k=e.target.dataset.r,v=+e.target.value;if(!l)return;if(e.target.id=='tx')l.text=e.target.value;if(k=='s')l.s=v/100*smax(l);if(k=='r')l.r=v*Math.PI/180;if(k=='curve')l.curve=Math.abs(v)<6?0:v;draw()};
$('pb').onchange=()=>push();
$('side').onclick=e=>{const s=e.target.dataset.side;if(s){sd=s;sel=-1;draw();panel()}};
$('sBack').onclick=()=>{if(hi>0&&!$('sBack').dataset.ok){$('sBack').dataset.ok=1;$('sBack').textContent='Discard design?';setTimeout(()=>{delete $('sBack').dataset.ok;$('sBack').textContent='Close'},2800);return}shut()};
const shut=()=>{$('studio').hidden=true;delete $('sBack').dataset.ok;$('sBack').textContent='Close'};
$('sAdd').onclick=()=>{if(!D.sides.front.length&&!D.sides.back.length)return toast('Add some text, a graphic or your logo first');sizes({name:dName,colour:'Custom',design:clone(D),custom:true},editId)};
// canvas gestures: one finger moves, two fingers resize and turn, handle does both
const pts=new Map;let gs=null;const loc=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-V.x)/V.s,(e.clientY-r.top-V.y)/V.s]};
const inL=(l,p)=>{const f=offset(D.g,sd=='back',l.x,l.y),dx=p[0]-l.x-f[0],dy=p[1]-l.y-f[1],c=Math.cos(-l.r),s=Math.sin(-l.r);return[dx*c-dy*s,dx*s+dy*c]};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const p=loc(e);pts.set(e.pointerId,p);const u=1/V.s;let l=L()[sel];
 if(pts.size==2&&l){const[a,b]=[...pts.values()];gs={m:'two',d:Math.hypot(a[0]-b[0],a[1]-b[1]),a:Math.atan2(b[1]-a[1],b[0]-a[0]),s:l.s,r:l.r};return}
 if(l){const q=inL(l,p),[w,h]=box(l);if(Math.hypot(q[0]-w*l.s/2-8*u,q[1]-h*l.s/2-8*u)<26*u){gs={m:'h',d:Math.hypot(p[0]-l.x,p[1]-l.y),a:Math.atan2(p[1]-l.y,p[0]-l.x),s:l.s,r:l.r};return}}
 const old=sel;sel=-1;for(let i=L().length-1;i>=0;i--){const k=L()[i],q=inL(k,p),[w,h]=box(k);if(Math.abs(q[0])<Math.max(w*k.s/2,20*u)&&Math.abs(q[1])<Math.max(h*k.s/2,20*u)){sel=i;break}}
 l=L()[sel];gs=l?{m:'mv',p,x:l.x,y:l.y}:null;if(l)tab={text:'text',art:'art',img:'logo'}[l.t];if(sel!=old)panel();draw()};
cv.onpointermove=e=>{if(!pts.has(e.pointerId))return;const p=loc(e);pts.set(e.pointerId,p);const l=L()[sel];if(!l||!gs)return;
 const set=(d,a)=>{l.s=Math.max(.05,Math.min(smax(l),gs.s*d/gs.d));let r=gs.r+a-gs.a;r=Math.atan2(Math.sin(r),Math.cos(r));for(const k of[0,Math.PI/2,-Math.PI/2,Math.PI,-Math.PI])if(Math.abs(r-k)<.06)r=k;l.r=r};
 if(gs.m=='two'&&pts.size==2){const[a,b]=[...pts.values()];set(Math.hypot(a[0]-b[0],a[1]-b[1]),Math.atan2(b[1]-a[1],b[0]-a[0]))}
 else if(gs.m=='h')set(Math.hypot(p[0]-l.x,p[1]-l.y),Math.atan2(p[1]-l.y,p[0]-l.x));
 else if(gs.m=='mv'){const a=areaOf(D.g,sd);l.x=Math.max(a[0],Math.min(a[0]+a[2],gs.x+p[0]-gs.p[0]));l.y=Math.max(a[1],Math.min(a[1]+a[3],gs.y+p[1]-gs.p[1]));const m=a[0]+a[2]/2;if(Math.abs(l.x-m)<9)l.x=m}
 draw()};
cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);if(gs){gs=null;push();if(L()[sel])panel()}};
const newId=()=>'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
$('file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f),i=new Image;
 i.onerror=()=>toast('That file could not be opened. Try a PNG or JPG.');
 i.onload=()=>{const k=Math.min(1,1600/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);
  const id=newId();IMGS[id]=c.toDataURL(f.type=='image/jpeg'?'image/jpeg':'image/png',.9);imgOf(id);add({t:'img',id,ar:c.width/c.height});if(Math.max(i.width,i.height)<600)toast('This picture is small and may print blurry')};i.src=u};
function dropWhite(l){const i=imgOf(l.id);if(!i?.ok)return;const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height),a=d.data;
 for(let p=0;p<a.length;p+=4){const m=Math.min(a[p],a[p+1],a[p+2]);if(m>225)a[p+3]=Math.min(a[p+3],Math.max(0,(250-m)*10))}
 x.putImageData(d,0,0);const id=newId();IMGS[id]=c.toDataURL('image/png');l.id=id;imgOf(id);push();draw();toast('White removed. Undo if it looks wrong.')}

/* ---------- bag ---------- */
let bag=[],who={name:'',phone:'',area:'',del:0};
try{const s=JSON.parse(localStorage.kladi2||'{}');bag=s.bag||[];Object.assign(who,s.who);Object.assign(IMGS,s.img)}catch(e){}
const save=()=>{const used={};bag.forEach(b=>['front','back'].forEach(s=>b.design.sides[s].forEach(l=>{if(l.id&&!l.id.startsWith('kladi-'))used[l.id]=IMGS[l.id]})));try{localStorage.kladi2=JSON.stringify({bag,who,img:used})}catch(e){try{localStorage.kladi2=JSON.stringify({bag:bag.filter(b=>!JSON.stringify(b.design).includes('"img"')),who})}catch(e){}}
 $('cnt').textContent=bag.reduce((a,b)=>a+qty(b),0)};
const qty=b=>Object.values(b.sizes).reduce((a,c)=>a+c,0), each=b=>CONFIG.garments[b.design.g].price+(b.custom?CONFIG.customFee:0);
const off=n=>CONFIG.bulk.reduce((a,[q,p])=>n>=q?p:a,0);
const sums=()=>{const n=bag.reduce((a,b)=>a+qty(b),0),sub=bag.reduce((a,b)=>a+qty(b)*each(b),0),pc=off(n),cut=Math.round(sub*pc/100),del=(CONFIG.delivery[who.del]||CONFIG.delivery[0])[1];return{n,sub,pc,cut,del,total:sub-cut+del}};
const sheet=h=>{$('sheet').innerHTML=h;if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0};
const hd=t=>`<div class="hd"><h2>${esc(t)}</h2><button data-s="x" style="font-weight:700">Close</button></div>`;
const sample=()=>CONFIG.samplePrices?'<p class="note">Sample prices for now.</p>':'';
let pend=null;
function sizes(item,id=null){const g=CONFIG.garments[item.design.g],old=bag.find(b=>b.id==id);pend={...item,id:id||newId(),sizes:{}};g.sizes.forEach(s=>pend.sizes[s]=old?.sizes[s]||0);if(!qty(pend))pend.sizes[g.sizes.includes('M')?'M':g.sizes[0]]=1;pickSheet()}
function pickSheet(){const n=qty(pend),pc=off(n);sheet(hd(pend.name)+`<p>${esc(CONFIG.garments[pend.design.g].name)}, ${ksh(each(pend))} each${pend.custom?' with your design printed':', in '+esc(low(pend.colour))}</p><div class="sz">${Object.entries(pend.sizes).map(([s,q])=>`<div><b>${esc(s)}</b><span class="st"><button data-s="-" data-z="${esc(s)}" aria-label="One less ${esc(s)}">−</button><output>${q}</output><button data-s="+" data-z="${esc(s)}" aria-label="One more ${esc(s)}">+</button></span></div>`).join('')}</div>${pc?`<p><b>${pc}% off</b> for ${n} pieces, taken off in the bag.</p>`:`<p class="note">Order ${CONFIG.bulk[0][0]} or more pieces and get ${CONFIG.bulk[0][1]}% off.</p>`}<button class="btn" data-s="add" ${n?'':'disabled style="opacity:.4"'}>Add ${n} to bag, ${ksh(n*each(pend))}</button>${sample()}`)}
function bagSheet(){
 if(!bag.length)return sheet(hd('Your bag')+'<p>Nothing in here yet. Pick a piece off the rail or design your own.</p><button class="btn" data-s="x">Back to the rail</button>');
 const t=sums(),cust=bag.some(b=>b.custom);
 sheet(hd('Your bag')+bag.map((b,i)=>`<div class="it"><canvas data-i="${i}"></canvas><div><b>${esc(b.name)}</b><br>${esc(CONFIG.garments[b.design.g].name)}, ${esc(low(b.colour))}<br>${Object.entries(b.sizes).filter(x=>x[1]).map(([s,q])=>q+' × '+esc(s)).join(', ')}<br><b>${ksh(qty(b)*each(b))}</b><br><button class="lk" data-s="edit" data-i="${i}">${b.custom?'Edit design':'Change sizes'}</button><button class="lk" data-s="rm" data-i="${i}">Remove</button></div></div>`).join('')+
 `<label><span class="lab">Your name</span><input type="text" id="wn" maxlength="80" autocomplete="name" value="${esc(who.name)}"></label><label><span class="lab">Phone number</span><input type="text" inputmode="tel" id="wp" autocomplete="tel" maxlength="20" placeholder="07…" value="${esc(who.phone)}"></label><label><span class="lab">Area or town</span><input type="text" id="wa" maxlength="120" value="${esc(who.area)}"></label><label><span class="lab">Delivery</span><select id="wd">${CONFIG.delivery.map(([n,p],i)=>`<option value="${i}" ${i==who.del?'selected':''}>${esc(n)}, ${p?ksh(p):'free'}</option>`).join('')}</select></label><div class="tot" id="tot"></div>`+
 `<p id="oerr" role="alert" style="color:#a80c27;font-weight:700" hidden></p><div style="display:grid;gap:10px"><button class="btn" data-s="order">Place order</button><button class="btn l" data-s="pics">Get pictures of your order</button></div><p class="note">We keep your name, phone number, area and design so we can make and deliver your order.</p>${sample()}`);
 $('sheet').querySelectorAll('canvas').forEach(c=>{const b=bag[c.dataset.i];picture(c,b.design,b.design.sides.front.length?'front':'back',240)});tot();
}
function tot(){const t=sums(),r=(a,b,c='')=>`<div class="${c}"><span>${a}</span><span>${b}</span></div>`;$('tot').innerHTML=r(t.n+(t.n==1?' piece':' pieces'),ksh(t.sub))+(t.cut?r(`Bulk discount ${t.pc}%`,'−'+ksh(t.cut)):'')+r('Delivery',t.del?ksh(t.del):'Free')+r('Total',ksh(t.total),'big');}
const waLink=t=>`https://wa.me/${CONFIG.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(t)}`;
function msg(no){const t=sums();return[no?`Hi Kladi, I just placed order ${no}:`:`Hi Kladi, I'd like to order:`,'',...bag.map((b,i)=>`${i+1}. ${b.name} (${CONFIG.garments[b.design.g].name}, ${low(b.colour)})\n   Sizes: ${Object.entries(b.sizes).filter(x=>x[1]).map(([s,q])=>q+' x '+s).join(', ')}\n   ${ksh(qty(b)*each(b))}`+(b.custom?no?'\n   Custom design, saved with the order':'\n   Custom design, pictures to follow':'')),'',t.cut?`Bulk discount ${t.pc}%: -${ksh(t.cut)}`:'',`Delivery: ${CONFIG.delivery[who.del][0]}, ${t.del?ksh(t.del):'free'}`,`Total: ${ksh(t.total)}`,'',who.name&&'Name: '+who.name,who.phone&&'Phone: '+who.phone,who.area&&'Area: '+who.area].filter((x,i,a)=>x||a[i-1]).join('\n').trim()}
/* ---------- saving an order (Firestore, no sign-in needed) ---------- */
const FB=CONFIG.firebase,DB=`projects/${FB.projectId}/databases/(default)/documents`;
const val=v=>typeof v=='string'?{stringValue:v}:Number.isInteger(v)?{integerValue:String(v)}:typeof v=='number'?{doubleValue:v}:typeof v=='boolean'?{booleanValue:v}:Array.isArray(v)?{arrayValue:{values:v.map(val)}}:{mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,val(x)]))}};
const orderNo=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',b=crypto.getRandomValues(new Uint8Array(8));return'KL-'+[...b].map(x=>a[x%32]).join('')};
async function shrink(id){ // keep each uploaded picture under the 1 MB record limit
 let d=IMGS[id];const i=imgOf(id);if(!i.ok)await new Promise(r=>{i.addEventListener('load',r);i.addEventListener('error',r)});
 for(let k=1;d.length>880000&&k>.1;k*=.8){const c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);d=c.toDataURL('image/webp',.9);if(d.length>880000&&k<.5)d=c.toDataURL('image/webp',.7)}
 return d}
let sending=null;
async function sendOrder(){
 const t=sums();sending=sending||orderNo(); // the same number is reused if a send is retried
 const no=sending,items=bag.map(b=>({name:b.name.slice(0,80),colour:b.colour.slice(0,40),custom:!!b.custom,garment:b.design.g,sizes:b.sizes,each:each(b),design:JSON.stringify(b.design)}));
 const f={no,name:who.name.trim(),phone:who.phone.trim(),area:who.area.trim(),delivery:CONFIG.delivery[who.del][0],deliveryFee:t.del,pieces:t.n,subtotal:t.sub,discount:t.cut,total:t.total,status:'new',items};
 const ids=new Set;bag.forEach(b=>['front','back'].forEach(s=>b.design.sides[s].forEach(l=>l.id&&!l.id.startsWith('kladi-')&&ids.add(l.id))));
 const w=[{update:{name:`${DB}/orders/${no}`,fields:val(f).mapValue.fields},updateTransforms:[{fieldPath:'created',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}];
 for(const id of ids)w.push({update:{name:`${DB}/orders/${no}/pictures/${id}`,fields:{data:{stringValue:await shrink(id)}}},currentDocument:{exists:false}});
 const c=new AbortController,x=setTimeout(()=>c.abort(),45000);
 try{const r=await fetch(`https://firestore.googleapis.com/v1/${DB}:commit?key=${FB.apiKey}`,{method:'POST',body:JSON.stringify({writes:w}),signal:c.signal});
  if(!r.ok&&r.status!=409)throw Error((await r.json().catch(()=>({})))?.error?.message||r.status)} // 409: an earlier try did arrive
 finally{clearTimeout(x)}
 return no}
async function placeOrder(btn){
 const err=t=>{const e=$('oerr');e.textContent=t;e.hidden=!t},p=who.phone.replace(/[^\d]/g,'');
 if(!who.name.trim()){err('Add your name so we know who the order is for.');return $('wn').focus()}
 if(p.length<9||p.length>15){err('Add a phone number we can reach you on.');return $('wp').focus()}
 if(!who.area.trim()){err('Add your area or town.');return $('wa').focus()}
 if(bag.length>20)return err('Please split this into orders of up to 20 different pieces.');
 err('');btn.disabled=true;btn.textContent='Sending your order…';
 try{const no=await sendOrder(),m=msg(no);sending=null;ready=null;bag=[];save();
  sheet(hd('Order received')+`<p>Your order number is <b>${no}</b>. ${CONFIG.whatsapp?'Send it on WhatsApp too, so we can confirm it faster.':'We will contact you on '+esc(who.phone)+' to confirm it.'}</p>${CONFIG.till?`<p>Pay by M-Pesa to till <b>${esc(CONFIG.till)}</b> once we confirm.</p>`:''}${CONFIG.whatsapp?`<a class="btn" target="_blank" rel="noopener" href="${waLink(m)}">Send on WhatsApp</a>`:''}<button class="btn l" data-s="x">Back to the rail</button>`)}
 catch(e){console.warn('Order not saved',e);btn.disabled=false;btn.textContent='Try again';err('Your order did not go through. Check your connection and try again.')}
}
const blob=c=>new Promise(r=>c.toBlob(r,'image/png'));
async function pictures(){
 const fs=[];for(const b of bag)await photosFor(b.design);for(const[i,b]of bag.entries()){
  const c=document.createElement('canvas');c.width=1600;c.height=1000;const x=c.getContext('2d');x.fillStyle='#c9d6e0';x.fillRect(0,0,1600,1000);
  for(const[n,s]of['front','back'].entries()){const k=document.createElement('canvas');picture(k,b.design,s,820);x.drawImage(k,n*800-10,20)}
  const nm=`kladi-${i+1}-${b.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}`;fs.push(new File([await blob(c)],nm+'.png',{type:'image/png'}));
  if(b.custom)for(const s of['front','back'])if(b.design.sides[s].length){const a=areaOf(b.design.g,s),z=3000/Math.max(a[2],a[3]),k=document.createElement('canvas');k.width=a[2]*z;k.height=a[3]*z;const y=k.getContext('2d');y.scale(z,z);y.translate(-a[0],-a[1]);artwork(y,b.design,s,z);fs.push(new File([await blob(k)],`${nm}-print-${s}.png`,{type:'image/png'}))}
 }
 return fs}
let ready=null;
async function pics(btn){
 if(!ready){btn.textContent='Preparing pictures…';ready=await pictures();btn.textContent=navigator.canShare?.({files:ready})?'Share pictures':'Save pictures';if(!navigator.canShare?.({files:ready}))return saveAll();return toast('Ready. Tap again to share.')}
 if(navigator.canShare?.({files:ready})){try{await navigator.share({files:ready,title:'Kladi order'})}catch(e){if(e.name!='AbortError')saveAll()}}else saveAll()}
function saveAll(){ready.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove()},i*350));toast(`Saving ${ready.length} picture${ready.length>1?'s':''}`)}
function crew(){sheet(hd('Crews, events and brands')+`<p>Kit out your crew, dance group, football team, campus event or business. Upload your logo, place it on any piece and mix sizes in one order.</p><div class="tier">${CONFIG.bulk.map(([q,p])=>`<div><b>${q}+ pieces</b><i style="width:${40+p*3}%">${p}% off</i></div>`).join('')}</div><div class="row" style="justify-content:start"><button class="btn" data-s="brand">Upload your logo</button><a class="btn l" target="_blank" rel="noopener" href="https://wa.me/${CONFIG.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent("Hi Kladi, I'd like a quote for branded clothing.")}">Ask on WhatsApp</a></div>${CONFIG.instagram?`<a class="lk" style="color:var(--wall)" target="_blank" rel="noopener" href="https://instagram.com/${encodeURIComponent(CONFIG.instagram)}">@${esc(CONFIG.instagram)} on Instagram</a>`:''}`)}
$('sheet').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const a=b.dataset.s,i=+b.dataset.i;
 if(a=='x')$('dlg').close();
 if(a=='+'||a=='-'){const z=b.dataset.z,y=$('dlg').scrollTop;pend.sizes[z]=Math.max(0,pend.sizes[z]+(a=='+'?1:-1));pickSheet();$('dlg').scrollTop=y;$('sheet').querySelector(`[data-s="${a}"][data-z="${z}"]`)?.focus()}
 if(a=='add'){const k=bag.findIndex(x=>x.id==pend.id);k<0?bag.push(pend):bag[k]=pend;ready=null;save();if(pend.custom)shut();bagSheet()}
 if(a=='rm'){bag.splice(i,1);ready=null;save();bagSheet()}
 if(a=='edit'){const x=bag[i];if(x.custom){$('dlg').close();studio(x.design,x.name,x.id)}else sizes(x,x.id)}
 if(a=='pics')pics(b);
 if(a=='order')placeOrder(b);
 if(a=='brand'){$('dlg').close();studio({g:'tee',body:'#f4f4f2',trim:'#f4f4f2',sides:{front:[],back:[]}},'Our branded piece');tab='logo';panel()}};
$('sheet').oninput=e=>{const k={wn:'name',wp:'phone',wa:'area',wd:'del'}[e.target.id];if(!k)return;who[k]=k=='del'?+e.target.value:e.target.value;save();tot()};
$('dlg').onclick=e=>{if(e.target==$('dlg'))$('dlg').close()};
$('bBag').onclick=bagSheet;$('bCrew').onclick=crew;

/* ---------- start ---------- */
// live prices and contacts, set by the owner on the orders page
const useShop=d=>{KladiDesign.applyShop(d);shown='';ui();if(D)bar()};
const plain=v=>'stringValue'in v?v.stringValue:'integerValue'in v?+v.integerValue:'booleanValue'in v?v.booleanValue:'arrayValue'in v?(v.arrayValue.values||[]).map(plain):'mapValue'in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,plain(x)])):null;
const loadShop=()=>fetch(`https://firestore.googleapis.com/v1/${DB}/settings/shop?key=${FB.apiKey}`).then(r=>r.ok?r.json():null).then(j=>{if(!j)return;const d=plain({mapValue:{fields:j.fields||{}}});try{localStorage.kladiShop=JSON.stringify(d)}catch(e){}useShop(d)}).catch(()=>{});
if(CONFIG.logo){const i=new Image;i.alt='Kladi';i.src=CONFIG.logo;$('logo').replaceChildren(i);}
{const t=CONFIG.ticker.map(x=>`<span>${esc(x)}</span><i>/</i>`).join('');$('tick').innerHTML=t.repeat(8)}
function redrawAll(){draw();if($('dlg').open)$('sheet').querySelectorAll('canvas').forEach(c=>{const b=bag[c.dataset.i];if(b)picture(c,b.design,b.design.sides.front.length?'front':'back',240)})}
try{KladiDesign.applyShop(JSON.parse(localStorage.kladiShop||'null'))}catch(e){}
save();size();ui();loadShop();
new ResizeObserver(size).observe(stage);new ResizeObserver(()=>{if(D&&!$('studio').hidden)fit()}).observe($('cvw'));
Promise.all(Object.keys(FONTS).map(f=>document.fonts.load(`100px "${f}"`,'KLADI 254').catch(()=>0))).then(later);
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
