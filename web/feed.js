'use strict';
// Input snapshots contain completed order counts by checkout platform, city and IST day.
// Replace snapshots on refresh. Never append overlapping records or mix with company totals.
const norm=x=>String(x).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const names=new Map(profiles.map(p=>[norm(p.name),p.id]));
for (const [alias,id] of Object.entries({dominos:5,pizzahut:6,kfc:7,burgerking:8,mcdonalds:9,bistro:11,bistrobyblinkit:11,ownly:15,rapidoownly:15}))names.set(alias,id);
const columns=['date','platform','city','orders','items','sales_inr'];
const parseCSV = s=>{
 if(typeof s!=='string'||s.length>5000000)throw Error('Use a CSV snapshot under 5 MB.');
 let rows=[],row=[],cell='',quote=false,endquote=false;
 const add=()=>{row.push(cell.trim());cell='';endquote=false};
 const done=()=>{add();if(row.some(Boolean))rows.push(row);row=[]};
 s=s.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
 for(let i=0;i<s.length;i++){
  let c=s[i];
  if(quote){
   if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else{quote=false;endquote=true}}
   else cell+=c;
  }else if(c===',')add();else if(c==='\n')done();
  else if(c==='"'&&!cell&&!endquote)quote=true;
  else if(c==='"'||(endquote&&!/\s/.test(c)))throw Error('Check the CSV quotation marks.');
  else cell+=c;
 }
 if(quote)throw Error('Unclosed CSV quotation mark.');
 done();return rows;
};
function readFeed(input){
 const [hdr,...rows]=parseCSV(input);
 const h=(hdr||[]).map(v=>v.toLowerCase());
 if(columns.slice(0,4).some(c=>!h.includes(c))||new Set(h).size!==h.length||h.some(c=>!columns.includes(c)))throw Error('Use the template columns only. Date, platform, city and orders are required.');
 if(!rows.length)throw Error('The CSV is empty. Add completed order totals under the header.');
 if(rows.length>50000)throw Error('Use at most 50,000 daily totals per file.');
 const today=new Date(Date.now()+19800000).toISOString().slice(0,10);
 const seen=new Set(),optional=['items','sales_inr'].filter(k=>h.includes(k)&&rows.some(r=>r[h.indexOf(k)]));
 return rows.map((row,i)=>{
  const bad=msg=>{throw Error('Row '+(i+2)+' · '+msg)};
  const get=k=>row[h.indexOf(k)];
  if(row.length!==h.length)bad('Column count differs from the header.');
  const date=get('date'),pid=names.get(norm(get('platform'))),city=get('city').replace(/\s+/g,' ');
  if(!/^20\d\d-\d\d-\d\d$/.test(date)||isNaN(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date>today)bad('Use a valid date through today in YYYY-MM-DD format (IST).');
  if(pid===undefined)bad('Choose a platform from the 16 app names in the directory.');
  if(!/^[\p{L}][\p{L}\p{M}\p{N} .’()\x27-]{0,69}$/u.test(city)||['all','india','total','allcities','national'].includes(norm(city)))bad('Use one city name per row and omit totals.');
  const key=[date,pid,city.toLowerCase()].join('|');
  if(seen.has(key))bad('Duplicate date, platform and city. Combine these totals first.');
  seen.add(key);
  const out={date,pid,city};
  for(const k of ['orders',...optional]){
   const money=k==='sales_inr',v=get(k);
   if(!(money?/^\d+(?:\.\d{1,2})?$/:/^\d+$/).test(v)||+v>1e12)bad('Enter non-negative '+k+' for every row or leave the optional column blank throughout.');
   out[k]=money?Math.round(+v*100):+v;
  }
  if(out.items<out.orders||(!out.orders&&(out.items||out.sales_inr)))bad('Check item and sales totals against order count.');
  return out;
 })
}
const feedLabels={orders:'Orders',items:'Items sold',sales_inr:'Sales (₹)'};
const format=(n,k)=>k==='sales_inr'?'₹'+(n/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2}):n.toLocaleString('en-IN');
function aggregate(rows,city,period,key,aligned=false){
 const matches=rows.filter(r=>(!city||r.city.toLowerCase()===city)&&(!period||r.date===period));
 const keyOf=r=>r.date+'|'+r.city.toLowerCase();
 const coverage=new Map(),platforms=new Set(),days=new Set(),stats=new Map();
 for(const r of matches){
  const k=keyOf(r);platforms.add(r.pid);
  coverage.set(k,(coverage.get(k)||0)+1);
 }
 const shared=[...coverage.values()].filter(n=>n===platforms.size).length;
 for(const r of matches){
  if(aligned&&coverage.get(keyOf(r))!==platforms.size)continue;
  days.add(r.date);
  let a=stats.get(r.pid)||{id:r.pid,value:0,count:0};
  a.value+=r[key];a.count++;
  if(!Number.isSafeInteger(a.value))throw Error('The total is too large. Use a smaller date range.');
  stats.set(r.pid,a);
 }
 let ranks=[...stats.values()].sort((a,b)=>b.value-a.value||a.id-b.id);
 const sum=ranks.reduce((s,r)=>s+r.value,0);
 if(!Number.isSafeInteger(sum))throw Error('Combined total is too large.');
 return {ranks,sum,days:days.size,shared,unique:coverage.size,apps:platforms.size};
}
let feed={aligned:true,rows:[],city:'',day:'',metric:'orders',source:'',last:'',warning:'',busy:false,session:0};
let timer,controller;
function stop(){clearInterval(timer);timer=null;controller?.abort();feed.session++;feed.busy=false;feed.reader=null}
function clearFeed(){stop();Object.assign(feed,{rows:[],city:'',day:'',metric:'orders',source:'',last:'',warning:''});syncLabel();globalThis.redrawStudio?.();connect()}
function syncLabel(){const label=feed.rows.length?timer?(feed.warning?'Feed paused':'View order feed'):'View my data':'Connect order feed';$('.live').innerHTML=icon('pulse')+label;$('.live').classList.toggle('watching',!!timer&&!feed.warning)}
function connect(){
 const canWatch=!!window.showOpenFilePicker&&window.self===window.top;
 show('Connect order data',`<p>Use a restaurant or partner export you’re authorised to read. This view ranks only your records, separately from the national reports.</p>
 <div class="notice"><strong>One row per app, city and day</strong><p>Use the app where checkout happened. Include completed food orders only. Leave out names, IDs and customer details.</p>
 <code>date,platform,city,orders,items,sales_inr</code>
 <p>Dates use YYYY-MM-DD in India time. Add whole item counts and sales in rupees if available. Use consistent coverage across apps.</p>
 <button class="inline" data-do="template">${icon('download')}Download CSV template</button></div>
 <div class="feedbtns"><button class="primary" data-do="file">${icon('file')} Open CSV</button>${canWatch?'<button class="minor" data-do="watch">'+icon('pulse')+' Watch local CSV</button>':''}
 ${feed.rows.length?'<button class="minor" data-do="homefeed">My results</button>':''}</div>
 <input type="file" id="upload" accept=".csv,text/csv" hidden>
 <h3>Live CSV endpoint</h3><p class="fine">Read a full snapshot from an authorised HTTPS URL every 60 seconds while this dashboard is open. Enable cross-origin reads on the source. No passwords or tokens.</p>
 <form id="remote"><input placeholder="https://…" type="url" required aria-label="HTTPS CSV address"><button class="primary">Connect</button></form>
 <p id="feedback" role="status"></p>
 <p class="fine">${canWatch?'Watch local CSV checks a selected file every 15 seconds. ':''}File data stays in this tab. A refresh replaces the previous snapshot. Reloading the page clears your records and stops polling.</p>`);
 $('#upload').onchange=async e=>{const f=e.target.files[0];if(f){e.target.value='';await attach(()=>loadFile(f),'CSV snapshot',0)}};
 $('#remote').onsubmit=e=>{e.preventDefault();let u;
 try{u=new URL($('#remote input').value);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error()}
 catch{return note('Use an HTTPS CSV address with no credentials, query string or fragment.')}
 attach(async signal=>{
  let res;try{res=await fetch(u,{signal,cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})}
  catch{throw Error('Unable to reach this source. Check the URL, CORS access and network, or open the CSV locally.')}
  if(!res.ok)throw Error('The feed returned HTTP '+res.status+'. Check access or open a local CSV.');
  if(+res.headers.get('content-length')>5000000)throw Error('Use a snapshot under 5 MB.');
  return res.text()
 },'HTTPS feed',60000)};
}
function note(msg){if($('#feedback'))$('#feedback').textContent=msg}
function loadFile(f){if(f.size>5000000)throw Error('Use a CSV file under 5 MB.');return f.text()}
async function attach(reader,label,interval){
 stop();note('Reading snapshot…');feed.reader=reader;feed.interval=interval;
 const ok=await refresh(true,label);if(!ok)return;
 if(interval)timer=setInterval(()=>refresh(false,label),interval);syncLabel();homeFeed()
}
async function refresh(first,label){
 if(feed.busy||!feed.reader)return false;
 let session=feed.session;feed.busy=true;controller=new AbortController();let timeout=setTimeout(()=>controller.abort(),18000);
 try{
 const rows=readFeed(await feed.reader(controller.signal));if(session!==feed.session)return false;
 for(const k of Object.keys(feedLabels))if(k in rows[0])aggregate(rows,'','',k);
 if(first){feed.aligned=true;feed.day='';feed.city='';feed.metric='orders'}
 feed.rows=rows;feed.source=label;feed.last=new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'medium'})+' IST';feed.warning='';
 if(!(feed.metric in rows[0]))feed.metric='orders';
 if(!first&&dlg.open&&$('#feedresults'))paintFeed();
 return true;
 }catch(err){
 if(session!==feed.session)return false;
 let msg=err.name==='NotAllowedError'?'File permission expired. Reconnect to continue.':err.message;
 if(first){note(msg);feed.reader=null;if(feed.rows.length)feed.warning='New source rejected. Showing the previous snapshot.'}
 else{feed.warning=msg+' Showing the last good snapshot. Retrying automatically.';if(dlg.open&&$('#feedresults'))paintFeed()}
 return false;
 }finally{clearTimeout(timeout);if(session===feed.session){feed.busy=false;syncLabel();globalThis.redrawStudio?.()}}
}
function homeFeed(){show('Your order comparison','<div id="feedresults"></div>','wide');paintFeed()}
function paintFeed(){
 const {rows,source,last,warning,metric,day,city,aligned}=feed, {ranks,sum,days,shared,unique,apps}=aggregate(rows,city,day,metric,aligned);
 const cities=new Map(rows.map(r=>[r.city.toLowerCase(),r.city])),dates=[...new Set(rows.map(r=>r.date))].sort().reverse();
 const filter=(field,values,cur,label)=>`<label class="selectbox"><select data-filter="${field}" aria-label="${label}">${values.map(([v,t])=>`<option ${v===cur?'selected':''} value="${esc(v)}">${esc(t)}</option>`).join('')}</select>${icon('down')}</label>`;
 const title=!apps?'No records match these filters':aligned&&!shared?'No city and date matches across all apps':!aligned&&shared!==unique?'Coverage differs across these apps':!sum?'No recorded sales or orders for this measure':ranks.length===1?'Only one app in this selection':ranks[0].value===ranks[1].value?'Tie for first place':profiles[ranks[0].id].name+' leads in these records';
 const mismatch=shared!==unique;
 $('#feedresults').innerHTML=`<p class="fine">${source} · ${timer?'Checking every '+feed.interval/1000+' s':'Static snapshot'} · Last read ${esc(last)}</p>
 ${warning?'<p class="warn">'+esc(warning)+'</p>':''}
 <div class="filters feedbtns">${filter('metric',Object.entries(feedLabels).filter(([k])=>k in rows[0]),metric,'Rank by')}${filter('city',[['','All cities'],...[...cities].sort(),...(city&&!cities.has(city)?[[city,city]]:[])],city,'Filter city')}${filter('day',[['','All dates'],...dates.map(v=>[v,v]),...(day&&!dates.includes(day)?[[day,day]]:[])],day,'Filter date')}</div>
 <label class="match"><input id="match" type="checkbox" ${aligned?'checked':''}> Compare only dates and cities shared by all ${apps} apps in this selection</label>
 <div class="notice"><h3>${title}</h3><p>${ranks.length} apps · ${days} days · ${format(sum,metric)} total ${feedLabels[metric].toLowerCase()}</p></div>
 <p class="fine">This ranking covers your data only. Missing rows do not count as zero. Check that the cities, dates and reporting cutoff match for each app.</p>
 ${mismatch?'<p class="warn">'+shared+' of '+unique+' city and date combinations cover all '+apps+' apps. '+(aligned?'Unmatched records are excluded.':'Raw totals may favour apps with wider coverage.')+'</p>':''}
 ${ranks.map((r,j)=>`<div class="feedrank"><div class="dual"><span>${mark(profiles[r.id])}${profiles[r.id].name}</span><b>${format(r.value,metric)}</b></div><div class="meter"><i style="width:${sum?r.value/ranks[0].value*100:0}%;background:${profiles[r.id].brand}"></i></div><small>${sum?(r.value/sum*100).toFixed(1)+'% of selection · ':''}${r.count} city-day record${r.count===1?'':'s'}</small></div>`).join('')}
 <div class="feedbtns"><button class="minor" data-do="connect">Change source</button><button class="minor" data-do="clear">Disconnect &amp; clear</button>${timer?'<button class="minor" data-do="refresh">Refresh now</button>':''}<button class="primary" data-do="savefeed">Export selection</button></div>`;
 $('#match').onchange=e=>{feed.aligned=e.target.checked;paintFeed()};
 $$('#feedresults select').forEach(s=>s.onchange=()=>{feed[s.dataset.filter]=s.value;paintFeed()});
}
Object.assign(actions,{feed:()=>feed.rows.length?homeFeed():connect(),connect,homefeed:homeFeed,clear:clearFeed,template:()=>download('OrderLane_Input',[columns]),file:()=>$('#upload').click(),
 watch:async()=>{try{const [handle]=await window.showOpenFilePicker({multiple:false,types:[{description:'Order counts',accept:{'text/csv':['.csv']}}]});await attach(async()=>loadFile(await handle.getFile()),'Local file',15000)}catch(err){if(err.name!=='AbortError')note('File monitoring unavailable here. Use Open CSV or a live URL.')}},
 refresh:()=>refresh(false,feed.source),savefeed:()=>{const {rows,metric,city,day}=feed;const a=aggregate(rows,city,day,metric,feed.aligned);download('OrderLane_Selection',[['platform','city','date',metric,'city_days','coverage','selection_pct'],...a.ranks.map(r=>[profiles[r.id].name,city||'All cities',day||'All dates',metric==='sales_inr'?r.value/100:r.value,r.count,feed.aligned?'matched':'all',a.sum?(100*r.value/a.sum).toFixed(2):''])])}});

