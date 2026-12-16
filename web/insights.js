'use strict';
const minusDay=(day,n=1)=>new Date(Date.parse(day)-n*86400000).toISOString().slice(0,10);
const todayIN=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
const mean=a=>a.reduce((s,n)=>s+n,0)/a.length;
const gap=i=>(series[0].orders[i]-series[1].orders[i])/10;
function gapText(i){
 if(!i)return 'Zomato reported '+gap(i).toFixed(2)+' crore more orders than Swiggy in '+short(i)+'.';
 const d=gap(i)-gap(i-1);
 return `Zomato’s reported lead ${d>0?'widened':'narrowed'} by ${Math.abs(d).toFixed(2)} crore orders, from ${gap(i-1).toFixed(2)} crore in ${short(i-1)} to ${gap(i).toFixed(2)} crore in ${short(i)}.`
}
function fitLine(values){
 const n=values.length,xbar=(n-1)/2,ybar=mean(values),ss=n*(n*n-1)/12;
 const slope=values.reduce((s,y,i)=>s+(i-xbar)*(y-ybar),0)/ss;
 const at=x=>ybar+slope*(x-xbar);
 const error=Math.sqrt(values.reduce((s,y,i)=>s+(y-at(i))**2,0)/(n-2));
 const t=[0,0,0,12.706,4.303,3.18245,2.776,2.571,2.447,2.365,2.306,2.262,2.228,2.201,2.179,2.160,2.145,2.131,2.12,2.11,2.101,2.093,2.086,2.08,2.074,2.069,2.064,2.06,2.056,2.052,2.048][n];
 const prediction=at(n),radius=t*error*Math.sqrt(1+1/n+(n-xbar)**2/ss);
 return {prediction,lo:prediction-radius,hi:prediction+radius,slope}
}
function forecast(values,stars=false){
 const clamp=v=>Math.max(stars?1:0,Math.min(stars?5:Infinity,v));
 let a=[],b=[];
 for(let j=stars?7:3;j<values.length;j++){
  a.push(Math.abs(values[j]-clamp(fitLine(values.slice(0,j)).prediction)));
  b.push(Math.abs(values[j]-values[j-1]));
 }
 const {prediction,lo,hi,slope}=fitLine(values);
 return {prediction:clamp(prediction),lo:clamp(lo),hi:clamp(hi),slope,mae:mean(a),base:mean(b),tests:a.length}
}
function streak(rows,id){
 const byDay=new Map(rows.filter(r=>r.id===id).map(r=>[r.day,r.stars]));
 let d=todayIN(),values=[];
 if(!byDay.has(d))d=minusDay(d);
 while(byDay.has(d)&&values.length<30){values.unshift(byDay.get(d));d=minusDay(d)}
 return values
}
function shifts(history,field,day=todayIN()){
 const current=history.filter(r=>r.day===day),past=history.filter(r=>r.day===minusDay(day));
 const a=current.filter(r=>past.some(p=>p.id===r.id)),b=past.filter(p=>a.some(r=>p.id===r.id));
 const rank=(group,v)=>1+group.filter(q=>q[field]>v[field]).length;
 return a.map(r=>{const p=b.find(x=>x.id===r.id);return {...r,change:rank(b,p)-rank(a,r),rank:rank(a,r),starsDiff:r.stars-p.stars,countDiff:r.count-p.count}})
}
function peerModel(input,id){
 const rows=input.filter(r=>r.fetched);
 if(rows.length<6||!rows.some(r=>r.id===id))return null;
 const vector=r=>[Math.log10(r.count),r.stars];
 const m=[0,1].map(k=>mean(rows.map(r=>vector(r)[k])));
 const sd=m.map((v,k)=>Math.sqrt(mean(rows.map(r=>(vector(r)[k]-v)**2)))||1);
 const points=rows.map(r=>vector(r).map((v,k)=>(v-m[k])/sd[k]));
 const dist=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
 let centers=[points[0]];
 for(let i=0;i<2;i++)centers.push(points.reduce((a,b)=>Math.min(...centers.map(c=>dist(c,a)))>=Math.min(...centers.map(c=>dist(c,b)))?a:b));
 const classify=p=>{const d=centers.map(c=>dist(c,p));return d.indexOf(Math.min(...d))};
 for(let t=0;t<25;t++)centers=centers.map((c,i)=>{const group=points.filter(p=>classify(p)===i);return group.length?[0,1].map(k=>mean(group.map(p=>p[k]))):c});
 const group=classify(points[rows.findIndex(r=>r.id===id)]);
 return rows.filter((r,i)=>group===classify(points[i]))
}
const priceFields=['time_ist','platform','city','outlet','item','variant','quantity','subtotal','fees','tax','discount'];
const reviewFields=['date','platform','stars','review'];
function csvObjects(input,fields){
 const [h,...rows]=parseCSV(input);
 if(!h||h.join(',')!==fields.join(',')||!rows.length||rows.length>20000)throw Error('Use the template header and 1 to 20,000 rows.');
 return rows.map((row,i)=>{
 const get=k=>row[fields.indexOf(k)],id=names.get(norm(get('platform')));
 if(id==null||row.length!==h.length||row.some(s=>!s))throw Error('Check row '+(i+2)+' for missing fields or an unknown platform.');
 return {...Object.fromEntries(fields.map(k=>[k,get(k)])),id,line:i+2}
 })
}
function parsePrices(text){
 const data=csvObjects(text,priceFields),sets=new Map();
 for(const x of data){
 const fail=()=>{throw Error('Check row '+x.line+' for an invalid time, duplicate quote, quantity or price.')};
 const date=new Date(x.time_ist+'Z');
 if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x.time_ist)||!isFinite(+date)||date.toISOString().slice(0,16)!==x.time_ist||date.getTime()>Date.now()+19800000||!/^[1-9]\d{0,3}$/.test(x.quantity))fail();
 for(let k of priceFields.slice(-4)){if(!/^\d{1,7}(\.\d\d?)?$/.test(x[k]))fail();x[k]=Math.round(Number(x[k])*100)}
 x.net=x.subtotal+x.fees+x.tax-x.discount;
 if(x.net<0||!x.subtotal)fail();
 const key=JSON.stringify(['time_ist','city','outlet','item','variant','quantity'].map(k=>x[k].toLowerCase().replace(/\s+/g,' ')));
 if(!sets.has(key))sets.set(key,[]);
 const a=sets.get(key);if(a.some(v=>v.id===x.id))fail();a.push(x);
 }
 const setsOK=[...sets.values()].filter(a=>a.length>=2).map(a=>a.sort((x,y)=>x.net-y.net));
 if(!setsOK.length)throw Error('No matching baskets. Match the IST minute, city, outlet, item, variant and quantity on two or more apps.');
 return {sets:setsOK,ignored:sets.size-setsOK.length}
}
const topics=['Delays','Support','Refunds','Missing items','Food quality','Fees & pricing','App issues'];
const tags=[/\b(delay\w*|late|wait\w*|slow|took hours?|hours? late)\b/,/\b(support|chatbot|customer care|agent|helpline|customer service)\b/,/\b(refund\w*|reimburs\w*|reversal|money back|charged twice)\b/,/\b(missing|incomplete|wrong (item|order)|never (arrived|delivered)|not (received|delivered))\b/,/\b(cold|quality|stale|spoilt|spoiled|rotten|hygiene|taste|uncooked)\b/,/\b(fee\w*|pric\w*|expensive|costly|charge\w*|overpriced)\b/,/\b(crash\w*|bug\w*|error|glitch\w*|login|otp|hang\w*|stuck|freez\w*)\b/];
function analyseReview(date,stars,review){
 const words=review.toLowerCase().replace(/[’']/g,'').match(/[a-z]+/g)||[];
 const score=words.reduce((n,w,i)=>n+((Object.hasOwn(lexicon,w)?lexicon[w]:0)*(/^(no|not|never|didnt|isnt|dont|cant|wasnt|without)$/.test(words[i-1])?-1:1)),0);
 return {date,stars,sent:Math.sign(score),tags:tags.flatMap((test,i)=>test.test(words.join(' '))?[i]:[])}
}
function parseReviews(text){
 const rows=profiles.map(()=>[]);
 for(const x of csvObjects(text,reviewFields)){
 if(!/^20\d\d-\d\d-\d\d$/.test(x.date)||isNaN(Date.parse(x.date))||new Date(x.date).toISOString().slice(0,10)!==x.date||x.date>todayIN()||!/^[1-5]$/.test(x.stars))throw Error('Check date and stars on row '+x.line);
 rows[x.id].push(analyseReview(x.date,+x.stars,x.review))
 }
 return rows
}
function reviewStats(rows){
 const counts=values=>values.map(v=>rows.filter(r=>r.stars===v).length);
 const moods=([1,0,-1]).map(v=>rows.filter(r=>r.sent===v).length);
 const complaints=topics.map((name,i)=>({name,n:rows.filter(r=>r.sent<0&&r.tags.includes(i)).length})).sort((a,b)=>b.n-a.n);
 return {moods,stars:counts([5,4,3,2,1]),complaints}
}
