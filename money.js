// All the sums: costs, margins and invoice totals, in whole shillings. No page code in here.
const int=v=>Math.max(0,Math.round(+v||0));
export const garmentCost=(c,g,front,back)=>{const x=c?.items?.[g];if(!x||!int(x.blank))return null;return int(x.blank)+(front?int(x.front):0)+(back?int(x.back):0)+int(c.packing)};
export const sides=i=>{try{const s=JSON.parse(i.design).sides;return[!!s.front?.length,!!s.back?.length]}catch(e){return[true,true]}};
export const qty=i=>Object.values(i.sizes||{}).reduce((a,b)=>a+int(b),0);
export function orderCost(o,costs){ // saved costs win over the estimate from today's cost list
 if(o.cost)return{goods:int(o.cost.goods),delivery:int(o.cost.delivery),other:int(o.cost.other),saved:true,missing:[]};
 let goods=0;const missing=[];for(const i of o.items||[]){const u=garmentCost(costs,i.garment,...sides(i));if(u===null)missing.push(i.garment);else goods+=u*qty(i)}
 return{goods,delivery:int(o.deliveryFee),other:0,saved:false,missing}}
export const margin=(sales,cost)=>({profit:sales-cost,pct:sales>0?(sales-cost)/sales*100:0});
export function totals(v){ // invoice: discount comes off the goods, VAT is added on top
 const sub=(v.lines||[]).reduce((a,l)=>a+int(l.qty)*int(l.price),0),disc=Math.min(int(v.discount),sub),net=sub-disc+int(v.delivery),vat=v.vat?Math.round(net*.16):0,total=net+vat,paid=(v.payments||[]).reduce((a,p)=>a+int(p.amount),0);
 return{sub,disc,net,vat,total,paid,due:Math.max(0,total-paid)}}
export function status(v,today){const t=totals(v);return v.void?'Cancelled':t.total>0&&t.due==0?'Paid':v.due&&v.due<today?'Overdue':t.paid>0?'Part paid':'Unpaid'}
export const suggest=(cost,target)=>target>=100?null:Math.ceil(cost/(1-target/100)/50)*50;
export {int};
