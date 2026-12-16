'use strict';
const pages=['Overview','Market','Battle','Reviews','Cities','Prices','Forecast','Monitor'];
const state={page:0,priceMode:0,surveyCity:"",surveyIndex:0,testIndex:0,rival:1,marketYear:4,hist:[],runs:[],db:'Checking history…',prices:[],quote:0,ignored:0,reviews:null,citySet:0,city:0,metric:'orders',day:'',prediction:0,by:'count'};
const box=(title,content,extra='')=>`<section class="panel ${extra}"><h3>${title}</h3>${content}</section>`;
const fine=s=>`<p class="fine">${s}</p>`;
const stat=(key,val,sub='')=>`<div class="number"><small>${key}</small><strong>${val}</strong>${sub?fine(sub):''}</div>`;
const lead=(head,sub,extra='')=>`<div class="introline"><div><h2>${head}</h2>${fine(sub)}</div>${extra}</div>`;
const noteBox=(s,title='What changed')=>`<div class="take">${icon('growth')}<div><b>${title}</b><p>${s}</p></div></div>`;
const btn=(id,title,style='soft')=>`<button class="${style}" data-do="${id}">${title}</button>`;
const pick=(key,label,options,val)=>`<label class="pick"><span>${label}</span><select aria-label="${label}" data-pick="${key}">${options.map(([id,t])=>`<option value="${esc(id)}" ${id==val?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
const appOptions=profiles.map(p=>[p.id,p.name]);
const chooseApp=()=>pick('selected','Platform',appOptions,selected);
const signed=(v,k=0)=>v==null?'—':(v>0?'+':'')+v.toFixed(k);
const orderNote='Zomato counts placed orders including cancellations. Swiggy counts completed orders. These totals cannot establish a national sales rank across all 16 apps.';
const starSource=r=>r.fetched?checkedText(r.date):r.date+' · saved';
const fmtN=n=>n.toLocaleString('en-IN');
const reviewRows=()=>state.reviews||publicSample;
const reviewUrl=id=>'https://apps.apple.com/in/app/'+catalogue[id]+'?see-all=reviews&platform=iphone';
const tabLink=(i,label)=>`<button class="soft" data-page="${i}">${label} →</button>`;
const bar=(label,value,width,c='var(--bar)')=>`<div class="barrow"><span>${label}</span><div><i style="background:${c};width:${Math.min(100,width)}%"></i></div><b>${value}</b></div>`;
const colours=['var(--bar)','#f3b337','#dc7260'];
function spark(sets,labels,forecasted=false){
 const vals=sets.flat(),lo=Math.min(...vals),hi=Math.max(...vals),span=hi-lo||1;
 const x=i=>52+i*450/(labels.length-1||1),y=v=>158-(v-lo)/span*125;
 return `<svg class="spark" viewBox="0 0 545 204" role="img" aria-label="${esc(labels.map((l,i)=>l+' '+sets.map(a=>a[i].toFixed(2)).join(', ')).join('. '))}">
 ${[0,.5,1].map(f=>`<path d="M49 ${158-f*125}h461" stroke="var(--line)" stroke-dasharray="4 4"/><text x="23" y="${162-f*125}">${+(lo+span*f).toFixed(2)}</text>`).join('')}
 ${sets.map((arr,j)=>arr.map((val,i)=>`${i?`<path d="M${x(i-1)} ${y(arr[i-1])}L${x(i)} ${y(val)}" stroke="${colours[j]}" stroke-width="3.6" ${forecasted&&i===arr.length-1?'stroke-dasharray="5 5"':''}/>`:''}<circle cx="${x(i)}" cy="${y(val)}" r="5" fill="${colours[j]}" stroke="var(--panel)" stroke-width="1.6" tabindex="0" data-tip="${esc(labels[i])} · ${val.toFixed(2)}"/>`).join('')).join('')}
 ${labels.map((l,i)=>i===labels.length-1||i%Math.ceil(labels.length/6)===0&&i<labels.length-Math.ceil(labels.length/6)?`<text x="${x(i)}" y="188">${esc(l)}</text>`:'').join('')}</svg>`
}
function marketPage(){
 const y=state.marketYear,labels=years.map((_,i)=>short(i));
 const annual=series.map(s=>stat(s.name,cr(s.orders[y])+' Cr',y?growth(s.orders,y)+'% growth · '+s.basis:s.basis)).join('');
 return lead('Market intelligence','India · annual reported food orders',pick('marketYear','Year',years.map((v,i)=>[i,fy(i)]).reverse(),y))+
 `<div class="trio">${annual}${stat('Reported gap',gap(y).toFixed(2)+' Cr',short(y)+' · Zomato ahead')}</div>
 <div class="duo">${box('Annual orders · crore',spark(series.map(s=>s.orders.map(v=>v/10)),labels)+fine('<b class="tealtxt">● Zomato</b>　<b class="goldtxt">● Swiggy</b>'))}
 ${box('Gap in reported orders',`<div class="bargrid">${labels.map((l,i)=>bar(l,gap(i).toFixed(2)+' Cr',gap(i)/Math.max(...labels.map((_,k)=>gap(k)))*100,i===y?colours[1]:colours[0])).join('')}</div>`+fine('Select a year to highlight the gap.'))}</div>`+
 noteBox(gapText(y)+(y?' Zomato added '+cr(series[0].orders[y]-series[0].orders[y-1])+' crore orders compared with '+cr(series[1].orders[y]-series[1].orders[y-1])+' crore for Swiggy.':''))+
 box('Growth and monthly users',table(['Year','Zomato YoY','Swiggy YoY','Zomato users (M)','Swiggy users (M)'],years.map((_,i)=>[short(i),...series.map(s=>i?growth(s.orders,i)+'%':'—'),...series.map(s=>s.users[i])]))+fine(orderNote+' '+ext(urls.market,'Annual data')+' · '+ext(urls.zom,'Zomato definition')+' · '+ext(urls.scmp,'Swiggy definition')))
}
function radar(pair){
 const pts=(idx,size)=>[173+Math.sin(idx*Math.PI/2)*size*85,122-Math.cos(idx*Math.PI/2)*size*85];
 const poly=arr=>arr.map((d,i)=>pts(i,d).join(',')).join(' ');
 const metrics=pair.map(p=>[p.stars/5,Math.log10(p.count+1)/Math.log10(Math.max(...ratings.map(r=>r.count))+1),...['count','stars'].map(k=>{const v=rated(p.id,k);return v.place?(v.n+1-v.place)/v.n:0})]);
 if(pair.some(r=>!rated(r.id,'count').place))return fine('Enable last known ratings to compare a saved listing. The dates will differ.');
 return `<svg class="radar" viewBox="0 0 346 244" role="img" aria-label="iOS profile comparison">${[.25,.5,.75,1].map(x=>`<polygon points="${poly([x,x,x,x])}" fill="none" stroke="var(--line)" stroke-width="1.5"/>`).join('')}${metrics.map((v,j)=>`<polygon points="${poly(v)}" fill="${colours[j]}" fill-opacity=".17" stroke="${colours[j]}" stroke-width="2.5"/>`).join('')}<text x="173" y="21">Stars</text><text x="301" y="126">Volume</text><text x="173" y="233">Volume rank</text><text x="43" y="126">Star rank</text></svg>`+fine('Stars out of 5, log rating volume and relative rank scores. Outer edge is highest. Both ranks derive from these same measures.')
}
function riderBadge(id,j){
 const prefix='battle'+j+'-';
 let svg=courier(profiles[id]).replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix).replaceAll('href="#','href="#'+prefix);
 if(j)svg=svg.replace('<text x="97"','<text transform="translate(194 0) scale(-1 1)" x="97"');
 return `<div class="facing">${svg}</div>`
}
function battlePage(){
 if(state.rival===selected)state.rival=selected?0:1;
 const ids=[selected,state.rival],pair=ids.map(id=>ratings[id]),[a,b]=pair;
 const diff=a.stars-b.stars,nm=j=>profiles[ids[j]].name;
 const info=pair.every(r=>r.fetched)?(diff?nm(diff>0?0:1)+' leads by '+Math.abs(diff).toFixed(2)+' stars. ':'Both apps have the same star score. ')+(a.count===b.count?'Rating volumes are equal.':nm(a.count>b.count?0:1)+' has '+fmtN(Math.abs(a.count-b.count))+' more India iOS ratings.'):'At least one listing uses a saved reading. Dates and rounding differ.';
 const rows=[['iOS stars',r=>starText(r)+' ★'],['Ratings',r=>fmtN(r.count)],['Star rank',r=>rated(r.id,'stars').place?'#'+rated(r.id,'stars').place:'—'],['Volume rank',r=>rated(r.id,'count').place?'#'+rated(r.id,'count').place:'—'],['FY26 orders',r=>r.id<2?cr(series[r.id].orders[4])+' Cr':'Unavailable'],['Source',r=>ext(r.link,starSource(r))]];
 return lead('Platform battle','Pick two apps to compare their India listings.',btn('swapBattle','⇄ Swap'))+
 `<div class="arena"><div class="pairs">${chooseApp()}<strong>VS</strong>${pick('rival','Challenger',appOptions.filter(([id])=>id!==selected),state.rival)}</div><div class="racers">${ids.map(riderBadge).join('')}</div></div>
 <div class="duo">${box('Head to head',table(['Metric',nm(0),nm(1)],rows.map(([key,get])=>[key,...pair.map(get)]))+fine('Ratings measure app feedback. Orders are in crore.'))}${box(`<span class="tealtxt">● ${nm(0)}</span>　<span class="goldtxt">● ${nm(1)}</span>`,radar(pair))}</div>`+noteBox(info+(ids.every(id=>id<2)?' '+gapText(4)+' '+orderNote:' No comparable annual sales totals are available for this pair.'),'Comparison')
}
function someReviews(){
 const rows=reviewRows()[selected],n=rows.length,{moods,stars,complaints}=reviewStats(rows),dates=rows.map(r=>r.date).sort(),top=complaints[0];
 const controls=`<div class="flow">${btn('reviewLoad','Import reviews')}${btn('reviewTemplate','CSV template')}${state.reviews?btn('resetReviews','Use public sample'):''}</div>`;
 const intro=lead('Customer reviews',state.reviews?'Your local CSV · only this browser tab':'India App Store · featured reviews sampled on 15 Dec 2026',chooseApp());
 if(!n)return intro+box('No sample available',fine('Choose another platform or load authorised reviews for '+profiles[selected].name+'.')+controls);
 const groups=[...new Set(dates.map(d=>d.slice(0,7)))];
 const perMonth=groups.map(d=>{const sub=rows.filter(r=>r.date.startsWith(d));return [d,sub.length,...reviewStats(sub).moods]});
 return intro+`<div class="trio">${stat('Reviews analysed',n,dates[0]+' to '+dates.at(-1))}${stat('Positive language',Math.round(moods[0]/n*100)+'%',moods[0]+' of '+n+' reviews')}${stat('Sample mean',mean(rows.map(r=>r.stars)).toFixed(2)+' ★','Stars assigned by reviewers')}</div>
 <div class="duo">${box('Text sentiment',`<div class="mood">${moods.map((v,i)=>`<i style="width:${v/n*100}%;background:${colours[i]}"></i>`).join('')}</div>`+moods.map((v,i)=>bar(['Positive','Neutral','Negative'][i],v,v/n*100,colours[i])).join('')+fine('English word scores with simple negation. Neutral includes unrecognised text.'))}
 ${box('Star distribution',stars.map((v,i)=>bar(5-i+' ★',v,v/n*100,'#f0b43a')).join(''))}</div>`+
 noteBox((top.n?top.name+' appears in '+top.n+' of '+moods[2]+' negative reviews. ':'No tracked topics appeared in negative text. ')+'The sample can highlight issues to investigate. It cannot estimate customer-wide complaint rates.','Review insight')+
 `<div class="duo">${box('Topics in negative reviews',complaints.map(t=>bar(t.name,t.n,t.n/(moods[2]||1)*100,'#d87662')).join('')+fine('Keyword matches can overlap. A mention alone does not establish a cause.'))}
 ${box('Sentiment by review month',table(['Month','Total','Pos.','Neu.','Neg.'],perMonth)+fine('Months without reviews are omitted.'))}</div>`+
 box('Review sources',fine((state.reviews?'Local file. ':ext(reviewUrl(selected),'Apple India reviews')+' · Featured reviews can span several years. ')+'AFINN English lexicon via sentiment 5.0.2. Sarcasm, other languages and mixed feedback may be misclassified. Use date, platform, stars and review in the template. Text stays in this tab.')+controls)
}

