// Where the orders page reads and saves: Firestore, or a sample store when testing on localhost.
import {initializeApp} from 'firebase/app';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from 'firebase/auth';
import {getFirestore,collection,query,orderBy,limit,onSnapshot,doc,getDocs,updateDoc,setDoc,writeBatch,runTransaction,serverTimestamp} from 'firebase/firestore';
export const demo=location.hostname=='localhost'&&location.hash=='#sample';
const app=initializeApp(CONFIG.firebase),auth=getAuth(app),db=getFirestore(app);
const rows=s=>s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));
const live={
 user:()=>auth.currentUser?.email||'This account',
 signIn:()=>signInWithPopup(auth,new GoogleAuthProvider()),signOut:()=>signOut(auth),onUser:f=>onAuthStateChanged(auth,f),
 orders:(n,ok,no)=>onSnapshot(query(collection(db,'orders'),orderBy('created','desc'),limit(n)),s=>ok(rows(s)),no),
 invoices:(n,ok,no)=>onSnapshot(query(collection(db,'invoices'),orderBy('number','desc'),limit(n)),s=>ok(rows(s)),no),
 setting:(k,ok,no)=>onSnapshot(doc(db,'settings',k),s=>ok(s.exists()?s.data():{}),no),
 saveSetting:(k,v)=>setDoc(doc(db,'settings',k),v),
 updateOrder:(id,u)=>updateDoc(doc(db,'orders',id),u),
 async deleteOrder(id){const s=await getDocs(collection(db,'orders',id,'pictures')),w=writeBatch(db);s.docs.forEach(d=>w.delete(d.ref));w.delete(doc(db,'orders',id));await w.commit()},
 pictures:async id=>(await getDocs(collection(db,'orders',id,'pictures'))).docs.map(d=>({id:d.id,data:d.data().data})),
 // numbers are handed out one at a time, so two invoices can never share one
 newInvoice:inv=>runTransaction(db,async t=>{const c=doc(db,'settings','counter'),s=await t.get(c),n=(s.exists()?s.data().invoice||0:0)+1,id='INV-'+String(n).padStart(4,'0');
  if(inv.orderId){const o=doc(db,'orders',inv.orderId),p=await t.get(o);if(p.data()?.invoice)return p.data().invoice;t.update(o,{invoice:id})}
  t.set(c,{invoice:n});t.set(doc(db,'invoices',id),{...inv,no:id,number:n,created:serverTimestamp()});return id}),
 updateInvoice:(id,u)=>updateDoc(doc(db,'invoices',id),u)
};
function sample(){const D={orders:[],invoices:[],settings:{},pics:{}},W=[];const tell=()=>W.forEach(f=>f());const w=f=>{W.push(f);setTimeout(f);return()=>W.splice(W.indexOf(f),1)};const c=o=>JSON.parse(JSON.stringify(o));
 window.kladiDemo=D;D.tell=tell;
 return{user:()=>'sample',signIn:async()=>{},signOut:async()=>{},onUser:f=>setTimeout(()=>f({email:'sample'})),orders:(n,ok)=>w(()=>ok(c(D.orders))),invoices:(n,ok)=>w(()=>ok(c(D.invoices).sort((a,b)=>b.number-a.number))),setting:(k,ok)=>w(()=>ok(c(D.settings[k]||{}))),
 saveSetting:async(k,v)=>{D.settings[k]=c(v);tell()},updateOrder:async(id,u)=>{Object.assign(D.orders.find(o=>o.id==id),c(u));tell()},deleteOrder:async id=>{D.orders=D.orders.filter(o=>o.id!=id);tell()},pictures:async id=>D.pics[id]||[],
 newInvoice:async i=>{const n=(D.settings.counter?.invoice||0)+1,id='INV-'+String(n).padStart(4,'0');D.settings.counter={invoice:n};D.invoices.push({...c(i),id,no:id,number:n});if(i.orderId)D.orders.find(o=>o.id==i.orderId).invoice=id;tell();return id},updateInvoice:async(id,u)=>{Object.assign(D.invoices.find(o=>o.id==id),c(u));tell()}}}
export const store=demo?sample():live;
