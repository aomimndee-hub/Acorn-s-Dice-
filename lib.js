import OBR from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";
export {OBR};
export const TYPES=["d4","d6","d8","d10","d12","d20","d100"];
export const MAX={d4:4,d6:6,d8:8,d10:10,d12:12,d20:20,d100:100};
export const CH="com.acorn.fate/msg",MODAL="com.acorn.fate/dice",LIMIT=12;
const rk=()=>"dr.rules."+OBR.room.id;
export const loadRules=()=>{try{return JSON.parse(localStorage.getItem(rk())||"{}")||{}}catch{return{}}};
export const saveRules=r=>{try{localStorage.setItem(rk(),JSON.stringify(r))}catch{}};
// ช่วงผลที่ต้องการ [a,b] หรือ null ถ้าสุ่มปกติ
export function range(rule,n){
  if(!rule||!rule.on)return null;
  const N=+rule.n;let a=1,b=n;
  switch(rule.op){
    case"lt":b=Math.min(n,N-1);break;
    case"le":b=Math.min(n,N);break;
    case"gt":a=Math.max(1,N+1);break;
    case"ge":a=Math.max(1,N);break;
    default:a=Math.max(1,N);b=Math.min(n,N);
  }
  return(a>b||(a===1&&b===n))?null:[a,b];
}
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
export function pick(n,rule){
  const r=range(rule,n);
  if(!r)return ri(1,n);
  const p=Math.max(0,Math.min(100,+rule.p||0));
  if(Math.random()*100<p)return ri(r[0],r[1]);
  const len=r[1]-r[0]+1,k=ri(1,n-len);
  return k<r[0]?k:k+len;
}
export function makePlan(q,rules){
  const rule=rules[q.pid]||(q.gm?null:rules["*"]);
  const dice=[];
  for(const t of TYPES){
    const c=Math.max(0,Math.min(LIMIT,q.dice[t]|0));
    for(let i=0;i<c&&dice.length<LIMIT;i++)dice.push({t,v:pick(MAX[t],rule)});
  }
  return{id:q.id,name:q.name,color:q.color,skin:q.skin||"acorn",mod:q.mod|0,seed:Math.floor(Math.random()*4e9),dice};
}
export function spec(p){
  const c={};p.dice.forEach(d=>c[d.t]=(c[d.t]||0)+1);
  return TYPES.filter(t=>c[t]).map(t=>c[t]+t).join("+")+(p.mod?(p.mod>0?"+":"−")+Math.abs(p.mod):"");
}
export function fmt(p){
  const s=p.dice.reduce((a,d)=>a+d.v,0)+p.mod;
  return p.dice.map(d=>d.v).join(" + ")+(p.mod?(p.mod>0?" + ":" − ")+Math.abs(p.mod):"")+" = "+s;
}
