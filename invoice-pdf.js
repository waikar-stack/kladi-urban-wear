import {jsPDF} from 'jspdf';
import {REG,BOLD} from './pdf-fonts.js';
import {totals,status,int} from './money.js';
const n=v=>int(v).toLocaleString('en-KE'),day=d=>d?new Date(d+'T12:00').toLocaleDateString('en-KE',{day:'numeric',month:'long',year:'numeric'}):'';
function logo(){const L=window.KladiDesign.LOGO,c=document.createElement('canvas'),z=8;c.width=L.w*z;c.height=100*z;const x=c.getContext('2d');x.scale(z,z);x.fillStyle='#c32526';x.fill(new Path2D(L.mark));x.fillStyle='#121317';x.fill(new Path2D(L.words),'evenodd');return{d:c.toDataURL('image/png'),r:L.w/100}}
export function pdf(v,b,today){
 const d=new jsPDF({unit:'mm',format:'a4',compress:true}),t=totals(v),R=192,X=18;
 d.addFileToVFS('r.ttf',REG);d.addFont('r.ttf','C','normal');d.addFileToVFS('b.ttf',BOLD);d.addFont('b.ttf','C','bold');
 const put=(s,x,y,o={})=>{d.setFont('C',o.b?'bold':'normal');d.setFontSize(o.z||11);d.setTextColor(o.c||'#121317');d.text(String(s),x,y,{align:o.a||'left'})};
 const wrap=(s,w,z=11)=>{d.setFont('C','normal');d.setFontSize(z);return d.splitTextToSize(String(s),w)};
 const g=logo();d.addImage(g.d,'PNG',X,16,17*g.r,17);
 put(v.void?'CANCELLED INVOICE':'INVOICE',R,24,{b:1,z:v.void?18:24,a:'right'});put(v.no,R,32,{z:13,a:'right',c:'#54565f'});
 let y=43;for(const s of[b.name||'Kladi Urban Wear',b.address,[b.phone,b.email].filter(Boolean).join('   '),b.pin&&'KRA PIN '+b.pin].filter(Boolean))for(const w of wrap(s,95,10.5)){put(w,X,y,{z:10.5,c:'#54565f'});y+=5}
 let yy=43;for(const[a,s]of[['Date',day(v.date)],['Due',day(v.due)],v.orderId?['Order',v.orderId]:null].filter(q=>q&&q[1])){put(a,142,yy,{z:10.5,c:'#54565f'});put(s,R,yy,{z:10.5,a:'right'});yy+=5}
 y=Math.max(y,yy)+7;put('Bill to',X,y,{z:10.5,c:'#54565f'});y+=6;put(wrap(v.customer.name,150,13)[0],X,y,{b:1,z:13});y+=5.5;
 for(const s of[v.customer.phone,v.customer.area,v.customer.pin&&'KRA PIN '+v.customer.pin].filter(Boolean))for(const w of wrap(s,150)){put(w,X,y);y+=5}
 const head=()=>{d.setFillColor('#121317');d.rect(X,y,R-X,9,'F');for(const[s,x,a]of[['Item',X+3,'left'],['Qty',128,'right'],['Price',158,'right'],['Amount',R-3,'right']])put(s,x,y+6,{b:1,z:10.5,a,c:'#ffffff'});y+=15};
 y+=5;head();
 for(const l of v.lines){const w=wrap(l.desc,92);if(y+w.length*5>268){d.addPage();y=20;head()}w.forEach((s,i)=>put(s,X+3,y+i*5));put(n(l.qty),128,y,{a:'right'});put(n(l.price),158,y,{a:'right'});put(n(l.qty*l.price),R-3,y,{a:'right'});y+=w.length*5+1.5;d.setDrawColor('#d9dbe1');d.setLineWidth(.2);d.line(X,y,R,y);y+=5.5}
 if(y>205){d.addPage();y=22}
 const row=(a,s,o={})=>{put(a,122,y,o);put(s,R-3,y,{...o,a:'right'});y+=o.z?8:6};
 y+=2;row('Subtotal',n(t.sub));if(t.disc)row('Discount','−'+n(t.disc));if(int(v.delivery))row('Delivery',n(v.delivery));if(v.vat)row('VAT 16%',n(t.vat));
 y+=2;row('Total','KSh '+n(t.total),{b:1,z:15});
 for(const p of v.payments||[])row('Paid '+day(p.date).replace(/ \d{4}$/,''),'−'+n(p.amount),{c:'#54565f'});
 if(t.paid&&!v.void){y+=2;row(t.due?'Balance due':'Paid in full',t.due?'KSh '+n(t.due):'',{b:1,z:13,c:t.due?'#c32526':'#0c6b38'})}
 y+=6;if(b.pay&&t.due&&!v.void){put('How to pay',X,y,{b:1});y+=5.5;for(const w of wrap(b.pay+(b.pay.includes(v.no)?'':'\nReference: '+v.no),R-X)){put(w,X,y);y+=5}y+=3}
 if(v.notes){for(const w of wrap(v.notes,R-X)){if(y>275){d.addPage();y=20}put(w,X,y);y+=5}}
 const N=d.getNumberOfPages();for(let i=1;i<=N;i++){d.setPage(i);d.setFillColor('#c32526');d.rect(0,293,210,4,'F');put(b.footer||'Look good! Feel good!',X,287,{z:10,c:'#54565f'});if(N>1)put(`Page ${i} of ${N}`,R,287,{z:10,a:'right',c:'#54565f'})}
 return d.output('blob')}