const citySource='https://www.swiggy.com/corporate/press-release/how-india-swiggyd-2025-a-feast-for-the-fast-the-foodie-and-the-future/';
const metro=['Bengaluru','Hyderabad','Mumbai'];
const citySets=['Bolt deliveries','High-protein orders','99Store orders','Group orders','DeskEats orders','Incognito orders'].map((label,i)=>({label,cities:[1,4].includes(i)?[metro[0],metro[2],metro[1]]:metro}));
const dots={bengaluru:[184,557],bangalore:[184,557],hyderabad:[209,460],mumbai:[98,425],delhi:[188,205],newdelhi:[188,205],noida:[196,208],gurugram:[179,210],gurgaon:[179,210],chennai:[250,555],pune:[124,441],kolkata:[416,333],jaipur:[152,246],ahmedabad:[72,328],surat:[89,375],lucknow:[262,249],indore:[150,333],trichy:[205,604],tiruchirappalli:[205,604],coimbatore:[168,601],kochi:[152,621],madurai:[194,630],visakhapatnam:[312,431],chandigarh:[180,161],bhubaneswar:[365,388],bhopal:[182,321],nagpur:[226,369],guwahati:[497,256],patna:[348,266],mysuru:[165,572],thanjavur:[221,604],vijayawada:[252,480]};
function cityData(){
 if(state.citySet<citySets.length)return citySets[state.citySet].cities.map((city,i)=>({city,rank:i+1,weight:1-i*.31,caption:'#'+(i+1)}));
 const list=feed.rows.filter(r=>r.date===state.day&&r.pid===selected).map(r=>({city:r.city,v:r[state.metric]})).sort((a,b)=>b.v-a.v);
 let place=1;
 return list.map((r,i)=>{if(i&&list[i-1].v!==r.v)place=i+1;return {...r,rank:place,weight:r.v/(list[0].v||1),caption:format(r.v,state.metric)}})
}
function cityPage(){
 const local=state.citySet===citySets.length;
 const days=[...new Set(feed.rows.filter(r=>r.pid===selected).map(r=>r.date))].sort().reverse();
 if(!days.includes(state.day))state.day=days[0]||'';
 if(!(state.metric in (feed.rows[0]||{})))state.metric='orders';
 const summary=lead('City comparisons',local?'Your order feed · one app and date at a time':'Swiggy · India · 2025 year in review',pick('citySet','Dataset',[...citySets.map((d,i)=>[i,d.label]),[citySets.length,'My order feed']],state.citySet));
 const selector=local?`<div class="flow">${chooseApp()}${days.length?pick('day','Date',days.map(d=>[d,d]),state.day)+pick('metric','Measure',Object.entries(feedLabels).filter(([k])=>k in feed.rows[0]),state.metric):''}${btn('feed','Order feed')}</div>`:'';
 const data=cityData();
 if(!data.length)return summary+selector+box('No city records for '+profiles[selected].name,fine(feed.rows.length?'Try another app in your order file.':'Connect an authorised order feed to plot orders, items or sales by city. The public datasets above are available now.'));
 if(!data[state.city])state.city=0;
 const focus=data[state.city];
 const map=data.map((r,i)=>{
  const pt=dots[norm(r.city)];
  if(!pt)return '';
  const label=esc(r.city)+' · '+r.caption;
  return `<button data-city="${i}" aria-label="${label}" title="${label}" aria-pressed="${i===state.city}" class="mapdot ${pt[0]>355?'east':''}" style="left:${100*pt[0]/612}%;top:${100*pt[1]/696}%;--heat:${Math.round(24+r.weight*22)}px">${r.rank}${!local||i===state.city?`<span>${esc(r.city)}</span>`:''}</button>`
 }).join('');
 return summary+selector+`<div class="duo geography"><div class="panel"><div class="india">${map}</div>${fine('Approximate city markers · '+ext('bundles/Map-Credits.txt','MapSVG / @svg-maps')+' · '+ext('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+'. Historical boundaries shown for orientation.')}</div>
 <div class="stack">${box(local?profiles[selected].name:citySets[state.citySet].label,`<div class="citylist">${data.map((r,i)=>`<button data-city="${i}" aria-pressed="${i===state.city}"><b>#${r.rank}</b>${esc(r.city)}<span>${local?r.caption:'View'}</span></button>`).join('')}</div>`+fine(local?'Marker size reflects value. Cities without coordinates still appear in this list.':'Marker size reflects published rank. City volumes were not disclosed.'))}
 ${noteBox(local?esc(focus.city)+' · '+esc(state.day)+' · '+feedLabels[state.metric]+' '+focus.caption+'. Results cover only the cities in your file.':esc(focus.city)+' ranked #'+focus.rank+' for '+citySets[state.citySet].label+' on Swiggy in its 2025 roundup. This ranking is specific to that service.',esc(focus.city))}
 ${local?fine(feed.warning?esc(feed.warning):'Last read '+esc(feed.last)):box('Source and coverage',fine(ext(citySource,'How India Swiggy’d 2025')+' · Published 23 Dec 2025. Each view covers the top three cities cited by Swiggy. Select My order feed to map your sales.'))}</div></div>`
}
const rupees=v=>format(v,'sales_inr');
function pricePage(){return publishedPage()}
function privatePricePage(){
 const {prices,quote,ignored}=state;
 const input=`<div class="flow">${btn('priceLoad','Import prices','primary')}${btn('priceTemplate','CSV template')}${prices.length?btn('clearPrice','Clear'):''}</div>`;
 const intro=lead('Basket prices','Match identical orders and compare checkout totals.',input);
 const guide=box('How to match baskets',`<ol class="guide"><li><b>Collect quotes from two or more apps</b>Use the same delivery address, account benefits, outlet, item, variant and quantity.</li><li><b>Use one row per app and basket</b>Enter IST time as YYYY-MM-DDTHH:mm. Use a single minute for matching quotes. Enter zero for any unused money fields.</li><li><b>Import the completed template</b>We match the item and delivery details, then rank each basket by its final total. The data stays in this tab.</li></ol>`);
 if(!prices.length)return intro+`<div class="duo"><div class="panel formula">${icon('bag')}<h3>What will I pay?</h3><div>Item subtotal<br>+ Delivery &amp; platform fees<br>+ Tax<br>− Discount</div><strong>Checkout total</strong>${fine('Waiting for authorised quotes. Public sales reports do not contain matching checkout prices.')}</div>${guide}</div>`;
 const choices=prices.map(([x],i)=>[i,[x.item,x.variant,'×'+x.quantity,x.outlet,x.city,x.time_ist].join(' · ')]);
 const list=prices[quote],first=list[0],d=list.at(-1).net-first.net;
 return intro+pick('quote','Matched basket',choices,quote)+`<div class="trio">${stat('Lowest checkout',rupees(first.net),list.filter(a=>a.net===first.net).map(a=>profiles[a.id].name).join(' · '))}${stat('Price spread',rupees(d),'Highest minus lowest')}${stat('Matching apps',list.length,ignored+' unmatched baskets excluded')}</div>`+
 box('Cost breakdown in INR',table(['Checkout','Subtotal','Fees','Tax','Discount','Total'],list.map(x=>[profiles[x.id].name,...[x.subtotal,x.fees,x.tax,x.discount,x.net].map(rupees)]))+fine('Scope limited to the loaded quotes and the delivery conditions you used.'))+guide
}
function forecastPage(){
 const isRating=state.prediction===1,values=streak(state.hist,selected);
 const start=lead('Forecast lab','One period ahead · linear trend with a 95% prediction interval',pick('prediction','Measure',[[0,'Annual reported orders'],[1,'Daily star rating']],state.prediction));
 if(isRating&&values.length<14)return start+chooseApp()+box('Building the rating history',`<div class="progress"><span style="width:${100*values.length/14}%"></span></div>`+fine(values.length+' of 14 consecutive days recorded for '+profiles[selected].name+'. The model needs daily Apple India observations ending today or yesterday. Archived values are excluded.')+tabLink(7,'See collection history'));
 const datasets=isRating?[[profiles[selected].name,values]]:series.map(s=>[s.name,s.orders.map(v=>v/10)]);
 const cards=datasets.map(([name,nums])=>{
  const pred=forecast(nums,isRating),unit=isRating?' ★':' Cr',period=isRating?'Next day':'FY27';
  const labels=isRating?nums.map((x,i)=>'D'+(i+1)):years.map((_,i)=>short(i));
  return box(name,`<div class="prediction"><strong>${pred.prediction.toFixed(2)}${unit}</strong> ${period} estimate</div>${fine('95% interval · '+pred.lo.toFixed(2)+'–'+pred.hi.toFixed(2)+unit)}
 ${spark([[...nums,pred.prediction]],[...labels,period],true)}
 ${fine('Average absolute error in '+pred.tests+' past predictions')}${bar('Trend',pred.mae.toFixed(3),pred.mae/(Math.max(pred.mae,pred.base)||1)*100)}${bar('Last value',pred.base.toFixed(3),pred.base/(Math.max(pred.mae,pred.base)||1)*100,colours[1])}${fine(pred.mae<pred.base?'The trend had lower error in these tests.':'The trend did not improve on the last observed value.')}`)
 }).join('');
 return start+(isRating?chooseApp():'')+`<div class="${isRating?'sole':'duo'}">${cards}</div>`+
 noteBox(isRating?'Daily scores are rounded to two decimals. A flat or narrow interval can hide small changes. The model uses up to 30 consecutive observations.':'Five annual observations per app support an illustrative trend only. Two backtests are too few to validate future accuracy. '+orderNote,'How to interpret the forecast')+
 box('Model notes',fine('The dashed line is an estimate. The model refits a straight line on each earlier window and tests the next observed value. Errors use the plotted units. The interval assumes a stable linear trend and independent normal errors of constant variance. Star predictions are limited to 1–5. The last-value baseline repeats the latest observation.')+(isRating?'':tabLink(1,'Inspect annual inputs')))
}

