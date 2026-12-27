// Kladi Urban Wear app
'use strict';
{
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ksh=n=>'KSh '+Math.round(n).toLocaleString('en-KE'), clone=o=>JSON.parse(JSON.stringify(o));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const {Stage,Shot,offset}=KladiGL,LW=1000;    // garments are drawn on a 1000-unit pattern
const lum=h=>{const n=parseInt(h.slice(1),16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255};
let toastT;const toast=t=>{$('toast').textContent=t;$('toast').style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').style.opacity=0,2200)};

const P=s=>new Path2D(s);
/* ---------- printing onto the pattern ---------- */
const AREA={ // printable box [x, y, width, height], front then back
 tee:[[310,235,380,480],[300,205,400,520]],jersey:[[325,290,350,470],[315,190,370,590]],tank:[[330,355,340,430],[320,265,360,520]],
 hoodie:[[335,345,330,240],[300,260,400,480]],varsity:[[285,235,430,480],[300,215,400,530]],tote:[[290,420,420,380]]};
const noise=(()=>{let c;return()=>{if(c)return c;c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;
 for(let i=0;i<2600;i++){x.fillStyle=`rgba(0,0,0,${.25+r()*.75})`;const a=r()*512,b=r()*512,k=r()*r()*3.4+.4;x.beginPath();x.ellipse(a,b,k*(1+r()*2),k,r()*3,0,7);x.fill()}
 for(let i=0;i<46;i++){let a=r()*512,b=r()*512;x.strokeStyle=`rgba(0,0,0,${.5+r()*.5})`;x.lineWidth=.6+r()*1.3;x.beginPath();x.moveTo(a,b);for(let j=0;j<7;j++)x.lineTo(a+=r()*26-13,b+=r()*26-10);x.stroke()}return c}})();
const cloud=(()=>{let c;return()=>{if(c)return c;c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');let s=31;const r=()=>(s=s*16807%2147483647)/2147483647;
 for(let i=0;i<420;i++){const a=r()*512,b=r()*512,k=12+r()*70,g=x.createRadialGradient(a,b,0,a,b,k),v=r()<.55?'255,255,255':'0,0,0';g.addColorStop(0,`rgba(${v},${.05+r()*.16})`);g.addColorStop(1,`rgba(${v},0)`);x.fillStyle=g;for(const p of[0,512,-512])for(const q of[0,512,-512]){x.save();x.translate(p,q);x.fillRect(a-k,b-k,2*k,2*k);x.restore()}}return c}})();
let tmp=null;
function artwork(c,d,side,s){ // the design on its own, clipped to the printable box
 const A=areaOf(d.g,side);if(!d.sides[side].length)return;
 tmp=tmp||document.createElement('canvas');const w=Math.ceil(A[2]*s),h=Math.ceil(A[3]*s);tmp.width=w;tmp.height=h;const t=tmp.getContext('2d');t.scale(s,s);t.translate(-A[0],-A[1]);
 const small=l=>box(l)[1]*l.s<44||(l.t=='text'&&l.s<.4);for(const l of d.sides[side])if(!d.worn||!small(l))layer(t,l);
 if(d.worn){t.setTransform(1,0,0,1,0,0);t.globalCompositeOperation='destination-out';t.scale(s*.9,s*.9);t.fillStyle=t.createPattern(noise(),'repeat');t.fillRect(0,0,w/s*1.2,h/s*1.2);t.globalCompositeOperation='source-over';t.setTransform(s,0,0,s,-A[0]*s,-A[1]*s);for(const l of d.sides[side])if(small(l))layer(t,l)}
 c.drawImage(tmp,A[0],A[1],A[2],A[3]);
}
function paintArt(c,d,s){ // whole pattern: front on the left half, back on the right
 c.setTransform(s,0,0,s,0,0);const f=(p,col)=>{c.fillStyle=col;c.fill(new Path2D(p))};
 for(const side of['front','back']){
  c.save();if(side=='back')c.translate(1000,0);c.beginPath();c.rect(0,0,1000,1000);c.clip();c.fillStyle=d.body;c.fillRect(0,0,1000,1000);
  const both=fn=>{fn();c.save();c.translate(1000,0);c.scale(-1,1);fn();c.restore()};
  if(d.g=='varsity'){
   both(()=>{f('M722 150C704 280 718 400 800 464V1000H1000V150Z',d.trim);c.save();c.translate(846,832);c.rotate(-.193);c.fillStyle=d.body;c.fillRect(-60,-37,260,90);c.fillStyle=d.trim;c.fillRect(-60,-27,260,8);c.fillRect(-60,-9,260,8);c.restore()});
   c.fillStyle=d.trim;c.fillRect(201,822,598,9);c.fillRect(201,843,598,9)}
  if(d.g=='jersey')both(()=>{f('M766 380C700 520 735 700 672 900H800V380Z',d.trim);f('M905 440L745 535L760 565L930 470Z',d.trim);c.globalAlpha=.1;for(let i=0;i<9;i++)f(`M${500+i*22} 0h9V1000h-9Z`,'#fff');c.globalAlpha=1});
  if(d.wash){c.globalAlpha=.8;c.fillStyle=c.createPattern(cloud(),'repeat');c.fillRect(0,0,1000,1000);c.globalAlpha=1}
  artwork(c,d,side,s);c.restore();
 }
}
let shot=null;const getShot=()=>shot||(shot=new Shot(paintArt));
const VIEW=w=>({s:w/900,x:-w/18,y:w*.155}); // framing for pictures of a piece on its hanger
function picture(cv,d,side,w,bg){cv.width=w;cv.height=Math.round(w*1.17);const c=cv.getContext('2d');if(bg){c.fillStyle=bg;c.fillRect(0,0,cv.width,cv.height)}c.drawImage(getShot().draw(d,side,cv.width,cv.height,VIEW(w),2048,true),0,0)}

/* ---------- artwork ---------- */
const o=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`;
const ART={
 matatu:['Matatu',[0,'M8 62Q8 46 24 46L156 46Q170 46 177 60L193 104L193 144L8 144Z'],[1,'M18 58h28v28h-28zM52 58h28v28h-28zM86 58h28v28h-28zM120 58h34l14 28h-48z'],[1,'M8 100L120 100L150 116L8 116Z'],[0,'M28 36h108v7h-108z'],[1,o(48,144,23)+o(152,144,23)],[0,o(48,144,16)+o(152,144,16)],[1,o(48,144,6)+o(152,144,6)]],
 skyline:['Skyline',[0,'M4 176V120h20V92h22v84V70h8V58h20v12h8v106V104h8a24 14 0 0 1 8-14V50l-7-5v-9h42v9l-7 5v40a24 14 0 0 1 8 14V34l14-14 12 14v142V84h18v92V112h20v64z'],[1,'M56 80h6v6h-6zM68 80h6v6h-6zM56 98h6v6h-6zM68 98h6v6h-6zM56 116h6v6h-6zM68 116h6v6h-6zM100 60h22v5h-22zM100 74h22v5h-22zM100 88h22v5h-22zM144 54h6v80h-6zM30 104h10v5h-10zM30 118h10v5h-10z']],
 bolt:['Bolt',[0,'M116 6L36 112L90 112L74 194L166 78L108 78Z']],
 crown:['Crown',[0,'M20 56L62 98L100 30L138 98L180 56L162 164L38 164Z'],[1,'M42 140h116v9h-116z'+o(100,118,8)+o(66,122,6)+o(134,122,6)]],
 flame:['Flame',[0,'M104 6C112 52 164 74 164 128C164 168 136 192 100 192C64 192 36 168 36 128C36 98 56 84 60 58C76 68 82 82 82 96C100 76 110 44 104 6Z'],[1,'M102 98C108 122 132 128 132 152C132 170 118 180 100 180C82 180 68 170 68 152C68 138 78 132 80 120C88 126 90 132 90 138C98 128 103 114 102 98Z']],
 acacia:['Acacia',[0,'M94 188C98 150 96 130 60 98L70 92C88 106 96 114 101 126C106 110 118 100 140 88L148 95C116 114 106 136 110 188Z M6 88C12 62 44 58 58 60C72 34 128 32 144 54C172 52 192 68 194 86C160 98 128 88 100 92C70 98 36 98 6 88Z']],
 barcode:['Barcode',[0,'M14 40h7v104h-7zM25 40h3v104h-3zM32 40h9v104h-9zM46 40h3v104h-3zM53 40h5v104h-5zM63 40h10v104h-10zM78 40h3v104h-3zM86 40h6v104h-6zM97 40h3v104h-3zM104 40h9v104h-9zM118 40h3v104h-3zM125 40h6v104h-6zM137 40h3v104h-3zM145 40h9v104h-9zM159 40h4v104h-4zM167 40h7v104h-7zM180 40h5v104h-5zM14 152h26v8h-26zM52 152h40v8h-40zM104 152h40v8h-40zM156 152h29v8h-29z']],
 can:['Spray can',[0,'M62 70Q62 56 76 54H124Q138 56 138 70V188Q138 194 132 194H68Q62 194 62 188Z M84 30h32v18h-32z M8 20l66 16v6l-66 0zM8 48h58v5l-58 8z'],[1,'M62 92h76v58h-76z'],[0,'M104 98L82 124h16l-6 22 28-30h-17z']],
 globe:['Globe',[0,o(100,100,92)+o(100,100,84)],[0,'M96 10h8v180h-8zM12 96h176v8h-176z'],[0,'M100 10C40 50 40 150 100 190C160 150 160 50 100 10ZM100 20C150 56 150 144 100 180C50 144 50 56 100 20Z'],[0,'M30 46Q100 84 170 46L174 53Q100 93 26 53ZM30 154Q100 116 170 154L174 147Q100 107 26 147Z']],
 sparkle:['Sparkle',[0,'M100 4C106 72 128 94 196 100C128 106 106 128 100 196C94 128 72 106 4 100C72 94 94 72 100 4Z']],
 wire:['Barbed wire',[0,'M0 96Q50 82 100 96T200 96V103Q150 117 100 103T0 103Z'],[0,'M0 104Q50 118 100 104T200 104V97Q150 83 100 97T0 97Z'],[0,'M42 62L50 92L74 74L58 100L78 128L50 108L38 138L42 104L14 116L36 98L18 72L42 90ZM142 62L150 92L174 74L158 100L178 128L150 108L138 138L142 104L114 116L136 98L118 72L142 90Z']],
 star:['Star',[0,'M100 6L124 72L194 74L138 117L158 184L100 144L42 184L62 117L6 74L76 72Z']]
};
for(const k in ART)ART[k].slice(1).forEach(a=>a[2]=P(a[1]));
const areaOf=(g,side)=>AREA[g][side=='back'?1:0]||AREA[g][0];
const svgArt=k=>`<svg viewBox="0 0 200 200">${ART[k].slice(1).map(a=>`<path fill-rule="evenodd" fill="${a[0]?'#1f3cff':'#121317'}" d="${a[1]}"/>`).join('')}</svg>`;
const FONTS={'Archivo Black':'Heavy',Anton:'Tall','Pirata One':'Gothic','Sedgwick Ave Display':'Tag','Rubik Spray Paint':'Spray','Permanent Marker':'Marker','Rubik Glitch':'Glitch',Graduate:'Varsity',Michroma:'Tech'};
const IMGS={},IC={};
const imgOf=id=>{if(!IC[id]&&IMGS[id]){const i=new Image;i.onload=()=>{i.ok=1;redrawAll()};i.src=IMGS[id];IC[id]=i}return IC[id]};
const mc=document.createElement('canvas').getContext('2d');
function box(l){ // unscaled size of a layer
 if(l.t=='art')return[200,200];
 if(l.t=='img')return[200*l.ar,200];
 mc.font=`100px "${l.font}"`;const L=(l.text||' ').split('\n'),w=Math.max(...L.map(s=>mc.measureText(s).width),30);
 if(l.curve&&L.length==1)return[w,110+Math.abs(l.curve)/100*w*.36];
 return[w,L.length*98+14];
}
function layer(c,l){
 c.save();c.translate(l.x,l.y);c.rotate(l.r||0);c.scale(l.s*(l.flip?-1:1),l.s);
 if(l.t=='art'){c.translate(-100,-100);for(const a of ART[l.k].slice(1)){c.fillStyle=a[0]?l.c2:l.c;c.fill(a[2],'evenodd')}}
 else if(l.t=='img'){const i=imgOf(l.id);if(i&&i.ok)c.drawImage(i,-100*l.ar,-100,200*l.ar,200)}
 else{
  c.font=`100px "${l.font}"`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.fillStyle=l.c;c.strokeStyle=l.c2;c.lineWidth=13;
  const L=(l.text||' ').split('\n'),put=(s,x,y)=>{if(l.out)c.strokeText(s,x,y);c.fillText(s,x,y)};
  if(l.curve&&L.length==1){
   const s=L[0],w=c.measureText(s).width,ang=l.curve/100*2.4,R=w/ang,lift=(Math.abs(l.curve)/100*w*.18)*Math.sign(ang);let x=0;
   for(const pass of l.out?[0,1]:[1]){x=0;for(const ch of s){const cw=c.measureText(ch).width,a=(x+cw/2-w/2)/R;x+=cw;c.save();c.translate(R*Math.sin(a),R-R*Math.cos(a)-lift);c.rotate(a);pass?c.fillText(ch,0,6):c.strokeText(ch,0,6);c.restore()}}
  }else L.forEach((s,i)=>put(s,0,(i-(L.length-1)/2)*98+6));
 }
 c.restore();
}
/* ---------- the drop ---------- */
const T=(text,font,s,x,y,x2={})=>({t:'text',text,font,s,x,y,r:0,c:'@1',c2:'@2',...x2}), K=(k,s,x,y,x2={})=>({t:'art',k,s,x,y,r:0,c:'@1',c2:'@0',...x2});
// colourway: [name, cloth, trim, main ink, second ink]
const DROP=[
 {g:'tee',name:'Nai Robi Tee',worn:1,ways:[['Black','#1d1e22','#1d1e22','#f3f1ea','#8f939e'],['Bubblegum','#f3a6c8','#f3a6c8','#1d1e22','#ffffff'],['Sun','#f7c916','#f7c916','#1d1e22','#ffffff']],
  front:[T('NAI\nROBI.','Archivo Black',1.18,500,385),T('KLADI URBAN WEAR','Michroma',.2,500,530)],back:[T('Kladi','Pirata One',1.5,500,330),T('1.2921° S   36.8219° E','Michroma',.2,500,430)]},
 {g:'hoodie',name:'Eastlando Hoodie',ways:[['Bone','#e9e2d3','#e9e2d3','#1d1e22','#c4122f'],['Black','#1d1e22','#1d1e22','#f3f1ea','#c4122f'],['Red','#b5182f','#b5182f','#ffffff','#1d1e22']],
  front:[T('Eastlando','Pirata One',.92,500,455)],back:[T('Eastlando','Pirata One',1.12,500,320),T('BURUBURU\nUMOJA\nDONHOLM\nKAYOLE\nJERICHO','Anton',.72,500,560)]},
 {g:'varsity',name:'254 Varsity Jacket',ways:[['Black and cream','#1d1e22','#ece5d6','#ece5d6','#1f3cff'],['Wine and cream','#5c1029','#ece5d6','#ece5d6','#1d1e22'],['Forest and gold','#0e3b2b','#e2a920','#ece5d6','#1d1e22']],
  front:[T('K','Graduate',1.35,392,380,{out:1}),T('254','Graduate',.55,612,360)],back:[T('KLADI','Graduate',1.0,500,340,{curve:36,out:1}),K('matatu',1.25,500,520),T('NAIROBI','Graduate',.66,500,690)]},
 {g:'jersey',name:'Kladi FC Jersey',ways:[['Yellow and green','#f5c518','#0c6b38','#0c3b24','#ffffff'],['Cobalt and white','#1f3cff','#ffffff','#ffffff','#1d1e22'],['Red and black','#c4122f','#1d1e22','#ffffff','#1d1e22']],
  front:[T('KLADI','Archivo Black',.82,500,470),K('sparkle',.34,592,335),T('07','Graduate',.5,408,335)],back:[T('MTAANI','Archivo Black',.55,500,265),T('07','Graduate',2.5,500,485)]},
 {g:'tank',name:'Shamba la Mawe Tank',worn:1,wash:1,ways:[['Washed grey','#8b8e95','#8b8e95','#121317','#ffffff'],['Washed black','#26272b','#26272b','#f0eee8','#c4122f'],['Washed clay','#a4583c','#a4583c','#f7f0e2','#121317']],
  front:[T('Shamba\nla Mawe','Rubik Spray Paint',.78,500,500),K('wire',1.55,500,650)],back:[K('globe',1.5,500,470),T('NAIROBI','Michroma',.42,500,680)]},
 {g:'tee',name:'Mathree Tee',ways:[['White','#f4f4f2','#f4f4f2','#1d1e22','#e6321e'],['Black','#1d1e22','#1d1e22','#f3f1ea','#f7c916'],['Cobalt','#1f3cff','#1f3cff','#ffffff','#f7c916']],
  front:[T('CBD\nWESTY\nRONGAI\nUMOJA','Anton',.78,455,420),T('BEBA BEBA','Archivo Black',.3,622,420,{c:'@2',r:-Math.PI/2}),T('MATHREE CULTURE','Michroma',.17,455,620)],back:[K('matatu',1.7,500,400,{c:'@1',c2:'@0'}),T('SHUKISHA HAPO','Anton',.6,500,600,{c:'@2'})]},
 {g:'hoodie',name:'Never Sleeps Hoodie',ways:[['Black','#1d1e22','#1d1e22','#f3f1ea','#1f3cff'],['Lilac','#b9a7e6','#b9a7e6','#1d1e22','#ffffff'],['Grey','#a8abb1','#a8abb1','#1d1e22','#1f3cff']],
  front:[T('Kladi','Sedgwick Ave Display',1.05,500,460,{r:-.05})],back:[T('NAI\nNEVER\nSLEEPS','Archivo Black',.93,500,430),K('sparkle',.55,640,650,{c:'@2'}),T('KLADI NIGHT SHIFT','Michroma',.19,440,650)]},
 {g:'tote',name:'Soko Tote',ways:[['Canvas','#e2d5b8','#e2d5b8','#1d1e22','#c4122f'],['Black','#1b1c1f','#1b1c1f','#f3f1ea','#1f3cff'],['Cobalt','#1f3cff','#1f3cff','#ffffff','#1d1e22']],
  front:[T('Soko','Pirata One',1.9,500,545),K('barcode',.95,500,725)],back:[T('Kladi','Pirata One',1.9,500,610)]}
];
const N=DROP.length;DROP.forEach(d=>d.way=0);
const designOf=d=>{const w=d.ways[d.way],m={'@0':w[1],'@1':w[3],'@2':w[4]},f=a=>a.map(l=>({...l,c:m[l.c]||l.c,c2:m[l.c2]||l.c2}));return{g:d.g,body:w[1],trim:w[2],worn:d.worn,wash:d.wash,sides:{front:f(d.front),back:f(d.back)}}};

/* ---------- rail ---------- */
const stage=$('stage'),RES=innerWidth<700?1024:2048;
let gl;try{gl=new Stage($('gl'),N,paintArt)}catch(e){$('cap').innerHTML='<h1>This phone cannot show the 3D rail</h1><p>Try opening the link in Chrome or Safari, and update your browser if you can.</p>';throw e}
const items=DROP.map((d,i)=>({x:innerWidth*1.35+i*90,y:0,s:.6,r:76,z:0,vz:0}));
const paintItem=(i,res=focus==i?2048:RES)=>gl.items[i].set(designOf(DROP[i]),res);
let pos=2,focus=-1,back=false,W=0,H=0,BW=0,BH=0;
function size(){
 W=stage.clientWidth;H=stage.clientHeight;const land=W>H;
 BH=Math.min(H*(land?.72:.68),H-HD-190,W*(land?.5:.9)*1.05);BW=BH/1.05;
 gl.size(W,H,Math.max(70,railW()*.42));$('gl').style.cssText='';
 place();kick();
}
const HD=54,railY=()=>HD+(H-HD)*(W>H?.06:.09);
const railW=()=>Math.min(W>H?BW*.9:W*.72,BW*.9,H*.56);
const face=()=>Math.round(pos);
function targets(){
 const w=railW(),span=Math.min(W-28,W>H?Math.max(W*.62,w+N*52):W),thin=Math.min((span-w*.92)/(N-1),64),ws=items.map((_,i)=>{const k=Math.max(0,1-Math.abs(i-pos));return thin+(w*.92-thin)*k});
 let x=(W-ws.reduce((a,b)=>a+b))/2;
 items.forEach((a,i)=>{
  const d=Math.abs(i-pos),k=Math.max(0,1-d);const cx=x+ws[i]/2;x+=ws[i];
  if(focus<0){a.tx=cx;a.ty=railY()-2;a.ts=w/BW;a.tr=(66+(i*37%9))*(1-k)*(i<=pos||k>0?1:1);}
  else if(i==focus){a.tx=W/2;a.ty=HD+4;a.ts=1;a.tr=back?180:0;}
  else{a.tx=W/2+Math.sign(i-focus)*(W*.5+BW*.62+Math.abs(i-focus)*40);a.ty=H*.05;a.ts=.8;a.tr=70}
 });
}
let raf=0,last=0,railOff=0,slow=0;
function tick(t){
 if(last&&t-last>42&&t-last<400){if(++slow>10){slow=0;gl.lower()}}else slow=Math.max(0,slow-1);const dt=Math.min(.04,(t-last)/1000||.016);last=t;const e=still?1:1-Math.exp(-dt*9);let mv=0;targets();
 for(const a of items){
  const ox=a.x;for(const[p,q]of[['x','tx'],['y','ty'],['s','ts'],['r','tr']]){const D=a[q]-a[p];a[p]+=D*e;mv=Math.max(mv,Math.abs(D)*(p=='s'?200:1))}
  if(!still){const v=(a.x-ox)/dt;a.vz+=(-a.z*70-a.vz*5+Math.max(-1500,Math.min(1500,v))*.12)*dt;a.z+=a.vz*dt;mv=Math.max(mv,Math.abs(a.vz),Math.abs(a.z)*4)}
  gl.put(items.indexOf(a),a.x,a.y,a.s*BW/LW,a.r*Math.PI/180,-a.z*Math.PI/180);
 }
 const want=focus<0?0:H*.6;railOff+=(want-railOff)*e;mv=Math.max(mv,Math.abs(want-railOff));gl.railAt(railY(),Math.max(3,Math.min(6,W/170)),railOff);gl.render();
 raf=mv>.15?requestAnimationFrame(tick):0;
}
const kick=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
function place(){
 const cap=$('cap');
 cap.style.top=(focus<0?railY()+railW()*1.05+(W>H?16:24):HD+BH*.99+16)+'px';
 const tg=$('tags');tg.style.left=Math.min(W-134,W/2+BW*.27)+'px';tg.style.top=HD+'px';
}
let shown='';
function ui(){
 const i=focus<0?face():focus,d=DROP[i],key=[focus,i,d.way,back].join();if(key==shown)return;shown=key;
 $('prev').hidden=$('next').hidden=focus<0;$('tags').hidden=focus<0;
 const p=ksh(CONFIG.garments[d.g].price);
 $('cap').innerHTML=focus<0?`<h1>${esc(d.name)}</h1><p>${p}, in ${d.ways.map(w=>esc(w[0].toLowerCase())).join(', ')}</p><div class="row"><button class="btn" data-a="open">See this piece</button><button class="btn w" data-a="blank">Design your own</button></div>`
  :`<h1>${esc(d.name)}</h1><div class="row"><div class="pill"><button data-a="front" aria-pressed="${!back}">Front</button><button data-a="back" aria-pressed="${back}">Back</button></div><button data-a="close" style="font-weight:700;text-decoration:underline;text-underline-offset:4px">Back to rail</button></div><div class="row"><button class="btn" data-a="buy">${p}, pick size</button><button class="btn w" data-a="custom">Customise</button></div>`;
 $('tags').innerHTML=d.ways.map((w,n)=>`<button class="tag" style="--c:${w[1]}" data-w="${n}" aria-pressed="${n==d.way}" aria-label="${esc(w[0])}"><i></i></button>`).join('');
 place();
}
const go=()=>{ui();kick()};
const setPos=p=>{pos=Math.max(0,Math.min(N-1,p));go()};
const open_=i=>{const was=focus;focus=i;pos=i;back=false;if(RES<2048){if(was>=0&&was!=i)paintItem(was,RES);paintItem(i)}place();go()}, close_=()=>{focus=-1;back=false;place();go()};
const step=n=>{const i=((focus<0?face():focus)+n+N)%N;focus<0?setPos(i):open_(i)};
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('tags').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;DROP[focus].way=+b.dataset.w;paintItem(focus);items[focus].vz+=40;go()};
$('cap').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a,i=focus<0?face():focus,d=DROP[i];if(!a)return;
 if(a=='open')open_(i);if(a=='close')close_();if(a=='front'||a=='back'){back=a=='back';go()}
 if(a=='blank')studio({g:'tee',body:'#f4f4f2',trim:'#f4f4f2',sides:{front:[],back:[]}},'My design');
 if(a=='custom')studio(designOf(d),'My '+d.name);
 if(a=='buy')sizes({name:d.name,colour:d.ways[d.way][0],design:designOf(d),custom:false})};
let pd=null;const ctl=e=>e.target.closest('button');
const near=x=>{let b=0,m=1e9;items.forEach((a,i)=>{const D=Math.abs((a.tx??a.x)-x);if(D<m){m=D;b=i}});return b};
const lx=e=>e.clientX-stage.getBoundingClientRect().left;
stage.addEventListener('pointerdown',e=>{if(ctl(e))return;pd={x:e.clientX,y:e.clientY,p:pos,f:face(),m:0}});
stage.addEventListener('pointermove',e=>{
 if(pd&&Math.hypot(e.clientX-pd.x,e.clientY-pd.y)>8)pd.m=1;
 if(focus>=0||ctl(e))return;
 if(e.pointerType=='mouse'){const y=e.clientY-stage.getBoundingClientRect().top;if(y<railY()+railW()*1.05&&!pd)setPos(near(lx(e)))}
 else if(pd&&pd.m)setPos(pd.p+(e.clientX-pd.x)/(W*.62)*(N-1));
});
addEventListener('pointerup',e=>{if(!pd)return;const q=pd;pd=null;const dx=e.clientX-q.x;
 if(focus>=0){if(q.m&&Math.abs(dx)>40)step(dx<0?1:-1);else if(!q.m&&Math.abs(lx(e)-W/2)<BW*.4){back=!back;go()}return}
 if(q.m)return setPos(face());
 if(e.clientY-stage.getBoundingClientRect().top>railY()+railW()*1.05)return;
 const n=near(lx(e));n==q.f?open_(n):setPos(n)});
addEventListener('pointercancel',()=>{if(pd){pd=null;if(focus<0)setPos(face())}});
addEventListener('keydown',e=>{if($('dlg').open||!$('studio').hidden||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(e.key=='ArrowLeft')step(-1);if(e.key=='ArrowRight')step(1);if(e.key=='Escape'&&focus>=0)close_();if(e.key=='Enter'&&focus<0&&e.target==document.body)open_(face())});

/* ---------- studio ---------- */
const CL=['#f4f4f2','#e9e2d3','#1d1e22','#8b8e95','#c4122f','#e8641b','#f7c916','#0c6b38','#9fd8c0','#1f3cff','#1a2550','#b9a7e6','#f3a6c8','#5c1029'];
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
 c.setTransform(V.s*V.q,0,0,V.s*V.q,V.x*V.q,V.y*V.q);c.setTransform(1,0,0,1,0,0);c.drawImage(getShot().draw(D,sd,cv.width,cv.height,{s:V.s*V.q,x:V.x*V.q,y:V.y*V.q}),0,0);c.setTransform(V.s*V.q,0,0,V.s*V.q,V.x*V.q,V.y*V.q);
 const a=areaOf(D.g,sd),u=1/V.s;c.setLineDash([8*u,7*u]);c.lineWidth=1.6*u;c.strokeStyle=lum(D.body)>.5?'rgba(18,19,23,.5)':'rgba(255,255,255,.55)';{c.beginPath();const e=(x,y)=>{const f=offset(D.g,sd=='back',x,y);c.lineTo(x+f[0],y+f[1])};for(let i=0;i<=8;i++)e(a[0]+a[2]*i/8,a[1]);for(let i=1;i<=8;i++)e(a[0]+a[2],a[1]+a[3]*i/8);for(let i=7;i>=0;i--)e(a[0]+a[2]*i/8,a[1]+a[3]);for(let i=7;i>0;i--)e(a[0],a[1]+a[3]*i/8);c.closePath();c.stroke()}c.setLineDash([]);
 const l=L()[sel];if(l){const[w,h]=box(l),x=w*l.s/2+8*u,y=h*l.s/2+8*u;const f=offset(D.g,sd=='back',l.x,l.y);c.save();c.translate(l.x+f[0],l.y+f[1]);c.rotate(l.r);c.lineWidth=2.2*u;c.strokeStyle='#1f3cff';c.strokeRect(-x,-y,2*x,2*y);c.beginPath();c.arc(x,y,13*u,0,7);c.fillStyle='#1f3cff';c.fill();c.strokeStyle='#fff';c.stroke();c.beginPath();c.arc(x,y,5*u,.6,5.4);c.stroke();c.restore()}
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
const addText=t=>add({t:'text',text:t,font:'Archivo Black',c:ink(),c2:'#1f3cff'},.8);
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
let bag=[],who={name:'',area:'',del:0};
try{const s=JSON.parse(localStorage.kladi2||'{}');bag=s.bag||[];Object.assign(who,s.who);Object.assign(IMGS,s.img)}catch(e){}
const save=()=>{const used={};bag.forEach(b=>['front','back'].forEach(s=>b.design.sides[s].forEach(l=>{if(l.id)used[l.id]=IMGS[l.id]})));try{localStorage.kladi2=JSON.stringify({bag,who,img:used})}catch(e){try{localStorage.kladi2=JSON.stringify({bag:bag.filter(b=>!JSON.stringify(b.design).includes('"img"')),who})}catch(e){}}
 $('cnt').textContent=bag.reduce((a,b)=>a+qty(b),0)};
const qty=b=>Object.values(b.sizes).reduce((a,c)=>a+c,0), each=b=>CONFIG.garments[b.design.g].price+(b.custom?CONFIG.customFee:0);
const off=n=>CONFIG.bulk.reduce((a,[q,p])=>n>=q?p:a,0);
const sums=()=>{const n=bag.reduce((a,b)=>a+qty(b),0),sub=bag.reduce((a,b)=>a+qty(b)*each(b),0),pc=off(n),cut=Math.round(sub*pc/100),del=(CONFIG.delivery[who.del]||CONFIG.delivery[0])[1];return{n,sub,pc,cut,del,total:sub-cut+del}};
const sheet=h=>{$('sheet').innerHTML=h;if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0};
const hd=t=>`<div class="hd"><h2>${esc(t)}</h2><button data-s="x" style="font-weight:700">Close</button></div>`;
const sample=()=>CONFIG.samplePrices?'<p class="note">Sample prices for now.</p>':'';
let pend=null;
function sizes(item,id=null){const g=CONFIG.garments[item.design.g],old=bag.find(b=>b.id==id);pend={...item,id:id||newId(),sizes:{}};g.sizes.forEach(s=>pend.sizes[s]=old?.sizes[s]||0);if(!qty(pend))pend.sizes[g.sizes.includes('M')?'M':g.sizes[0]]=1;pickSheet()}
function pickSheet(){const n=qty(pend),pc=off(n);sheet(hd(pend.name)+`<p>${esc(CONFIG.garments[pend.design.g].name)}, ${ksh(each(pend))} each${pend.custom?' with your design printed':', in '+esc(pend.colour.toLowerCase())}</p><div class="sz">${Object.entries(pend.sizes).map(([s,q])=>`<div><b>${esc(s)}</b><span class="st"><button data-s="-" data-z="${esc(s)}" aria-label="One less ${esc(s)}">−</button><output>${q}</output><button data-s="+" data-z="${esc(s)}" aria-label="One more ${esc(s)}">+</button></span></div>`).join('')}</div>${pc?`<p><b>${pc}% off</b> for ${n} pieces, taken off in the bag.</p>`:`<p class="note">Order ${CONFIG.bulk[0][0]} or more pieces and get ${CONFIG.bulk[0][1]}% off.</p>`}<button class="btn" data-s="add" ${n?'':'disabled style="opacity:.4"'}>Add ${n} to bag, ${ksh(n*each(pend))}</button>${sample()}`)}
function bagSheet(){
 if(!bag.length)return sheet(hd('Your bag')+'<p>Nothing in here yet. Pick a piece off the rail or design your own.</p><button class="btn" data-s="x">Back to the rail</button>');
 const t=sums(),cust=bag.some(b=>b.custom);
 sheet(hd('Your bag')+bag.map((b,i)=>`<div class="it"><canvas data-i="${i}"></canvas><div><b>${esc(b.name)}</b><br>${esc(CONFIG.garments[b.design.g].name)}, ${esc(b.colour.toLowerCase())}<br>${Object.entries(b.sizes).filter(x=>x[1]).map(([s,q])=>q+' × '+esc(s)).join(', ')}<br><b>${ksh(qty(b)*each(b))}</b><br><button class="lk" data-s="edit" data-i="${i}">${b.custom?'Edit design':'Change sizes'}</button><button class="lk" data-s="rm" data-i="${i}">Remove</button></div></div>`).join('')+
 `<label><span class="lab">Your name</span><input type="text" id="wn" autocomplete="name" value="${esc(who.name)}"></label><label><span class="lab">Area or town</span><input type="text" id="wa" value="${esc(who.area)}"></label><label><span class="lab">Delivery</span><select id="wd">${CONFIG.delivery.map(([n,p],i)=>`<option value="${i}" ${i==who.del?'selected':''}>${esc(n)}, ${p?ksh(p):'free'}</option>`).join('')}</select></label><div class="tot" id="tot"></div>`+
 (CONFIG.till?`<p>Pay by M-Pesa to till <b>${esc(CONFIG.till)}</b> once we confirm your order.</p>`:'')+
 `<div style="display:grid;gap:10px"><a class="btn" id="wa-go" target="_blank" rel="noopener">Send order on WhatsApp</a><button class="btn l" data-s="pics">${cust?'Get your design pictures':'Get pictures of your order'}</button></div>${cust?'<p class="note">WhatsApp cannot attach the pictures by itself. Add them to the chat so your design can be printed.</p>':''}${sample()}`);
 $('sheet').querySelectorAll('canvas').forEach(c=>{const b=bag[c.dataset.i];picture(c,b.design,b.design.sides.front.length?'front':'back',240)});tot();
}
function tot(){const t=sums(),r=(a,b,c='')=>`<div class="${c}"><span>${a}</span><span>${b}</span></div>`;$('tot').innerHTML=r(t.n+(t.n==1?' piece':' pieces'),ksh(t.sub))+(t.cut?r(`Bulk discount ${t.pc}%`,'−'+ksh(t.cut)):'')+r('Delivery',t.del?ksh(t.del):'Free')+r('Total',ksh(t.total),'big');$('wa-go').href=`https://wa.me/${CONFIG.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(msg())}`}
function msg(){const t=sums();return[`Hi Kladi, I'd like to order:`,'',...bag.map((b,i)=>`${i+1}. ${b.name} (${CONFIG.garments[b.design.g].name}, ${b.colour.toLowerCase()})\n   Sizes: ${Object.entries(b.sizes).filter(x=>x[1]).map(([s,q])=>q+' x '+s).join(', ')}\n   ${ksh(qty(b)*each(b))}`+(b.custom?'\n   Custom design, pictures to follow':'')),'',t.cut?`Bulk discount ${t.pc}%: -${ksh(t.cut)}`:'',`Delivery: ${CONFIG.delivery[who.del][0]}, ${t.del?ksh(t.del):'free'}`,`Total: ${ksh(t.total)}`,'',who.name&&'Name: '+who.name,who.area&&'Area: '+who.area].filter((x,i,a)=>x||a[i-1]).join('\n').trim()}
const blob=c=>new Promise(r=>c.toBlob(r,'image/png'));
async function pictures(){
 const fs=[];for(const[i,b]of bag.entries()){
  const c=document.createElement('canvas');c.width=1600;c.height=1000;const x=c.getContext('2d');x.fillStyle='#dcdee4';x.fillRect(0,0,1600,1000);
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
 if(a=='brand'){$('dlg').close();studio({g:'tee',body:'#f4f4f2',trim:'#f4f4f2',sides:{front:[],back:[]}},'Our branded piece');tab='logo';panel()}};
$('sheet').oninput=e=>{const k={wn:'name',wa:'area',wd:'del'}[e.target.id];if(!k)return;who[k]=k=='del'?+e.target.value:e.target.value;save();tot()};
$('dlg').onclick=e=>{if(e.target==$('dlg'))$('dlg').close()};
$('bBag').onclick=bagSheet;$('bCrew').onclick=crew;

/* ---------- start ---------- */
if(CONFIG.logo){const i=new Image;i.alt='Kladi';i.src=CONFIG.logo;$('logo').replaceChildren(i);}
{const t=CONFIG.ticker.map(x=>`<span>${esc(x)}</span><i>/</i>`).join('');$('tick').innerHTML=t.repeat(8)}
function redrawAll(){draw();if($('dlg').open)$('sheet').querySelectorAll('canvas').forEach(c=>{const b=bag[c.dataset.i];if(b)picture(c,b.design,b.design.sides.front.length?'front':'back',240)})}
items.forEach((_,i)=>paintItem(i));save();size();ui();
new ResizeObserver(size).observe(stage);new ResizeObserver(()=>{if(D&&!$('studio').hidden)fit()}).observe($('cvw'));
Promise.all(Object.keys(FONTS).map(f=>document.fonts.load(`100px "${f}"`,'KLADI 254').catch(()=>0))).then(()=>{items.forEach((_,i)=>paintItem(i));redrawAll();kick()});
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
