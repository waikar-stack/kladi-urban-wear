// Kladi photo studio: puts any colour and print onto the garment photos in packs/.
'use strict';
window.KladiGL=(()=>{
const META=window.KLADI_PHOTOS,FW=1040,FH=1110,FX=-20,FY=-150; // the photo frame, in pattern units
const VS=`#version 300 es
in vec2 p;uniform vec4 fr;out vec2 q;void main(){q=mix(fr.xy,fr.zw,vec2(p.x*.5+.5,.5-p.y*.5));gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 q;out vec4 o;
uniform sampler2D L,S,M,H,U,A,C;uniform vec2 lv;uniform vec3 body,trim,cord;uniform vec4 ar;uniform float wash,hang;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){
 vec2 f=(q-vec2(${FX}.,${FY}.))/vec2(${FW}.,${FH}.);if(f.x<0.||f.y<0.||f.x>1.||f.y>1.){o=vec4(0);return;}
 vec4 l=texture(L,f);float y=l.r*l.r*lv.x,s=texture(S,f).r;s=s*s*lv.y;vec3 m=texture(M,f).rgb;
 vec2 P=q+texture(U,f).rg;                       // this pixel's place on the flat pattern
 vec3 al=body*max(0.,1.-m.r-m.b)+trim*m.r+cord*m.b;
 if(wash>0.){float w=texture(C,P/520.).r;al=clamp(al*(.45+1.1*w)+vec3(max(0.,w-.5)*.35),0.,1.);}
 vec2 t=(P-ar.xy)/ar.zw;vec4 a=vec4(0);if(t.x>0.&&t.y>0.&&t.x<1.&&t.y<1.)a=texture(A,t)*step(.5,m.g);
 float g=clamp(a.a,0.,1.);if(g>0.)al=mix(al,lin(clamp(a.rgb/max(a.a,.004),0.,1.)),g);
 float dark=1.-smoothstep(.0,.35,dot(al,vec3(.3,.6,.1)));
 vec3 c=al*y+vec3(.92,.96,1.)*s*mix(.10,.34,dark)*(1.-.45*g);
 c=mix(c,.72+.28*(1.-exp(-(c-.72)/.28)),step(.72,c));
 vec3 e=pow(clamp(c,0.,1.),vec3(1./2.2));vec4 r=vec4(e*l.a,l.a);
 vec4 h=texture(H,f)*vec4(1,1,1,hang);r=vec4(h.rgb*h.a+r.rgb*(1.-h.a),h.a+r.a*(1.-h.a));o=r;
}`;
const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
const code=side=>side=='back'?'b':side[0]=='y'?side:'f'; // 'y34' is the front turned 34 degrees on the rail
// every view of a garment is one file in packs/: a small index followed by its layers
const packs={},pack=n=>packs[n]||(packs[n]=fetch(`packs/${n}.pack?v=8`).then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()}).then(b=>{const k=new DataView(b).getUint32(0,true);return{b,o:4+k,ix:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,k)))}}).catch(e=>{delete packs[n];throw e}));
const layer=(k,v,x)=>pack(k+'-'+(v=='y68'?'side':v[0]=='y'?'turn':v)).then(({b,o,ix})=>new Promise((ok,no)=>{const[a,n]=ix[v+'-'+x],u=URL.createObjectURL(new Blob([new Uint8Array(b,o+a,n)],{type:'image/webp'})),i=new Image;i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=no;i.src=u}));
class Shot{
 constructor(tools){this.t=tools;this.c=document.createElement('canvas');this.sets={};this.onload=()=>{};this.init();
  this.c.addEventListener('webglcontextlost',e=>e.preventDefault());this.c.addEventListener('webglcontextrestored',()=>{this.sets={};this.init();this.onload()})}
 init(){const g=this.g=this.c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});if(!g)throw Error('WebGL 2 is not available');
  const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS)&&!g.isContextLost())throw Error(g.getShaderInfoLog(x));return x},p=this.p=g.createProgram();
  g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.bindAttribLocation(p,0,'p');g.linkProgram(p);g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  this.l={};['L','S','M','H','U','A','C'].forEach((n,i)=>g.uniform1i(g.getUniformLocation(p,n),i));for(const n of['fr','lv','body','trim','cord','ar','wash','hang'])this.l[n]=g.getUniformLocation(p,n);
  this.artT=this.tex(null,1);this.cloud=null}
 tex(src,mip,float){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);
  if(float)g.texImage2D(g.TEXTURE_2D,0,g.RG16F,float.w,float.h,0,g.RG,g.FLOAT,float.d);else if(src)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);
  if(mip&&src)g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);for(const w of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE);return t}
 ready(k,side){const s=code(side),id=k+'-'+s,far=s[0]=='y'?4:1,e=this.sets[id];if(e)return e.p;const n=this.sets[id]={};
  return n.p=Promise.all('lsmhu'.split('').map(x=>layer(k,s,x))).then(I=>{
   const c=document.createElement('canvas'),w=c.width=I[4].naturalWidth,h=c.height=I[4].naturalHeight,x=c.getContext('2d',{willReadFrequently:true});x.drawImage(I[4],0,0);const d=x.getImageData(0,0,w,h).data,H=h/2,f=new Float32Array(w*H*2);
   for(let i=0;i<w*H;i++){const a=i*4,b=a+w*H*4;f[i*2]=((d[a]*4+(d[b]+32>>6))/4-128)*far;f[i*2+1]=((d[a+1]*4+(d[b+1]+32>>6))/4-128)*far}
   n.t=[this.tex(I[0],1),this.tex(I[1],1),this.tex(I[2],1),this.tex(I[3],1),this.tex(null,0,{w,h:H,d:f})];this.onload(k,side)}).catch(e=>{delete this.sets[id];throw e})}
 has(k,side){return!!this.sets[k+'-'+code(side)]?.t}
 // painted prints are kept, so turning a piece on the rack does not paint them again
 print(d,side,A,z){const K=this.kept||(this.kept=new Map),k=[d.g,side,z.toFixed(3),d.worn?1:0,JSON.stringify(d.sides[side])].join();let c=K.get(k);if(c){K.delete(k);K.set(k,c);return c}
  c=document.createElement('canvas');c.width=Math.ceil(A[2]*z);c.height=Math.ceil(A[3]*z);const x=c.getContext('2d',{willReadFrequently:true});x.scale(z,z);x.translate(-A[0],-A[1]);this.t.artwork(x,d,side,z);K.set(k,c);if(K.size>36){const o=K.keys().next().value;K.get(o).width=0;K.delete(o)}return c}
 forget(){this.kept=null}
 // V: {s,x,y} maps pattern units to pixels
 draw(d,side,w,h,V,_,hang=false){const g=this.g,n=this.sets[d.g+'-'+code(side)];w=Math.round(w);h=Math.round(h);if(this.c.width!=w||this.c.height!=h){this.c.width=w;this.c.height=h}
  g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);if(!n?.t){this.ready(d.g,side).catch(()=>{});return this.c}
  const A=this.t.areaOf(d.g,side),z=Math.min(3,Math.max(1,V.s*1.35)),c=this.print(d,side[0]=='y'?'front':side,A,z);
  const bind=(i,t)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)};bind(5,this.artT);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D);
  if(d.wash&&!this.cloud){const k=document.createElement('canvas');k.width=k.height=512;const y=k.getContext('2d');y.fillStyle='#808080';y.fillRect(0,0,512,512);y.drawImage(this.t.cloud(),0,0);y.drawImage(this.t.cloud(),0,0);g.activeTexture(g.TEXTURE6);this.cloud=this.tex(k,1);for(const q of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,q,g.REPEAT)}
  n.t.forEach((t,i)=>bind(i,t));bind(6,this.cloud);const l=this.l,b=hex(d.body),lum=b[0]*.3+b[1]*.6+b[2]*.1,m=META[d.g].v[code(side)];
  g.uniform4f(l.fr,-V.x/V.s,-V.y/V.s,(w-V.x)/V.s,(h-V.y)/V.s);g.uniform2f(l.lv,m[0],m[1]);g.uniform3fv(l.body,b);g.uniform3fv(l.trim,hex(d.trim));g.uniform3fv(l.cord,d.trim==d.body?(lum>.03?hex('#eeeeea'):hex('#2c2d31')):hex(d.trim));g.uniform4f(l.ar,...A);g.uniform1f(l.wash,d.wash?1:0);g.uniform1f(l.hang,hang?1:0);
  g.drawArrays(g.TRIANGLES,0,3);return this.c}
}
// how far the hung garment has moved from the flat pattern, so design handles sit on the print
const offset=(k,back,X,Y)=>{const o=META[k].off[back?1:0],x=back?1000-X:X,a=Math.max(0,Math.min(11.999,(x-200)/50)),b=Math.max(0,Math.min(15.999,(Y-150)/50)),i=a|0,j=b|0,u=a-i,v=b-j,g=(p,q,n)=>o[(q*13+p)*2+n];const f=n=>(g(i,j,n)*(1-u)+g(i+1,j,n)*u)*(1-v)+(g(i,j+1,n)*(1-u)+g(i+1,j+1,n)*u)*v;return[(back?-1:1)*f(0),f(1)]};
return{Shot,offset,shadow:(k,side)=>layer(k,code(side),'w'),FRAME:{x:FX,y:FY,w:FW,h:FH}}
})();
