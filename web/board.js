'use strict';
const storefronts=[
  "https://apps.apple.com/in/app/zomato-food-delivery-dining/id434613896",
  "https://apps.apple.com/in/app/swiggy-food-instamart-dineout/id989540920",
  "https://apps.apple.com/in/app/magicpin-food-fashion-delivery/id1171775851",
  "https://apps.apple.com/in/app/digihaat-by-ondc/id6736940618",
  "https://apps.apple.com/in/app/eatsure-food-delivery/id808796222",
  "https://apps.apple.com/in/app/dominos-pizza/id523106486",
  "https://apps.apple.com/in/app/pizza-hut-india-delivery-app/id1597873835",
  "https://apps.apple.com/in/app/kfc-india-online-ordering-app/id915824379",
  "https://apps.apple.com/in/app/burger-king-india/id1516627543",
  "https://apps.apple.com/in/app/mcdelivery-india-west-south/id920750178",
  "https://apps.apple.com/in/app/zepto-cafe-fresh-food-in-mins/id6683306445",
  "https://apps.apple.com/in/app/bistro-food-in-minutes/id6670203019",
  "https://apps.apple.com/in/app/swish-10-min-food-delivery/id6504881715",
  "https://apps.apple.com/in/app/eatclub-food-delivery-app/id1535583068",
  "https://apps.apple.com/in/app/toing-food-delivery/id6748918399",
  "https://apps.apple.com/in/app/ownly-food-delivery-app/id6747476494"
];
const catalogue=storefronts.map(u=>Number(u.split('/id')[1]));
const archiveLink='https://apps.appfollow.io/ios/zepto-cafe-fresh-food-in-mins/6683306445?country=in';
// Values shown on India storefronts reviewed 14 Dec 2026. Counts in K and M are rounded by Apple.
// Zepto Café (index 10) has an archived India AppFollow listing, updated 04 Jun 2026.
const saved=[[6300000,4.7],[2100000,4.4],[11000,3.7],[460,3.9],[50000,4.5],[1000000,4.7],[68000,4.4],[186000,4.6],[97000,4.8],[34000,4.1],[3910,4.6],[62000,4.7],[13000,4.7],[153000,4.7],[146000,4.5],[31000,4.6]];
const snapshot=saved.map(([count,stars],id)=>({id,count,stars,source:id===10?'Archive':'Saved',date:id===10?'Jun 2026':'14 Dec 2026',link:id===10?archiveLink:storefronts[id]}));
let includeSaved=false;
let ratings=snapshot,view='orders',sort='count',status='loading',checked='',busy=false,lastAttempt=0;
function ratingRanks(rows,field,group=null){
 const applicable=rows.filter(row=>!group||profiles[row.id].group===group);
 const hasCurrent=!includeSaved&&rows.some(r=>r.fetched);
 const good=applicable.filter(r=>!hasCurrent||r.fetched).sort((a,b)=>b[field]-a[field]||b.count-a.count||a.id-b.id);
 const missing=applicable.filter(r=>hasCurrent&&!r.fetched);
 return good.map(r=>({...r,place:1+good.findIndex(x=>x[field]===r[field]),n:good.length})).concat(missing.map(r=>({...r,place:null,n:good.length})));
}
function normalizeRows(payload){
 const match=new Map();
 if(payload?.country!=='IN'||!Array.isArray(payload.rows)||!Number.isFinite(Date.parse(payload.checked))||Math.abs(Date.parse(payload.checked)-Date.now())>20*60000)return [];
 for(let row of payload.rows){
 const id=catalogue.indexOf(row.id);
 if(id<0||!Number.isSafeInteger(row.count)||row.count<1||!Number.isFinite(row.stars)||row.stars<1||row.stars>5)continue;
 match.set(id,{id,count:row.count,stars:Math.round(row.stars*100)/100,source:'Apple India',date:payload.checked,fetched:true,link:storefronts[id]});
 }
 return [...match.values()];
}
function ratingText(count,full=false){
 if(full)return count.toLocaleString('en-IN');
 if(count>=1000000)return +(count/1000000).toFixed(2)+'M';
 if(count>=1000)return +(count/1000).toFixed(1)+'K';
 return count.toString()
}
const starText=r=>r.stars.toFixed(r.fetched?2:1);
function checkedText(d){return new Date(d).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'})+' IST'}
function setSnapshot(data,fresh){
 const latest=data.history.at(-1)?.day;
 const measured=data.history.filter(r=>r.day===latest).map(r=>{
  const id=catalogue.indexOf(r.id);
  return {id,count:r.count,stars:r.stars,source:fresh?'Apple India':'India snapshot',date:r.checked,fetched:true,link:storefronts[id]};
 }).filter(r=>r.id>=0);
 if(!measured.length)throw Error('No valid ratings.');
 ratings=snapshot.map(r=>measured.find(m=>m.id===r.id)||r);
 checked=measured[0].date;status=fresh?'ok':'saved';
}
setSnapshot(OL_DATA,false);
function syncLine(){
 const count=ratings.filter(r=>r.fetched).length;
 let msg=busy?'Checking Apple India…':status==='failed'?'Update failed · last read '+checkedText(checked):
   count+'/16 '+(status==='ok'?'updated':'saved')+' · '+checkedText(checked);
 if(includeSaved&&count&&count<16)msg+=' · '+(16-count)+' saved';
 $('#sync').textContent=view==='orders'?'Published totals · '+fy(yi):'India App Store · '+msg;
 $('#statusarea').classList.toggle('online',view==='apps'&&!!count&&!busy&&status==='ok');
 $('#check').disabled=busy;$('#check').classList.toggle('spinning',busy);
}
async function refreshStore(){
 if(busy)return;
 if(!OL_SERVER){
  show('Refresh India ratings','<p>This file contains the saved India App Store readings from '+checkedText(checked)+'.</p><p>To check the latest ratings, open the project folder in VS Code and run <b>python start.py</b> in the terminal. The local dashboard will open in your browser.</p>');
  return;
 }
 busy=true;lastAttempt=Date.now();syncLine();window.redrawStudio?.();
 try{
  const res=await fetch('/api/india',{headers:{'X-OrderLane':'lookup'},cache:'no-store',signal:AbortSignal.timeout(24000)});
  if(!res.ok)throw Error('Lookup unavailable');
  const data=await res.json();
  if(!normalizeRows(data).length)throw Error('No matching listings');
  setSnapshot(data,true);window.updateHistory?.(data);
 }catch{status='failed'}
 finally{busy=false;render()}
}
const rated=(id,field=sort,group=null)=>ratingRanks(ratings,field,group).find(r=>r.id===id);
const metricValue=(r,by)=>by==='count'?ratingText(r.count):starText(r)+' ★';
const twoOrders=()=>profiles.map(p=>({id:p.id,place:p.id<2?p.id+1:null,value:p.id<2?cr(series[p.id].orders[yi])+' Cr':'—'}));
function sidebar(){
 const isOrders=view==='orders', sorted=isOrders?twoOrders():ratingRanks(ratings,sort);
 $('#rankby').value=isOrders?'orders':sort;
 const rows=sorted.map(r=>{
 const p=profiles[r.id], unavailable=!r.place, value=isOrders?r.value:unavailable?'—':metricValue(r,sort);
 const desc=(r.place?'Rank '+r.place:'Unranked')+' '+p.name+' · '+value;
 return `<button class="row" aria-label="${desc}" data-p="${p.id}" aria-pressed="${selected===p.id}"><small>${r.place||'—'}</small>${mark(p)}<span>${p.name}${!isOrders&&!r.fetched&&r.place&&(p.id===10||ratings.some(z=>z.fetched))?' †':''}</span><b>${value}</b></button>`;
 }).join('');
 $('#board').innerHTML=rows;
 const n=ratings.filter(r=>r.fetched).length;
 $('#archivetoggle').hidden=isOrders||!n||n===16;
 $('#boardnote').textContent=isOrders?'— No annual order count found':n?(n<16?(includeSaved?'† Saved listing · dates vary':'— No listing returned'):'Apple India · iOS only'):'† Archived India listing · Jun 2026';
}
function kpi(iconName,label,val,detail){
 return `<div class="kpi" title="${esc(detail)}"><span class="bubble">${icon(iconName)}</span><div><small>${label}</small><strong>${val}</strong></div></div>`
}
function appKPIs(p){
 const r=rated(p.id),groupRank=rated(p.id,sort,p.group);
 const by=sort==='count'?'rating count':'star score';
 const archived=!r.fetched?'Saved':'India iOS';
 $('#metrics').setAttribute('aria-label',p.name+' App Store data');
 $('#metrics').innerHTML=kpi('star','Average rating',starText(r)+' <em>/ 5</em>','App Store star score · '+archived)+
 kpi('users','Total ratings',ratingText(r.count),'Apple India · '+ratingText(r.count,true)+' ratings · '+archived)+
 kpi('cup','Overall rank',r.place?'#'+r.place+' <em>/ '+r.n+'</em>':'—','Rank by '+by+' across tracked apps')+
 kpi('grid','Category rank',groupRank.place?'#'+groupRank.place+' <em>/ '+groupRank.n+'</em>':'—',p.group+' rank by '+by)
}
function sameCategory(p){
 const members=ratingRanks(ratings,'stars',p.group);
 return `<section class="chart comps"><div class="chead"><h2>Category ratings</h2><button data-do="storeSources" aria-label="See all ratings">${icon('expand')}</button></div><p class="caption">${p.group} apps · stars out of 5</p>
 <div class="compbars">${members.map(r=>`<button class="compare ${r.id===selected?'highlight':''}" data-p="${r.id}"><span>${profiles[r.id].name.replace(' India','').replace(' by Rapido','')}</span><i><b style="width:${r.place?r.stars/5*100:0}%"></b></i><strong>${r.place?starText(r):'—'}</strong></button>`).join('')}</div></section>`;
}
function reportCard(p){
 const note=p.id===0?'Includes cancelled orders. Blinkit retail orders are excluded.':p.id===1?'Completed orders only. Grocery delivery and dining are excluded.':p.detail;
 return `<section class="chart figure"><div class="chead"><h2>${p.name}</h2><button data-do="current" aria-label="Read app profile">${icon('expand')}</button></div><p class="caption">${p.when} · reported figure</p><div class="evidence"><strong>${p.value}</strong><b>${p.measure}</b></div><p class="details">${note}</p><div class="citation">${ext(p.url,p.source)}</div></section>`
}
function overall(){
 let i=view==='orders'?yi:4;
 return `<section class="chart brief"><div class="chead"><h2>Reported orders</h2><button data-do="trend" aria-label="See orders by year">${icon('expand')}</button></div><p class="caption">${fy(i)} · India</p>
 <div class="leaders">${series.map((s,j)=>`<button class="orderbar" data-goal="${j}"><span>${s.name}<b>${cr(s.orders[i])} Cr</b></span><i><b style="width:${s.orders[i]/series[0].orders[i]*100}%;background:${s.color}"></b></i></button>`).join('')}</div>
 <button class="compareall" data-goal="0">Compare annual orders</button></section>`
}
const activityTags=['','', 'Food + logistics/day','All orders to date','Coverage','Active users/mo','Operator revenue','Operator revenue','Delivery mix','Digital sales mix','Peak orders/day','Daily milestone','Monthly orders','Orders/day','Availability','Bengaluru/day'];
const reportDates=['','','Oct 2024','Apr 2025','Undated','Q2 FY26','Q4 FY26','Q4 FY26','FY26','May 2026','Feb 2025','Q1 FY27','2026','Mar 2022','Q2 FY27','Sep 2026'];
function render(){
 const p=profiles[selected],orders=view==='orders',paired=orders&&selected<2;
 const a=document.activeElement?.closest('#board .row')?.dataset.p;
 const r=ratings[selected];
 document.body.dataset.view=view;
 $('#year').value=yi;
 $$('.choice [data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===view));
 $('#selectedapp').innerHTML=mark(p)+'<span>'+p.name+'<small>'+p.group+(p.id===9?' · West & South India':'')+'</small></span>';
 $('#selectedapp').setAttribute('aria-label','Read '+p.name+' details');
 if($('#rider').dataset.index!=selected){$('#rider').innerHTML=courier(p);$('#rider').dataset.index=selected}
 $('#metrics').classList.remove('other');$('.charts').hidden=!paired;$('#cards').hidden=paired;
 sidebar();syncLine();
 if(a!=null)$('#board [data-p="'+a+'"]')?.focus({preventScroll:true});
 if(paired){
  renderOrders();
  $('#guidance').textContent='Zomato includes cancellations. Swiggy reports completed orders. Only these two have annual series.';
 }else{
  appKPIs(p);
  if(orders){
    $('#metrics').setAttribute('aria-label',p.name+' · public figures from different periods');
    $('#metrics').innerHTML=kpi('bag',activityTags[p.id],p.value,p.measure+' · '+p.when)+kpi('calendar','Figure period',reportDates[p.id],p.when)+kpi('star',r.fetched?'iOS stars':'Saved stars',starText(r)+' <em>/ 5</em>','iOS star rating')+kpi('users',r.fetched?'iOS ratings':'Saved ratings',ratingText(r.count),'Number of ratings in the India listing');
    $('#metrics').classList.add('other');
    $('#guidance').textContent='No '+short(yi)+' national total for '+p.name+'. Its separate public figure is shown for the period indicated.';
  }else{
    $('#guidance').textContent=(r.fetched?'':(selected===10?'Archived June 2026 rating. ':'Saved ratings. '))+'Ranks use iOS '+(sort==='count'?'rating counts':'star scores')+'. Ratings do not measure orders or sales.';
  }
  $('#cards').innerHTML=reportCard(p)+sameCategory(p)+overall();
 }
 window.redrawStudio?.();
}
function changeMode(m){view=m;render()}
function jump(id,mode){
 window.goHome?.();
 dlg.close();selected=Number(id);view=mode;render();
 if(window.innerWidth<=900)window.scrollTo({top:0,behavior:'instant'});
}
function storeSources(){
 const rows=ratingRanks(ratings,sort);
 show('India App Store data',`<p>Ordered by ${sort==='stars'?'average rating':'number of ratings'}. The table lists every app checked, including those with no result in this snapshot. Saved counts reflect the precision published by the source.</p>
 ${table(['Rank','App','Stars','Ratings','Data as of','Source'],rows.map(r=>[r.place||'—','<button class="yr" data-jump="'+r.id+'">'+profiles[r.id].name+'</button>',starText(r),r.fetched?ratingText(r.count,true):ratingText(r.count),r.fetched?checkedText(r.date):r.date,ext(r.link,r.id===10&&!r.fetched?'AppFollow archive':'Apple India')]))}
 <div class="dual"><button class="minor" data-do="sources">Method</button><button class="primary" data-do="ratingsCSV">Export ratings</button></div>`,'wide')
}
glyph.star='M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1Z';
glyph.refresh='M20 10a8 8 0 0 0-14-4l-2 3m0-6v6h6M4 14a8 8 0 0 0 14 4l2-3m0 6v-6h-6';
$('#check').innerHTML=icon('refresh');
$('#includeArchive').onchange=e=>{includeSaved=e.target.checked;render()};
$('#board').addEventListener('click',e=>{if(e.target.closest('.row')&&innerWidth<=900)window.scrollTo({top:0,behavior:'instant'})});
$('#rankby').onchange=e=>{if(e.target.value==='orders')changeMode('orders');else{sort=e.target.value;changeMode('apps')}};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-mode],[data-jump],[data-goal]');if(!b)return;
 if('mode'in b.dataset)changeMode(b.dataset.mode);
 if('jump'in b.dataset)jump(b.dataset.jump,'apps');
 if('goal'in b.dataset){if(view==='apps')yi=4;jump(b.dataset.goal,'orders')}
});
Object.assign(actions,{refreshStore,storeSources,current:()=>{group='All';search='';pid=selected;apps()},directory:()=>$('#board').scrollIntoView({block:'start'}),ratingsCSV:()=>download('OrderLane_India_App_Ratings',[['App','Category','Rating_count','Stars','Rank_by_count','Rank_by_stars','Source','As_of','Link','Metric_scope'],...ratingRanks(ratings,sort).map(r=>[profiles[r.id].name,profiles[r.id].group,r.count,starText(r),rated(r.id,'count').place,rated(r.id,'stars').place,r.source,r.date,r.link,r.fetched?'App Store India, not orders':'Saved iOS ratings, may be rounded, not orders'])])});
render();
const checkDue=()=>{if(!document.hidden&&Date.now()-lastAttempt>=15*60000)refreshStore()};
if(OL_SERVER){setInterval(checkDue,15000);document.addEventListener('visibilitychange',checkDue)}

