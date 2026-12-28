// Kladi 3D engine: real cloth meshes, lit and shadowed with three.js.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const M=window.KLADI_MESH, raw=Uint8Array.from(atob(window.KLADI_MESH_BIN),c=>c.charCodeAt(0)).buffer;
const geos={};
function geo(m){
  const g=new THREE.BufferGeometry(),p=new Int16Array(raw,m.p[0],m.p[1]),f=new Float32Array(p.length);for(let i=0;i<p.length;i++)f[i]=p[i]/32;
  g.setAttribute('position',new THREE.BufferAttribute(f,3));
  g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(raw,m.n[0],m.n[1]),3,true));
  if(m.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(raw,m.uv[0],m.uv[1]),2,true));
  const n=f.length/3,c=new Float32Array(n*3);
  if(m.ao){const a=new Uint8Array(raw,m.ao[0],m.ao[1]);for(let i=0;i<n;i++)c[i*3]=c[i*3+1]=c[i*3+2]=.3+.7*Math.pow(Math.min(1,a[i]/235),1.5)}else c.fill(.96);
  g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(raw,m.i[0],m.i[1]),1));return g;
}
const parts=k=>geos[k]||(geos[k]=M[k].m.map(m=>({mat:m.mat,g:geo(m)})));

/* ---- textures ---- */
const cnv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function knit(){ // small tile: interlocking V stitches
  const c=cnv(128,128),x=c.getContext('2d');x.fillStyle='#777';x.fillRect(0,0,128,128);x.lineCap='round';x.lineWidth=5;
  for(let i=0;i<8;i++)for(let j=-1;j<9;j++){const a=i*16,b=j*16;x.strokeStyle='#d8d8d8';x.beginPath();x.moveTo(a+2,b);x.lineTo(a+8,b+13);x.moveTo(a+14,b);x.lineTo(a+8,b+13);x.stroke()}
  const d=x.getImageData(0,0,128,128);for(let i=0;i<d.data.length;i+=4){const n=(rnd()-.5)*50;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}x.putImageData(d,0,0);return c}
