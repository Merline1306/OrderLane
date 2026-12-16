'use strict';
function sections(){
 const ranked=ratingRanks(ratings,'count'),review=reviewRows(),current=ranked.filter(r=>r.fetched);
 const prices=state.prices.flatMap(basket=>basket.map(r=>[r.time_ist,profiles[r.id].name,r.city,r.outlet,r.item,r.variant,+r.quantity,...[r.subtotal,r.fees,r.tax,r.discount,r.net].map(v=>v/100)]));
 const ratingProjection=profiles.flatMap(p=>{const data=streak(state.hist,p.id);return data.length>=14?[[p.name,'Next day',data.length,'Stars',...forecastCells(data,true)]]:[]});
 function forecastCells(vals,isStars){
  const f=forecast(vals,isStars);
  return [f.prediction,f.lo,f.hi,f.mae,f.base,f.tests].map(v=>+v.toFixed(4))
 }
 return [
 ['Brief',['OrderLane India','Scope and method'],[
 ['Prepared',todayIN()+' · '+checkedText(new Date())],
 ['Store coverage',current.length+' of 16 India iOS listings at '+checkedText(checked)+'. Ranks are by count or mean stars, never sales. Saved values may be rounded.'],
 ['Order volume',gapText(4)],['Definitions',orderNote],
 ['Review sample',state.reviews?'Local CSV · aggregated in this tab.':'Featured India App Store reviews captured 15 Dec 2026. Small samples cannot represent all customers.'],
 ['Model','AFINN word scores and negation for sentiment. Topics may overlap. English text only.'],
 ['Forecast','Linear estimates with approximate 95% prediction intervals. MAE is rolling one-step mean absolute error vs last value. Five annual points give only two backtests.'],
 ['History','Most recent reading per app per IST day. Previous-day rank changes use only matched listings.'],
 ['Geography','Top three cities by Swiggy service in the 2025 review. A rank does not measure city volume.'],
 ['Pricing','57 historical bills from 27 comparisons. '+(prices.length?'Local quotes in INR are in Price quotes.':'Private quotes have not been loaded.')]
 ]],
 ['India ratings',['App','Category','Stars','Ratings','Count rank','Star rank','Source','As of','Link'],ranked.map(r=>[profiles[r.id].name,profiles[r.id].group,r.stars,r.count,r.place,rated(r.id,'stars').place,r.source,r.date,r.link])],
 ['Annual orders',['Year','App','Basis','Orders (Cr)','Users (M)','Growth %','Gap (Cr)','Source','Definition'],years.flatMap((v,i)=>series.map((s,j)=>[short(i),s.name,s.basis,+cr(s.orders[i]),s.users[i],i?+growth(s.orders,i):null,+gap(i).toFixed(2),urls.market,j?urls.scmp:urls.zom]))],
 ['Reviews',['App','Sample','Mean stars','Positive','Neutral','Negative','5 star','4 star','3 star','2 star','1 star',...topics,'Source'],review.flatMap((rows,i)=>{const s=reviewStats(rows);return rows.length?[[profiles[i].name,rows.length,+mean(rows.map(r=>r.stars)).toFixed(2),...s.moods,...s.stars,...topics.map(t=>s.complaints.find(c=>c.name===t).n),state.reviews?'Local CSV':reviewUrl(i)]]:[]})],
 ['Review months',['App','Month','Sample','Positive','Neutral','Negative'],review.flatMap((rows,i)=>[...new Set(rows.map(r=>r.date.slice(0,7)))].sort().map(m=>{const sub=rows.filter(r=>r.date.startsWith(m));return [profiles[i].name,m,sub.length,...reviewStats(sub).moods]}))],
 ['Cities',['Service','First','Second','Third','Period','Source'],citySets.map(s=>[s.label,...s.cities,'2025',citySource])],
 ['Forecast',['App','Period','Inputs','Units','Estimate','Lower 95%','Upper 95%','Trend MAE','Last MAE','Tests'],[...series.map(s=>[s.name,'FY27',5,'Crore',...forecastCells(s.orders.map(v=>v/10),false)]),...ratingProjection]],
 ['Daily history',['Day IST','App','Stars','Ratings','Read at UTC','Source'],state.hist.map(r=>[r.day,profiles[r.id].name,r.stars,r.count,r.checked,r.origin])],
 ['Movements',['Day IST','Measure','App','Rank','Rank change','Star change','Count change'],[...new Set(state.hist.map(r=>r.day))].flatMap(day=>['stars','count'].flatMap(k=>{const a=shifts(state.hist,k,day);return a.length>1?a.map(r=>[day,k,profiles[r.id].name,r.rank,r.change,+r.starsDiff.toFixed(2),r.countDiff]):[]}))],
 ['Refresh log',['Read at UTC','Origin','Listings'],state.runs.map(r=>[r.checked,r.origin,r.listings])],
 ['Coverage',['App','Reported figure','Metric','Period','Notes','Source','URL'],profiles.map(p=>[p.name,p.value,p.measure,p.when,p.detail,p.source,p.url])],
 ['Published prices',publishedRows[0].map(k=>k==='source_url'?'URL':k.replaceAll('_',' ')),publishedRows.slice(1).map(row=>row.map((v,i)=>(i===6||i>=8&&i<=16)&&v!==''?Number(v):v))],
 ['Price quotes',['Time IST','App','City','Outlet','Item','Variant','Qty','Subtotal','Fees','Tax','Discount','Total INR'],prices],
 ['Local orders',['Day','Checkout','City','Orders','Items','INR'],feed.rows.map(r=>[r.date,profiles[r.pid].name,r.city,r.orders,r.items??null,r.sales_inr==null?null:r.sales_inr/100])]
 ]
}
async function createBook(tables,lib){
 const book=new lib.Workbook();book.creator='OrderLane';
 for(const [title,header,rows] of tables){
  const sheet=book.addWorksheet(title,{views:[{state:'frozen',xSplit:1,ySplit:1}]});
  sheet.columns=header.map((h,i)=>({header:h,width:title==='Brief'&&i===1?90:Math.min(54,Math.max(14,h.length+4,...rows.slice(0,200).map(v=>String(v[i]??'').length+3)))}));
  sheet.addRows(rows);sheet.autoFilter={from:{row:1,column:1},to:{row:rows.length+1,column:header.length}};
  sheet.eachRow((row,k)=>{
   row.height=k===1?30:title==='Brief'||title==='Coverage'?54:22;
   row.eachCell((cell,index)=>{
    cell.font={name:'Calibri',size:11,bold:k===1,color:{argb:k===1?'FFFFFFFF':'FF153E40'}};
    cell.alignment={vertical:'middle',wrapText:title==='Brief'||title==='Coverage'};
    if(k===1||k%2===0)cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:k===1?'FF074344':'FFEAF6F2'}};
    if(typeof cell.value==='string'&&cell.value.startsWith('https://')&&['Source','Link','URL','Definition'].includes(header[index-1]))cell.value={text:'Open source',hyperlink:cell.value}
   })
  })
 }
 return book.xlsx.writeBuffer()
}
async function createPDF(tables,lib){
 const {PDFDocument,StandardFonts,rgb}=lib;
 const doc=await PDFDocument.create(),regular=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold);
 const dark=rgb(.027,.25,.259),light=rgb(.92,.966,.952),muted=rgb(.25,.38,.39),gold=rgb(1,.77,.32),white=rgb(1,1,1);
 const cells=Object.fromEntries(tables.map(([t,h,rows])=>[t,rows]));
 const clean=v=>String(v??'—').replace(/₹/g,'INR ').replace(/[^\x20-\xff‘’“”–—·]/g,' ');
 let p,y;
 function print(t,x,pos,size=10,font=regular,color=dark,width=510){
  const text=clean(t),w=font.widthOfTextAtSize(text,size);
  p.drawText(text,{x,y:pos,size:w>width?size*width/w:size,font,color})
 }
 function rect(x,y,width,height,color){p.drawRectangle({x,y,width,height,color})}
 function page(title){
  p=doc.addPage([595,842]);y=710;
  rect(0,742,595,100,dark);rect(0,738,595,4,gold);
  print('ORDERLANE     /     INDIA                                        '+todayIN()+'   '+checkedText(new Date()),38,808,10,bold,gold);
  print(title,38,766,25,bold,white);
  rect(38,46,519,1,light);print('OrderLane   /   India food delivery      ·      Public reports and India iOS listings',38,27,9,regular,muted);
  print(doc.getPageCount(),545,27,10,bold)
 }
 function paragraph(s){
  let line='';
  for(let w of clean(s).split(' ')){
   if(regular.widthOfTextAtSize(line+' '+w,10.5)>511){print(line,38,y,10.5,regular,muted);y-=15;line=''}
   line+=(line?' ':'')+w
  }
  print(line,38,y,10.5,regular,muted);y-=24
 }
 function title(t){print(t,38,y,14,bold);y-=21}
 function grid(cols,rows,widths){
  const scale=519/widths.reduce((s,v)=>s+v,0);
  [cols,...rows].forEach((row,i)=>{
   if(!i||i%2)rect(38,y-7,519,22,i?light:dark);
   let x=44;
   row.forEach((v,j)=>{print(v,x,y,9.3,i?regular:bold,i?dark:white,widths[j]*scale-12);x+=widths[j]*scale});
   y-=22
  });y-=17
 }
 page('India food delivery briefing');
 title('Who leads in reported orders?');paragraph(gapText(4)+' '+orderNote);
 grid(['Year','Zomato Cr','Swiggy Cr','Gap Cr','Zomato YoY','Swiggy YoY'],years.map((_,i)=>[short(i),...series.map(s=>cr(s.orders[i])),gap(i).toFixed(2),...series.map(s=>i?growth(s.orders,i)+'%':'—')]),[60,90,90,70,99,100]);
 title('FY27 trend estimates in crore orders');
 grid(['App','Estimate','Lower 95%','Upper 95%','Trend MAE','Last MAE'],cells.Forecast.slice(0,2).map(r=>[r[0],...r.slice(4,9)]),[100,80,84,84,84,80]);
 paragraph(cells.Brief[6][1]);title('City leaders by Swiggy service');
 grid(['2025 service','First','Second','Third'],cells.Cities.map(r=>r.slice(0,4)),[167,120,120,113]);
 paragraph('Swiggy published these service rankings in How India Swiggy’d 2025. See the workbook for links and definitions.');
 page('India App Store leaderboard');
 paragraph(cells.Brief[1][1]+' Archived values have separate dates.');
 grid(['App','Stars','Ratings','Count rank','Star rank','Source'],cells['India ratings'].map(r=>[r[0],r[2],fmtN(r[3]),r[4],r[5],r[6]]),[134,55,90,74,68,98]);
 title('Daily tracking');paragraph(cells.Brief[7][1]+' '+new Set(state.hist.map(r=>r.day)).size+' observation days in this window.');
 const moved=shifts(state.hist,'count').sort((a,b)=>Math.abs(b.change)-Math.abs(a.change));
 if(moved.length>1)grid(['App','Matched rank','Movement','Rating count change'],moved.slice(0,4).map(r=>[profiles[r.id].name,r.rank,signed(r.change),signed(r.countDiff)]),[150,100,100,169]);
 else paragraph('Daily rank changes require two matched days of readings for at least two listings.');
 page('Review sentiment and coverage');
 paragraph(cells.Brief[4][1]+' '+cells.Brief[5][1]+' Neutral includes unmatched language.');
 grid(['App','Sample','Mean stars','Positive','Neutral','Negative'],cells.Reviews.map(r=>r.slice(0,6)),[153,68,78,76,76,75]);
 title('Scope and price coverage');paragraph(cells.Brief[9][1]+' '+cells['Local orders'].length+' local daily order records loaded. Detailed quote totals and local records are available in the workbook.');
 paragraph('Inputs include the company disclosures cited on the Market page, Apple India listings and the Swiggy 2025 roundup. Review samples are separate from listing-wide star scores.');
 page('Historical basket prices');
 paragraph('All amounts in INR. Reported checkout totals determine rank. Calculated totals use the listed food, delivery, other fees and taxes less discounts. Different benefits apply.');
 for(const sample of tests){
  const a=sample[0];title(a.city+'  /  '+a.outlet+'  /  '+a.date);
  paragraph(a.basket);
  grid(['App','Food','Fees incl. delivery','Tax','Discount','Calculated','Reported'],sample.map(r=>[r.platform,...[r.base,r.delivery+r.other,r.tax,r.discount,r.calculated,r.bill].map(v=>(v/100).toFixed(2))]),[112,55,91,48,63,75,75])
 }
 paragraph('MarkSoc DTU, 2026. The Bengaluru test includes a first-order offer and membership benefits. Delhi includes a timed discount. Component totals differ from the reported bills by up to INR 0.90.');
 title('Swiggy and Zomato across five cities');
 grid(['App','Lower bills','Average INR','Combined INR'],surveyStats(surveys).map(r=>[r.name,r.wins,(r.avg/100).toFixed(2),(r.total/100).toFixed(2)]),[160,110,120,129]);
 paragraph('JM Financial, Exhibit 9, 18 May 2023. The sample covers 25 restaurants and omits individual items. These observations are historical. See Published prices in the workbook for details and links.');
 return doc.save()
}
async function exportReport(pdf){
 const msg=$('#downloadstatus');
 msg.textContent='Building your report…';
 const key=pdf?'PDFLib':'ExcelJS';
 try{
 if(!window[key])throw Error('Export library unavailable');
 const bytes=await (pdf?createPDF:createBook)(sections(),window[key]);
 const a=document.createElement('a');a.download='OrderLane_India_'+todayIN()+(pdf?'.pdf':'.xlsx');
 a.href=URL.createObjectURL(new Blob([bytes],{type:pdf?'application/pdf':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 msg.textContent='Report ready. Check your downloads.'
 }catch(e){msg.textContent='Download failed. Try again or use the individual CSV files.'}
}
Object.assign(actions,{pdf:()=>exportReport(true),excel:()=>exportReport(false)});
