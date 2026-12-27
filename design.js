// Kladi garments: printing, artwork, fonts and pictures. Shared by the shop and the orders page.
'use strict';
window.KladiDesign=(()=>{
const {Shot}=KladiGL,LW=1000;
const api={onImage(){}};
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
const imgOf=id=>{if(!IC[id]&&IMGS[id]){const i=new Image;i.onload=()=>{i.ok=1;api.onImage()};i.src=IMGS[id];IC[id]=i}return IC[id]};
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
return Object.assign(api,{AREA,ART,FONTS,IMGS,imgOf,box,areaOf,svgArt,artwork,paintArt,getShot,picture});
})();