function weave(){const c=cnv(128,128),x=c.getContext('2d');x.fillStyle='#555';x.fillRect(0,0,128,128);
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){const v=150+rnd()*90|0;x.fillStyle=`rgb(${v},${v},${v})`;(i+j)%2?x.fillRect(i*8,j*8+1,8,6):x.fillRect(i*8+1,j*8,6,8)}return c}
const tile=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
const FAB={};const fab=k=>{const n=k=='tote'?'w':'k';return FAB[n]||(FAB[n]=tile(n=='w'?weave():knit()))};
const BUMP={};
function bump(k){ // seams, stitching and ribbing, painted flat in pattern space
  if(BUMP[k])return BUMP[k];const S=2048,c=cnv(S,S/2),x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,S,S/2);x.scale(S/2000,S/2000);
  for(const back of[0,1]){x.save();x.translate(back*1000,0);x.beginPath();x.rect(0,0,1000,1000);x.clip();
    const st=(d,w,col,dash)=>{x.setLineDash(dash||[]);x.lineWidth=w;x.strokeStyle=col;for(const m of[0,1]){x.save();if(m){x.translate(1000,0);x.scale(-1,1)}x.stroke(new Path2D(d));x.restore()}x.setLineDash([])};
    const seam=d=>{st(d,9,'#949494');st(d,3,'#404040')},stitch=d=>st(d,2.6,'#c4c4c4',[8,5]);
    const arm={tee:'M738 180C716 260 730 370 798 424',jersey:'M708 172C694 250 700 360 766 414',hoodie:'M728 226C708 310 722 420 802 484',varsity:'M722 184C704 280 718 400 800 464'}[k];
    if(arm)seam(arm);
    if(k=='tee'){for(const o of[0,7]){stitch(`M0 ${866-o}Q500 ${882-o} 1000 ${866-o}`);stitch(`M${948-o*.8} ${468-o*.45}L${812-o*.8} ${546-o*.45}`)}stitch('M390 140C420 252 580 252 610 140')}
    if(k=='jersey'){stitch('M0 876Q500 892 1000 876');stitch('M888 458L768 526')}
    if(k=='tank')stitch('M0 876Q500 892 1000 876');
    if(k=='tote'){seam('M0 352L1000 352');stitch('M0 372L1000 372');for(const q of[366,634]){x.strokeStyle='#c4c4c4';x.lineWidth=3;x.strokeRect(q-15,356,30,34);x.beginPath();x.moveTo(q-15,356);x.lineTo(q+15,390);x.moveTo(q+15,356);x.lineTo(q-15,390);x.stroke()}}
    if(k=='hoodie'||k=='varsity'){const y=k=='hoodie'?800:806,cu=k=='hoodie'?[[966,790],[846,832]]:[[964,806],[842,848]];
      const rib=(a,b,h)=>{const n=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/n,uy=(b[1]-a[1])/n;for(let i=0;i<n;i+=9){x.lineWidth=5;x.strokeStyle='#d8d8d8';x.beginPath();x.moveTo(a[0]+ux*i,a[1]+uy*i);x.lineTo(a[0]+ux*i+uy*h,a[1]+uy*i-ux*h);x.stroke();x.lineWidth=3;x.strokeStyle='#303030';x.beginPath();x.moveTo(a[0]+ux*(i+4.5),a[1]+uy*(i+4.5));x.lineTo(a[0]+ux*(i+4.5)+uy*h,a[1]+uy*(i+4.5)-ux*h);x.stroke()}};
      rib([1000,875],[0,875],-(875-y));for(const m of[0,1]){x.save();if(m){x.translate(1000,0);x.scale(-1,1)}rib(cu[1],cu[0],54);x.restore()}
      seam(`M0 ${y}L1000 ${y}`);stitch(`M0 ${y-8}L1000 ${y-8}`);
      const ux=(cu[0][0]-cu[1][0])/128,uy=(cu[0][1]-cu[1][1])/128;seam(`M${cu[0][0]+uy*54} ${cu[0][1]-ux*54}L${cu[1][0]+uy*54} ${cu[1][1]-ux*54}`);
      if(k=='hoodie'){if(!back){x.setLineDash([8,5]);x.lineWidth=2.6;x.strokeStyle='#c4c4c4';x.stroke(new Path2D('M402 608H598L662 716V778H338V716Z'));x.setLineDash([]);x.lineWidth=5;x.strokeStyle='#404040';x.stroke(new Path2D('M500 306V336'))}else{st('M500 30V225',4,'#404040');seam('M640 200C600 236 400 236 360 200')}}
      if(k=='varsity'&&!back){x.lineWidth=5;x.strokeStyle='#202020';x.stroke(new Path2D('M492 150V870'));x.setLineDash([8,5]);x.lineWidth=2.6;x.strokeStyle='#c4c4c4';x.stroke(new Path2D('M530 180V806'));x.setLineDash([]);st('M668 640L716 760',16,'#d0d0d0');st('M668 640L716 760',4,'#202020')}
    }
    x.restore()}
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;return BUMP[k]=t}

