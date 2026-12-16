'use strict';
// This file's IDs describe published comparisons, never private, same-minute quote series.
const publishedRows=parseCSV(billCSV);
function readPublished(text){
 const [fields,...rows]=parseCSV(text);
 const signature=row=>JSON.stringify(row);
 if(signature(fields)!==signature(publishedRows[0]))throw Error('Use the price template header.');
 const checked=new Set(publishedRows.slice(1).map(signature));
 if(rows.length!==checked.size||!rows.every(row=>checked.delete(signature(row))))throw Error('The published comparisons have changed. Download the original file again or use the blank template for new quotes.');
 const sets=new Map();
 for(const row of rows){
  const [key,date,basis,city,outlet,basket,km,platform]=row;
  const [base,delivery,other,tax,discount,expected,bill,diff,above]=row.slice(8,17).map(n=>Math.round(100*Number(n)));
  const calculated=base+delivery+other+tax-discount;
  if(calculated!==expected||bill-calculated!==diff)throw Error('Mismatched charge totals.');
  const item={key,date,basis,city,outlet,basket,km,platform,id:names.get(norm(platform)),base,delivery,other,tax,discount,calculated,bill,diff,above,conditions:row[17],source:row[18],url:row[19]};
  if(!sets.has(key))sets.set(key,[]);
  sets.get(key).push(item)
 }
 for(const items of sets.values()){
  items.sort((a,b)=>a.bill-b.bill);
  if(items.some(x=>x.id==null||x.above!==x.bill-items[0].bill))throw Error('Price spread could not be verified.');
 }
 return [...sets.values()].sort((a,b)=>a[0].key.localeCompare(b[0].key))
}
const studies=readPublished(billCSV),tests=studies.filter(a=>a[0].basis==='Checkout date'),surveys=studies.filter(a=>a[0].basis==='Report date');
function surveyStats(groups){
 return [1,0].map(id=>{
  const rows=groups.map(g=>g.find(r=>r.id===id));
  const total=rows.reduce((s,r)=>s+r.bill,0);
  return {name:profiles[id].name,total,avg:Math.round(total/rows.length),wins:rows.filter(r=>!r.above).length}
 })
}
function sourceBill(items){
 const a=items[0],last=items.at(-1),date=new Date(a.date).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const win=last.bill-a.bill,share=(100*win/last.bill).toFixed(1);
 const nonzero=items.filter(r=>r.diff);
 const chart=items.map((r,j)=>`<div class="receiptRow">${mark(profiles[r.id])}<div><div class="receiptValue"><b>${esc(r.platform)}</b><strong>${rupees(r.bill)}</strong></div><div class="receiptBar"><i style="width:${100*r.bill/last.bill}%;background:${j?'var(--bar)':'#f5b538'}"></i></div></div><span>${j?'+'+rupees(r.above):'Lowest'}</span></div>`).join('');
 const title=a.basis==='Report date'?a.outlet:a.basket;
 const detail=[a.city,a.basis==='Report date'?a.km+' km':a.outlet,a.basis==='Report date'?'Report of '+date:date].join(' · ');
 const verdict=`<section class="saving"><small>Lowest reported checkout</small><strong>${rupees(a.bill)}</strong><b>${a.platform}</b><p>${rupees(win)} less than ${last.platform} for this basket, a saving of ${share}%.</p></section>`;
 const costTable=table(['App','Food','Delivery','Other fees','Tax','Discount','Calculated','Reported'],items.map(r=>[r.platform,...[r.base,r.delivery,r.other,r.tax,r.discount,r.calculated].map(rupees),'<b>'+rupees(r.bill)+'</b>']));
 const delta=nonzero.length?'Reported minus calculated amounts are '+nonzero.map(r=>r.platform+' '+(r.diff<0?'−':'+')+rupees(Math.abs(r.diff))).join(', ')+'. The source does not explain the differences.':'Every listed component adds up to the reported total.';
 return `<div class="receiptGrid">${verdict}${box(esc(title),fine(esc(detail))+chart,'comparison')}</div>`+
 box('Bill breakdown',fine('Food + delivery + other fees + tax − discount = calculated total. Other fees include packaging and platform charges. Rankings use reported checkout totals.')+costTable+fine(delta)+
 (a.basis==='Checkout date'?fine(items.map(r=>'<b>'+r.platform+'</b> · '+esc(r.conditions)).join('　')):fine('The survey groups quotes by restaurant and city. It omits individual items, account benefits and the exact time.'))+
 fine(ext(a.url,a.source)+' · Historical comparison only. Prices and eligible offers can change.'))
}
function surveyPanel(groups){
 const data=surveyStats(groups),[sw,zo]=data;
 const low=sw.total<zo.total?sw:zo;
 const summary=`${sw.name} was cheaper in ${sw.wins} of ${groups.length} comparisons and ${zo.name} in ${zo.wins}. ${low.name} had the lower combined total by ${rupees(Math.abs(sw.total-zo.total))}.`;
 return box('Survey results · '+(state.surveyCity||'All five cities'),fine(summary)+table(['App','Lowest bills','Mean bill','Combined total'],data.map(x=>[x.name,x.wins,rupees(x.avg),rupees(x.total)]))+fine('Each survey row counts once. All 50 app totals in the full May 2023 sample reconcile. These results describe this sample only.'))
}
function publishedPage(){
 const imported=state.prices.length;
 const tabs=[[0,'2026 checkout tests'],[1,'2023 restaurant survey'],...(imported?[[2,'My prices']]:[])];
 const nav=`<div class="billTabs">${tabs.map(([mode,label])=>`<button data-bills="${mode}" aria-pressed="${state.priceMode===mode}">${label}</button>`).join('')}</div>`;
 if(state.priceMode===2&&imported)return nav+privatePricePage();
 const survey=state.priceMode===1;
 const groups=survey?surveys.filter(a=>!state.surveyCity||a[0].city===state.surveyCity):tests;
 const field=survey?'surveyIndex':'testIndex';
 if(!groups[state[field]])state[field]=0;
 const intro=lead('Basket prices','57 published bills · 27 comparisons · historical prices',`<div class="flow">${btn('publicDownload',icon('download')+' Price CSV','primary')}${btn('priceLoad','Import prices')}${btn('priceTemplate','Blank template')}</div>`);
 const city=survey?pick('surveyCity','City',[['','All cities'],...[...new Set(surveys.map(g=>g[0].city))].sort().map(c=>[c,c])],state.surveyCity):'';
 const selector=pick(field,survey?'Restaurant':'Basket',groups.map(([r],i)=>[i,r.city+' · '+r.outlet]),state[field]);
 return intro+`<div class="billControls">${nav}${city}${selector}</div>`+sourceBill(groups[state[field]])+(survey?surveyPanel(groups):fine('These two tests include different membership benefits and promotions. Open the 2023 restaurant survey for five cities, including Chennai.'))
}