function monitorPage(){
 const today=state.hist.filter(r=>r.day===todayIN()),movement=shifts(state.hist,state.by);
 const sel=state.hist.filter(r=>r.id===selected),mdl=peerModel(ratings,selected);
 const up=movement.slice().sort((a,b)=>b.change-a.change).find(r=>r.change>0);
 const explain=movement.length>=2?(up?profiles[up.id].name+' gained '+up.change+' place(s) among '+movement.length+' matched apps. Its rating count changed by '+signed(up.countDiff)+' and stars by '+signed(up.starsDiff,2)+'.':'No upward movement in this matched group.'):'Rank movement will appear when at least two apps have readings on both today and yesterday in India.';
 const modelText=mdl?`${profiles[selected].name} ${mdl.length===1?'forms a separate group.':'clusters with '+mdl.filter(r=>r.id!==selected).map(r=>profiles[r.id].name).join(', ')+'.'} This group averages ${mean(mdl.map(r=>r.stars)).toFixed(2)} stars across ${mdl.length} app${mdl.length===1?'':'s'}.`:'A fresh response with this app and at least five other listings is needed for the model.';
 return lead('Live monitor',OL_SERVER?'India App Store · checks every 15 minutes while visible':'India App Store · saved ratings · use python start.py for updates',`<button class="soft" data-do="refreshStore" ${busy?'disabled':''}>${icon('refresh')} ${busy?'Checking…':'Refresh'}</button>`)+
 `<div class="trio">${stat(status==='ok'?'Latest successful lookup':'Last saved lookup',ratings.filter(r=>r.fetched).length+' / 16',checked?checkedText(checked):'No fresh response yet')}${stat('Stored today',today.length+' apps',status==='failed'?'Refresh failed · saved history retained':esc(state.db))}${stat('Days in view',new Set(state.hist.map(r=>r.day)).size,'Last 90 days · IST')}</div>
 <div class="duo">${box('Peer insights',chooseApp()+fine(modelText)+fine('K-means groups the latest observed iOS listings by standardised log rating counts and stars. Three groups are fitted on each update. Similar feedback does not imply similar sales.'))}
 ${box('Daily rank movement',pick('by','Rank by',[['count','Rating count'],['stars','Star score']],state.by)+fine(explain)+fine('Ranks use only apps seen on both days. Positive values mean a rise.'))}</div>`+
 box('Source availability',table(['App','Stars','Ratings','Source','Matched rank','Δ rank'],ratingRanks(ratings,state.by).map(r=>{
 const m=movement.length>1?movement.find(x=>x.id===r.id):null;
 return [profiles[r.id].name,starText(r),fmtN(r.count),ext(r.link,r.source),m?'#'+m.rank:'—',m?signed(m.change):'—']
 }))+fine('A missing rank means there is no matched comparison. Archived or saved readings never enter the history.'))+
 `<div class="duo">${box(profiles[selected].name+' · history',sel.length?(sel.length>1?spark([sel.slice(-7).map(r=>r[state.by])],sel.slice(-7).map(r=>r.day.slice(5))):'')+table(['Day','Stars','Ratings'],sel.slice().reverse().map(r=>[r.day,r.stars.toFixed(2),fmtN(r.count)])):fine('No stored listing yet.'))}
 ${box('Refresh log',state.runs.length?table(['Time (IST)','Source','Listings'],state.runs.map(r=>[checkedText(r.checked),r.origin,r.listings+'/16'])):fine('Waiting for a check.'))}</div>`+fine('The latest successful reading per app replaces earlier values on that day. A failed refresh keeps prior observations. Changes in rating counts may include removals.')
}
function redrawStudio(){
 const i=state.page;
 document.body.dataset.page=pages[i];
 $$('#tabs button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 $('#studio').hidden=!i;
 if(i)$('#studio').innerHTML=[null,marketPage,battlePage,someReviews,cityPage,pricePage,forecastPage,monitorPage][i]()+ '<div class="exports">'+btn('directory','All 16 apps')+btn('sources','Sources')+btn('export',icon('download')+' Export','primary')+'</div>';
 else draw();
 $$('#board .delta').forEach(el=>el.remove());
 if(view==='apps'){
 const moved=shifts(state.hist,sort);
 if(moved.length>1&&!includeSaved)for(const m of moved.filter(r=>r.change)){
 const el=$('#board [data-p="'+m.id+'"] b');
 if(el)el.insertAdjacentHTML('beforeend',`<sup class="delta" title="Rank change among apps seen both days"> ${m.change>0?'↑':'↓'}${Math.abs(m.change)}</sup>`)
 }
 }
}
function gotoPage(i){state.page=i;try{history.replaceState(null,'','#'+pages[i].toLowerCase())}catch{};redrawStudio();window.scrollTo({top:0,behavior:'instant'})}
window.goHome=()=>gotoPage(0);
function updateHistory(data){
 state.hist=data.history.map(r=>({...r,id:catalogue.indexOf(r.id)})).filter(r=>r.id>=0);
 state.runs=data.refreshes;
 state.db=OL_SERVER?'Local history connected':'Saved local history';
}
function fileDialog(prices){
 const label=prices?'price quotes':'reviews';
 show('Import '+label,(prices?fine('The published CSV is already loaded. Reopen it here or use the blank template for your own same-minute quotes.'):'')+fine('Use an authorised CSV under 5 MB. No file data is sent to the server. Paste CSV below or select a file.')+
 `<input type="file" accept="text/csv,.csv" id="upload"><textarea aria-label="Paste CSV" id="paste" placeholder="${(prices?priceFields:reviewFields).join(',')}"></textarea><p id="fileError" role="alert"></p><div class="flow">${btn(prices?'priceTemplate':'reviewTemplate','CSV template')}<button id="submitFile" class="primary">Analyse ${label}</button></div>`);
 $('#submitFile').onclick=async()=>{
 try{
 const data=$('#upload').files[0]?await loadFile($('#upload').files[0]):$('#paste').value;
 if(prices){
 if(parseCSV(data)[0]?.[0]==='comparison_id'){
  readPublished(data);state.priceMode=0;state.testIndex=0;state.surveyIndex=0;state.surveyCity='';
 }else{
  const out=parsePrices(data);state.priceMode=2;state.prices=out.sets;state.quote=0;state.ignored=out.ignored
 }
 }
 else{const rows=parseReviews(data);state.reviews=rows;if(!rows[selected].length)selected=rows.findIndex(a=>a.length)}
 dlg.close();render()
 }catch(e){$('#fileError').textContent=e.message}
 }
}
Object.assign(actions,{
 swapBattle(){[selected,state.rival]=[state.rival,selected];render()},
 publicDownload:()=>download("OrderLane_Published_Prices",publishedRows),
 priceTemplate:()=>download('OrderLane_Prices',[priceFields]),priceLoad:()=>fileDialog(true),
 clearPrice(){state.priceMode=0;state.prices=[];state.ignored=0;state.quote=0;redrawStudio()},
 reviewTemplate:()=>download('OrderLane_Reviews',[reviewFields]),reviewLoad:()=>fileDialog(false),
 resetReviews(){state.reviews=null;redrawStudio()}
});
$('#tabs').innerHTML=pages.map((p,i)=>`<button data-page="${i}">${p}</button>`).join('');
document.addEventListener('click',e=>{
 const mode=e.target.closest('[data-bills]');if(mode){state.priceMode=+mode.dataset.bills;redrawStudio();return}
 const t=e.target.closest('button[data-page],[data-city]');
 if(!t)return;
 if(t.hasAttribute('data-page'))gotoPage(+t.dataset.page);
 else{state.city=+t.dataset.city;redrawStudio()}
});
$('#studio').onchange=e=>{
 const key=e.target.dataset.pick;if(!key)return;
 const value=['metric','day','by','surveyCity'].includes(key)?e.target.value:Number(e.target.value);
 if(key==='selected'){if(value===state.rival)state.rival=selected;selected=value}
 else state[key]=value;
 if(key==='surveyCity')state.surveyIndex=0;
 state.city=0;render();
 $('#studio [data-pick="'+key+'"]')?.focus({preventScroll:true})
};
glyph.moon='M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z';
glyph.sun='M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5';
function theme(enabled){
 document.documentElement.classList.toggle('night',enabled);
 $('#theme').innerHTML=icon(enabled?'sun':'moon');
 $('#theme').setAttribute('aria-pressed',enabled);$('#theme').title=enabled?'Light mode':'Dark mode';
 try{localStorage.setItem('orderlane-theme',enabled?'night':'day')}catch{}
}
$('#theme').onclick=()=>theme(!document.documentElement.classList.contains('night'));
let dark=false;
try{dark=localStorage.getItem('orderlane-theme')==='night'}catch{}
function openHash(){state.page=Math.max(0,pages.findIndex(p=>p.toLowerCase()===location.hash.slice(1).toLowerCase()));redrawStudio()}
window.addEventListener('hashchange',openHash);
theme(dark);updateHistory(OL_DATA);openHash();
if(OL_SERVER)refreshStore();