/* ---- garment ---- */
const col=h=>new THREE.Color(h);
export class Garment{
  constructor(paintArt){this.paintArt=paintArt;this.root=new THREE.Group();this.kind='';this.cv=cnv(2,1);this.tex=null;this.u={}}
  build(k){
    this.kind=k;this.root.clear();const cloth=this.cloth=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.88,sheen:.28,sheenRoughness:.55,bumpMap:bump(k),bumpScale:k=='jersey'?1.6:2.4,side:THREE.FrontSide});
    const f=fab(k),rep=k=='tote'?22:k=='jersey'?34:30;
    cloth.onBeforeCompile=s=>{s.uniforms.fabMap={value:f};s.fragmentShader=s.fragmentShader.replace('#include <normal_pars_fragment>','#include <normal_pars_fragment>').replace('void main() {',`uniform sampler2D fabMap;
      void main() {`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      { vec2 fu=vBumpMapUv*vec2(${2*rep}.,${rep}.);vec2 a=dFdx(fu),b=dFdy(fu);float h=texture2D(fabMap,fu).x;vec2 dh=vec2(texture2D(fabMap,fu+a).x-h,texture2D(fabMap,fu+b).x-h)*${k=='tote'?'1.5':'.95'};normal=perturbNormalArb(-vViewPosition,normal,dh,faceDirection);diffuseColor.rgb*=.93+.12*h; }`)};
    cloth.customProgramCacheKey=()=>'cloth'+k;
    this.inner=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.BackSide});
    const mk=(o={})=>{const m=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.9,sheen:.3,sheenRoughness:.5,...o});return m};
    const ribT=(n)=>{const c=cnv(64,8),x=c.getContext('2d');const g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'#000');g.addColorStop(.5,'#fff');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,64,8);const t=tile(c);t.repeat.set(n,1);return t};
    this.rib=this.rib||ribT(230);
    this.mats={cloth,trim:mk(k=='tote'?{}:{bumpMap:this.rib,bumpScale:.7}),body:mk(),collar:mk({bumpMap:this.rib,bumpScale:2.4}),cord:mk({roughness:.75}),metal:new THREE.MeshStandardMaterial({metalness:1,roughness:.28,color:0xcfd3da,vertexColors:true})};
    for(const p of parts(k)){const m=new THREE.Mesh(p.g,this.mats[p.mat]);m.castShadow=m.receiveShadow=true;this.root.add(m);if(p.mat=='cloth'){const b=new THREE.Mesh(p.g,this.inner);b.receiveShadow=true;this.root.add(b)}}
    const pins=M[k].pins;if(pins){this.pin=new THREE.MeshPhysicalMaterial({roughness:.3,clearcoat:1});const g=new THREE.SphereGeometry(10.5,24,12,0,7,0,1.25);g.scale(1,.55,1);g.rotateX(Math.PI/2);for(const q of pins){const m=new THREE.Mesh(g,this.pin);m.position.set(q[0],q[1],q[2]);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(q[3],q[4],q[5]));m.castShadow=true;this.root.add(m)}}else this.pin=null;
    this.root.add(this.hanger=hanger(k));
  }
  set(d,res=2048){
    if(d.g!=this.kind)this.build(d.g);
    if(this.cv.width!=res){this.cv.width=res;this.cv.height=res/2;this.tex?.dispose();this.tex=null}
    this.paintArt(this.cv.getContext('2d'),d,res/2000);
    if(!this.tex){this.tex=new THREE.CanvasTexture(this.cv);this.tex.colorSpace=THREE.SRGBColorSpace;this.tex.anisotropy=8}
    if(this.cloth.map!=this.tex){this.cloth.map=this.tex;this.cloth.needsUpdate=true}this.tex.needsUpdate=true;
    const b=col(d.body),t=col(d.trim),m=this.mats;this.inner.color.copy(b).multiplyScalar(.55);m.body.color.copy(b);m.trim.color.copy(t);m.collar.color.copy(b);m.cord.color.copy(d.trim==d.body?(b.getHSL({}).l>.03?col('#d8d8d8'):col('#3a3a3e')):t);
    const dk=1-Math.min(1,(b.r+b.g+b.b)/1.1),sh=b.clone().lerp(col('#eef2ff'),.35+.35*dk);for(const q of[m.cloth,m.body,m.collar]){q.sheenColor=sh;q.sheen=.28+.35*dk}m.trim.sheenColor=t.clone().lerp(col('#fff'),.35);if(this.pin)this.pin.color.copy(t);
  }
}
const chrome=new THREE.MeshStandardMaterial({metalness:1,roughness:.16,color:0xd9dce2}),woodT=(()=>{const c=cnv(512,64),x=c.getContext('2d');x.fillStyle='#8a5a35';x.fillRect(0,0,512,64);for(let i=0;i<90;i++){x.strokeStyle=`rgba(${rnd()<.5?'50,26,10':'190,135,85'},${.08+rnd()*.2})`;x.lineWidth=.6+rnd()*2;const y=rnd()*64;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(170,y+rnd()*8-4,340,y+rnd()*8-4,512,y);x.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
const wood=new THREE.MeshPhysicalMaterial({map:woodT,roughness:.45,clearcoat:.5,clearcoatRoughness:.3});
function hanger(k){
  const g=new THREE.Group(),y=q=>500-q,V=(a,b,c=0)=>new THREE.Vector3(a-500,y(b),c),dy={hoodie:62,varsity:10}[k]||2;
  class P extends THREE.Curve{constructor(p){super();this.c=new THREE.CatmullRomCurve3(p,false,'centripetal')}getPoint(t,o){return this.c.getPoint(t,o)}}
  const base=k=='tote'?118:k=='hoodie'?50:126+dy;
  const pts=[V(500,base),V(500,-20),V(500,-58),V(506,-78),V(524,-92),V(527,-114),V(514,-132),V(494,-134),V(478,-122),V(474,-106)];
  const hook=new THREE.Mesh(new THREE.TubeGeometry(new P(pts),90,3.7,12),chrome);hook.castShadow=true;g.add(hook);
  const tip=new THREE.Mesh(new THREE.SphereGeometry(4.6,14,10),chrome);tip.position.copy(V(474,-106));g.add(tip);
  if(k=='tote'){hook.geometry.dispose();const p2=pts.map(p=>p.clone());p2[0]=V(500,60);p2.unshift(V(518,72),V(526,92),V(514,112),V(494,112),V(482,100));hook.geometry=new THREE.TubeGeometry(new P(p2),110,3.7,12)}
  else if(k!='hoodie'){const w=new THREE.Shape(),e=k=='tank'?176:k=='varsity'?124:172;w.moveTo(0,-(122+dy)+500);w.bezierCurveTo(60,-(124+dy)+500,130,-(152+dy)+500,e,-(172+dy)+500);w.quadraticCurveTo(e+12,-(186+dy)+500,e-6,-(192+dy)+500);w.bezierCurveTo(130,-(174+dy)+500,70,-(152+dy)+500,0,-(152+dy)+500);w.bezierCurveTo(-70,-(152+dy)+500,-130,-(174+dy)+500,-e+6,-(192+dy)+500);w.quadraticCurveTo(-e-12,-(186+dy)+500,-e,-(172+dy)+500);w.bezierCurveTo(-130,-(152+dy)+500,-60,-(124+dy)+500,0,-(122+dy)+500);
    const s=new THREE.ExtrudeGeometry(w,{depth:14,bevelSize:4,bevelThickness:4,bevelSegments:4,curveSegments:20});s.translate(0,-9,-7);const uv=s.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/460+.5,uv.getY(i)/70);
    const m=new THREE.Mesh(s,wood);m.castShadow=m.receiveShadow=true;g.add(m)}
  return g}
export const HOOK=634; // height of the hook top above the middle of the pattern
export const offset=(k,back,X,Y)=>{const o=M[k].off[back?1:0],x=back?1000-X:X,a=Math.max(0,Math.min(11.999,(x-200)/50)),b=Math.max(0,Math.min(15.999,(Y-150)/50)),i=a|0,j=b|0,u=a-i,v=b-j,g=(p,q,n)=>o[(q*13+p)*2+n];const f=n=>(g(i,j,n)*(1-u)+g(i+1,j,n)*u)*(1-v)+(g(i,j+1,n)*(1-u)+g(i+1,j+1,n)*u)*v;return[(back?-1:1)*f(0),f(1)]};

function renderer(o){const r=new THREE.WebGLRenderer({antialias:true,...o});r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1.02;r.shadowMap.enabled=true;r.shadowMap.type=THREE.VSMShadowMap;return r}
function lights(scene,r){const p=new THREE.PMREMGenerator(r);scene.environment=p.fromScene(new RoomEnvironment(),.03).texture;scene.environmentIntensity=.36;p.dispose();
  const k=new THREE.DirectionalLight(0xfffaf4,2.45);k.shadow.intensity=.8;k.castShadow=true;k.shadow.mapSize.set(2048,2048);k.shadow.radius=9;k.shadow.blurSamples=20;k.shadow.bias=-.0006;k.shadow.normalBias=1.2;scene.add(k,k.target);
  const f=new THREE.DirectionalLight(0xdfe8ff,.35);f.position.set(1,.1,.9);scene.add(f);return k}
function wallTex(){const c=cnv(1024,1024),x=c.getContext('2d');x.fillStyle='#9db3c3';x.fillRect(0,0,1024,1024);
  for(let i=0;i<900;i++){const r=20+rnd()*110,a=rnd()*1024,b=rnd()*1024,g=x.createRadialGradient(a,b,0,a,b,r);const v=rnd()<.5?'255,255,255':'150,152,162';g.addColorStop(0,`rgba(${v},.05)`);g.addColorStop(1,`rgba(${v},0)`);x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r)}
  const d=x.getImageData(0,0,1024,1024);for(let i=0;i<d.data.length;i+=4){const n=(rnd()-.5)*7;for(let j=0;j<3;j++)d.data[i+j]+=n}x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;return t}

export class Stage{
  constructor(canvas,n,paintArt){
    this.r=renderer({canvas});this.scene=new THREE.Scene();this.key=lights(this.scene,this.r);this.cam=new THREE.PerspectiveCamera(26,1,10,9000);
    this.wall=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:wallTex(),roughness:1}));this.wall.receiveShadow=true;this.scene.add(this.wall);
    this.rail=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,32),chrome);this.rail.rotation.z=Math.PI/2;this.rail.castShadow=true;this.scene.add(this.rail);
    this.items=[...Array(n)].map(()=>{const g=new Garment(paintArt),o=new THREE.Group();o.rotation.order='ZYX';g.root.position.y=-HOOK;o.add(g.root);this.scene.add(o);g.holder=o;return g});
  }
  size(W,H,depth){this.W=W;this.H=H;this.r.setPixelRatio(this.low&&!this.resting?this.low:Math.min(devicePixelRatio||1,2));this.r.setSize(W,H,false);const D=H/2/Math.tan(13*Math.PI/180);this.cam.aspect=W/H;this.cam.position.set(0,0,D);this.cam.far=D+3000;this.cam.updateProjectionMatrix();
    this.wall.position.z=-depth;const k=(D+depth)/D*1.05;this.wall.scale.set(W*k,H*k,1);this.wall.material.map.repeat.set(W/900,H/900);
    const L=this.key,R=Math.max(W,H);L.position.set(-.8*R,.5*R,1.0*R);const c=L.shadow.camera,h=Math.hypot(W,H)*.56;c.left=-h;c.right=h;c.top=h;c.bottom=-h;c.near=R*.3;c.far=R*2.6;c.updateProjectionMatrix();L.shadow.normalBias=.8}
  rest(on){if(!this.low||this.resting==on)return;this.resting=on;this.r.setPixelRatio(on?Math.min(devicePixelRatio||1,2):this.low);this.render()}
  lower(){ // slower phone: fewer pixels and a smaller shadow map
    const q=this.low||this.r.getPixelRatio();if(q<=1)return false;this.r.setPixelRatio(Math.max(1,q*.75));const h=this.key.shadow;h.mapSize.set(1024,1024);h.radius=5;h.blurSamples=8;h.map?.dispose();h.map=null;h.mapPass?.dispose();h.mapPass=null;this.low=Math.max(1,q*.75);return true}
  railAt(y,r,off){this.rail.position.y=this.H/2-y-r+off;this.rail.scale.set(r,this.W*1.3,r);this.rail.visible=off<this.H*.4}
  put(i,x,y,s,ry,rz){const o=this.items[i].holder;o.position.set(x-this.W/2,this.H/2-y,0);o.scale.setScalar(s);o.rotation.set(0,ry,rz);o.visible=x>-700*s&&x<this.W+700*s}
  render(){this.r.render(this.scene,this.cam)}
}
export class Shot{ // one garment, straight on: the studio, bag pictures
  constructor(paintArt){this.r=renderer({alpha:true,preserveDrawingBuffer:true});this.r.setClearColor(0,0);this.scene=new THREE.Scene();this.key=lights(this.scene,this.r);this.key.position.set(-1050,700,1050);const c=this.key.shadow.camera;c.left=c.bottom=-720;c.right=c.top=720;c.near=400;c.far=3000;c.updateProjectionMatrix();
    this.cam=new THREE.OrthographicCamera(-500,500,500,-500,1,4000);this.cam.position.z=2000;this.g=new Garment(paintArt);this.scene.add(this.g.root)}
  draw(d,side,w,h,V,res=2048,hang=false){ // V: {s,x,y} maps pattern units to pixels
    this.g.set(d,res);this.g.hanger.visible=hang;this.g.root.rotation.y=side=='back'?Math.PI:0;if(this.w!=w||this.h!=h){this.r.setSize(w,h,false);this.w=w;this.h=h}
    const c=this.cam;c.left=-V.x/V.s-500;c.right=(w-V.x)/V.s-500;c.top=500+V.y/V.s;c.bottom=500-(h-V.y)/V.s;c.updateProjectionMatrix();this.r.render(this.scene,c);return this.r.domElement}
}
