'use strict';
const $=sel=>document.querySelector(sel), $$=sel=>Array.from(document.querySelectorAll(sel));
const glyph={
cup:'M6 3h12v5c0 6-3 8-6 8S6 14 6 8zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 16v5M7 21h10',
calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2zM7 3v4m10-4v4M3 10h18m-14 5h2m3 0h2',
down:'m6 9 6 6 6-6',download:'M12 3v12m-5-5 5 5 5-5M4 16v3q0 2 2 2h12q2 0 2-2v-3',
book:'M12 6Q9 3 2 4v15q7-1 10 2 3-3 10-2V4Q15 3 12 6v15',
info:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M12 11v5M12 7v.5',
pulse:'M2 12h4l4-9 4 18 4-9h4',grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
bag:'M6 6h12q1 0 1.2 2L21 19q0 2-2 2H5q-2 0-2-2L4.8 8Q5 6 6 6Zm3 3V6a3 3 0 1 1 6 0v3M9 13q3 5 6 0',
users:'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 20v-1a8 5 0 0 1 16 0v1M17 5q6 3 0 6m2 4q4 1 3 5',
growth:'M2 18l7-7 4 4 9-10m-7 0h7v7',
clock:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M12 6v6l4 2',
expand:'M14 4h6v6m0-6-6 6M4 14v6h6m-6 0 6-6',close:'M5 5l14 14M5 19 19 5',
search:'M17 10a7 7 0 1 0-14 0 7 7 0 0 0 14 0M15 15l6 6',
file:'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8m-8 4h6',link:'M9 15l6-6m-4-2 2-2a4.25 4.25 0 1 1 6 6l-2 2m-4 4-2 2a4.25 4.25 0 1 1-6-6l2-2',
};
const icon=t=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="'+glyph[t]+'"/></svg>';
const esc=x=>String(x).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const ext=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;
const cr=x=>(x/10).toFixed(2), short=i=>'FY'+(years[i]-2000), fy=i=>'FY '+(years[i]-1)+'–'+(years[i]%100);
const growth=(v,i)=>i?((v[i]/v[i-1]-1)*100).toFixed(1):null;
const share=(i,x)=>100*series[x].orders[i]/total(i), total=i=>series[0].orders[i]+series[1].orders[i];
const avgDay=(i,x)=>(series[x].orders[i]*10/(years[i]%4===0?366:365)).toFixed(2);
let selected=0,yi=4;
$$('[data-i]').forEach(b=>b.innerHTML=icon(b.dataset.i));
$('#year').innerHTML=years.map((y,i)=>`<option value="${i}">${fy(i)}</option>`).reverse().join('');
$('#year').onchange=e=>{yi=+e.target.value;render()};
function renderOrders(){
const s=series[selected],i=yi;
$('#metrics').setAttribute('aria-label',s.name+' '+fy(i));
$('#metrics').innerHTML=[
 ['bag','Total orders',cr(s.orders[i])+' Cr',s.basis],
 ['growth','Yearly growth',i?'+'+growth(s.orders,i)+'%':'—',i?'Change in reported orders from '+short(i-1):'No earlier year in this series'],
 ['clock','Daily average',avgDay(i,selected)+' L','Lakh orders per calendar day, calculated from the full year'],
 ['users','Monthly users',cr(s.users[i])+' Cr','Average monthly transacting users']
].map(([ic,label,value,help])=>`<div class="kpi" title="${help}"><span class="bubble">${icon(ic)}</span><div><small>${label}</small><strong>${value}</strong></div></div>`).join('');
$('#usercap').textContent=s.name+' · average in crore';
$('#sharecap').textContent=short(i)+' · two platforms only';
const key=(r,j,extra='')=>`<button data-p="${j}" class="key" style="--tone:${r.color}" aria-label="Select ${r.name}">${r.name}${extra}</button>`;
$('#trendlegend').innerHTML=series.map((r,j)=>key(r,j)).join('');
$('#sharelegend').innerHTML=series.map((r,j)=>key(r,j,'<b>'+share(i,j).toFixed(1)+'%</b>')).join('');
$('#userlegend').innerHTML='<span class="key" style="--tone:'+s.color+'">'+short(i)+' · '+cr(s.users[i])+' Cr</span>';
draw();
}
function curve(pts){
return pts.map(([x,y],i)=>{if(!i)return 'M'+x+','+y;
const [a,b]=pts[i-1],q=(x-a)/3;
const slope=n=>{let [x0,y0]=pts[Math.max(0,n-1)],[x1,y1]=pts[Math.min(pts.length-1,n+1)];return (y1-y0)/(x1-x0)};
return ' C'+[a+q,b+q*slope(i-1),x-q,y-q*slope(i),x,y].join(' ')}).join(' ')}
function draw(){
const t=$('#trend'),u=$('#users');if(t.clientWidth<5||selected>1)return;
const svg=(w,h,body,label)=>`<svg role="group" aria-label="${label}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const line=(x,y,X,Y,col,extra='')=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${col}" ${extra}/>`;
const label=(x,y,txt,extra='')=>`<text font-size="12" text-anchor="middle" x="${x}" y="${y}" ${extra}>${txt}</text>`;
const region=(x,w,h,i,tip)=>`<rect x="${x}" y="0" width="${w}" height="${h}" fill="transparent" role="button" tabindex="0" aria-label="${tip.replaceAll('&#10;',', ')}. Select year" data-year="${i}" data-tip="${tip}"/>`;
let w=t.clientWidth,h=t.clientHeight,l=31,b=h-26,d=(w-l-20)/4,X=i=>l+d*i,Y=v=>b-v/100*(b-12);
let a=[0,25,50,75,100].map(v=>line(l,Y(v),w-9,Y(v),'#d8e6e3','stroke-dasharray="3 4"')+label(11,Y(v)+4,v)).join('');
a+=line(X(yi),5,X(yi),b,'#85a8a1','stroke-dasharray="3 3"');
for(let j of [1-selected,selected]){
const r=series[j],pts=r.orders.map((v,i)=>[X(i),Y(v/10)]),path=curve(pts);
a+=`<defs><linearGradient id="shade${j}" x2="0" y2="1"><stop stop-color="${r.color}" stop-opacity=".23"/><stop offset="1" stop-color="${r.color}" stop-opacity=".015"/></linearGradient></defs>
<path d="${path} L${X(4)} ${b} H${l}Z" fill="url(#shade${j})"/><path d="${path}" fill="none" stroke="${r.color}" stroke-width="${j===selected?3:2.3}" stroke-linecap="round"/>`;
pts.forEach(([x,y],i)=>{a+=`<circle cx="${x}" cy="${y}" r="${i===yi?5.7:3.6}" fill="${r.color}" stroke="white" stroke-width="1.7"/>`})}
const tick=(i,x)=>label(x,h-5,short(i),i===yi?'style="fill:#123c3a;font-weight:bold"':'');
years.forEach((y,i)=>{a+=tick(i,X(i))+region(X(i)-d/2,d,h,i,short(i)+'&#10;'+series.map(s=>s.name+'  '+cr(s.orders[i])+' Cr').join('&#10;'))});
t.innerHTML=svg(w,h,a,'Annual orders by app. Select a year to explore.');
w=u.clientWidth;h=u.clientHeight;b=h-26;d=w/5;const s=series[selected],bw=Math.min(d*.59,44);
let bars=[0,.33,.66,1].map(v=>line(0,b-(b-22)*v,w,b-(b-22)*v,'#deebe7','stroke-dasharray="3 4"')).join('');
s.users.forEach((n,i)=>{let cx=d*(i+.5),height=(b-22)*n/25;
bars+=`<rect x="${cx-bw/2}" y="${b-height}" width="${bw}" height="${height}" rx="4" fill="${yi===i?s.color:(selected?'#ffe0a0':'#8acdc0')}"/>`+label(cx,b-height-7,cr(n),'style="fill:#244745;font-weight:700"')+tick(i,cx)+region(d*i,d,h,i,short(i)+' · '+s.name+'&#10;'+cr(n)+' Cr monthly users')});
u.innerHTML=svg(w,h,bars,'Average monthly transacting users by year for '+s.name);
$('#donut').innerHTML=`<svg viewBox="0 0 120 120" aria-label="Share of combined orders" role="group">${series.map((r,j)=>`<circle r="49" cx="60" cy="60" pathLength="100" fill="none" stroke="${r.color}" stroke-width="17" stroke-dasharray="${share(yi,j)-.65} 100" stroke-dashoffset="${j?-share(yi,0):0}" data-p="${j}" data-tip="${r.name}  ${share(yi,j).toFixed(1)}%" aria-label="${r.name} ${share(yi,j).toFixed(1)}%" role="button" tabindex="0" class="ring"/>`).join('')}</svg><div class="middle"><b>${share(yi,selected).toFixed(1)}%</b>${s.name}</div>`;
}
const dlg=$('#popup'),inside=$('#inside');
function show(title,html,kind=''){
$('#tip').hidden=true;$('#mtitle').textContent=title;dlg.className=kind;inside.innerHTML=html;
if(!dlg.open)dlg.showModal();inside.scrollTop=0;$('.close').focus({preventScroll:true})}
dlg.addEventListener('click',e=>{if(e.target===dlg&&!(e.clientX>=dlg.getBoundingClientRect().left&&e.clientX<=dlg.getBoundingClientRect().right&&e.clientY>=dlg.getBoundingClientRect().top&&e.clientY<=dlg.getBoundingClientRect().bottom))dlg.close()});
function tip(el,x,y){const t=$('#tip');t.textContent=el.dataset.tip;t.hidden=false;
t.style.left=Math.min(innerWidth-t.offsetWidth-8,Math.max(6,x+12))+'px';t.style.top=Math.max(8,y-t.offsetHeight-10)+'px'}
document.addEventListener('pointermove',e=>{const el=e.target.closest('[data-tip]');if(el)tip(el,e.clientX,e.clientY);else $('#tip').hidden=true});
document.addEventListener('focusin',e=>{const el=e.target.closest('[data-tip]');if(el){const r=el.getBoundingClientRect();tip(el,r.left,r.top)}else $('#tip').hidden=true});
document.addEventListener('keydown',e=>{if(e.target.matches('svg [role=button]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});

function table(head,rows){return '<div class="scroll"><table><thead><tr>'+head.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function detail(what){
let type=what==='users'?'users':'orders',isSplit=what==='share',isUsers=what==='users';
let heading=isUsers?'Monthly transacting users':isSplit?'Share of reported orders':'Annual food orders';
let rows=years.map((y,i)=>['<button class="yr'+(i===yi?' on':'')+'" data-year="'+i+'">'+short(i)+'</button>',...series.map((r,j)=>isSplit?share(i,j).toFixed(1)+'%':cr(r[type][i])+' Cr'),isSplit?cr(total(i))+' Cr':cr(series[0][type][i]-series[1][type][i])+' Cr']);
let msg=isUsers?'Average number of accounts that ordered each month. The same person may use both platforms.':isSplit?'Each app’s reported orders divided by the two reported totals combined. Other platforms are outside this split.':'Reported totals count placed orders for Zomato and completed orders for Swiggy. The gap may include cancelled orders.';
let current=series.map(s=>[s.name,cr(s.users[yi])+' Cr',avgDay(yi,series.indexOf(s))+' L',yi?growth(s.orders,yi)+'%':'—']);
show(heading,`<p>${msg}</p>${table(['Year','Zomato','Swiggy',isSplit?'Combined':'Gap'],rows)}<h3>${isUsers?'Jul–Sep 2026 · Q2 FY27':fy(yi)+' · key figures'}</h3>
${isUsers?table(['Platform','Avg. monthly users','Source'],series.map((s,j)=>[s.name,cr(s.latest)+' Cr',ext(j?urls.toing:urls.q2,j?'Swiggy':'Eternal')])):table(['Platform','Monthly users','Daily orders','Order growth'],current)}
<p class="fine">${isUsers?'Latest quarterly user figures are shown separately from annual order totals.':'Cr = crore (10 million). L = lakh (100,000). Daily orders are annual averages.'}</p><div class="dual"><button class="minor" data-do="sources">Sources &amp; method</button><button class="primary" data-do="csv">Download CSV</button></div>`);
}
function sources(){show('Sources & method',`<h3>India App Store ranking</h3><p>These ranks compare the listed iOS apps by total rating count or average star score. Ratings cover all features in each listing. They give no measure of orders, items sold, downloads or sales. McDelivery covers west and south India.</p>
<p class="fine">The local Python server checks Apple’s India storefront when the page opens and every 15 minutes while the tab is visible. Opening the HTML file directly shows the last saved snapshot. Monitor shows the latest saved reading for each app per day, for up to 90 days. Daily changes use only apps seen on both days. Apple controls when the ratings change. Equal values share a rank. Saved figures are rounded as displayed on the listings reviewed on 14 December 2026. Zepto Café’s archived figure is from the India page at AppFollow. By default a partial refresh ranks fresh results only. Include last known ratings adds archived entries marked †. Check their dates before comparing.</p>
<div class="dual"><button class="minor" data-do="storeSources">All rating sources</button><button class="minor" data-do="ratingsCSV">Export ratings</button></div><h3>Reported orders</h3><p>We reviewed 16 food ordering apps. Only Zomato and Swiggy had a five-year series of India-wide food delivery orders in the sources checked. The comparison uses each company’s definition.</p>
<div class="notice"><strong>What counts as an order?</strong><p>Zomato includes cancelled orders. Swiggy counts completed orders. The lead measures the difference in reported totals. It cannot establish which app delivered the most individual items.</p></div>
<h3>How to read the charts</h3><ul>
<li>FY26 runs from 1 April 2025 to 31 March 2026. Select a point or bar to change the year.</li>
<li>1 crore (Cr) = 10 million. 1 lakh (L) = 100,000. Daily average divides annual orders by days in the year, including leap days.</li>
<li>Yearly growth compares the same platform with its previous fiscal year. FY22 has no prior year in the dataset.</li>
<li>The order split uses only the two reported totals. It does not measure India-wide market share. Monthly users are average transacting accounts.</li>
<li>Restaurant and marketplace records can overlap. The other app profiles show dated evidence separately. No missing totals are treated as zero.</li></ul>
<h3>Underlying reports</h3>
<ul class="refs"><li>${ext(urls.market,'Five-year series · Exhibit 3.37, p. 191')}<small>The Knowledge Company analysis in a SEBI-hosted filing. Both platforms, FY22–FY26, reported in millions.</small></li>
<li>${ext(urls.zom,'Eternal · FY26 annual report')}<small>Food delivery performance and glossary, PDF pages 19, 31 and 33–34.</small></li>
<li>${ext(urls.scmp,'Swiggy · FY26 shareholder letter')}<small>Food delivery definition, p. 19. See also ${ext(urls.swig,'annual reports')}.</small></li>
<li>${ext(urls.q2,'Eternal')} and ${ext(urls.toing,'Swiggy')} · Q2 FY27 <small>Quarterly customer activity appears in the monthly users detail view.</small></li></ul>
<p class="fine">Public data reviewed on 14 December 2026. These are published snapshots. Live comparisons require an authorised feed and reflect its coverage only.</p>
<div class="dual"><button class="minor" data-do="apps">Review 16 apps</button><button class="primary" data-do="export">Export data</button></div>`)}
const mark=p=>`<span class="mark" aria-hidden="true" style="background:${p.brand}">${p.mark}</span>`;
let group='All',search='',pid=0;
function apps(){
show('All 16 apps',`<p>Explore each source. We found nationwide annual order series for two apps. The remaining figures cover different periods, regions or measures.</p>
<div class="filters"><label class="search">${icon('search')}<input id="search" type="search" placeholder="Search apps" aria-label="Search apps" value="${esc(search)}"></label><label class="selectbox"><select id="group" aria-label="App type">${['All','Marketplace','Restaurant','Quick food','Multi-brand'].map(g=>`<option value="${g}" ${g===group?'selected':''}>${g==='All'?'All categories':g}</option>`).join('')}</select>${icon('down')}</label></div>
<div class="browse"><div id="apps"></div><div id="profile"></div></div>`,'wide');
$('#search').oninput=e=>{search=e.target.value;listApps()};$('#group').onchange=e=>{group=e.target.value;listApps()};listApps();$('#apps [aria-pressed=true]')?.scrollIntoView({block:'nearest'})}
function listApps(){
let ps=profiles.filter(p=>(group==='All'||group===p.group)&&norm(p.name).includes(norm(search)));
if(!ps.length){$('#apps').innerHTML='<p class="fine">No matches. Try a different name or category.</p>';$('#profile').innerHTML='';return}
if(!ps.some(p=>p.id===pid))pid=ps[0].id;
$('#apps').innerHTML=ps.map(p=>`<button class="approw" data-profile="${p.id}" aria-pressed="${p.id===pid}">${mark(p)}${p.name}${p.id<2?'<small>Orders</small>':''}</button>`).join('');profile(pid)}
function profile(i){pid=i;const p=profiles[i];$$('.approw').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.profile)===i));$('#profile').innerHTML=`
<div class="dual profileheading"><div><span class="eyebrow">${p.group} · ${i<2?'Annual orders available':'Annual orders unavailable'}</span><h3>${p.name}</h3></div></div>
<div class="mini"><div><b>${p.value}</b><p>${p.measure}</p><small>${p.when}</small></div>${courier(p).replaceAll('id="','id="mini-').replaceAll('url(#','url(#mini-').replaceAll('href="#','href="#mini-')}</div>
<p>${p.detail}</p><div class="profilefoot">${ext(p.url,p.source)}${'<button class="primary" data-jump="'+i+'">View app</button>'}</div>`;}
function download(name,rows){
const lines=rows.map(row=>row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',lines,'\r\n'],{type:'text/csv;charset=utf-8'}));a.download=name+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function exp(){show('Export data',`<p>Reports include the current snapshot and any local aggregates loaded in this tab.</p><button class="option" data-do="pdf">${icon('file')}<span>Download PDF report<small>Briefing with trends, rankings and evidence</small></span></button><button class="option" data-do="excel">${icon('grid')}<span>Download Excel workbook<small>Detailed worksheets with sources and calculations</small></span></button><p id="downloadstatus" role="status"></p>
<button class="option" data-do="ratingsCSV">${icon('download')}<span>App ratings and ranks<small>All 16 apps · source links and refresh status</small></span></button>
<button class="option" data-do="csv">${icon('download')}<span>Annual comparison<small>10 rows · two platforms · FY22–FY26</small></span></button>
<button class="option" data-do="profiles">${icon('download')}<span>All 16 app profiles<small>Measures, time periods, limitations and source links</small></span></button>
<button class="option" data-do="template">${icon('file')}<span>Order feed template<small>Empty CSV for authorised completed order totals</small></span></button>`,'small')}
function exportAnnual(){download('OrderLane_Annual',[
['fiscal_year','platform','basis','reported_orders_million','avg_monthly_users_million','daily_average_lakh','growth_pct','two_platform_pct','series_source','definition_source'],
...years.flatMap((v,i)=>series.map((s,j)=>[fy(i),s.name,s.basis,s.orders[i],s.users[i],avgDay(i,j),growth(s.orders,i),share(i,j).toFixed(3),urls.market,j?urls.scmp:urls.zom]))])}
const actions={sources,trend:()=>detail('trend'),users:()=>detail('users'),share:()=>detail('share'),close:()=>dlg.close(),apps:()=>{group='All';search='';pid=selected;apps()},export:exp,csv:exportAnnual,profiles:()=>download('OrderLane_Coverage',[['app','category','ranked','figure','measure','period','scope_note','source','url'],...profiles.map(p=>[p.name,p.group,p.id<2?'Yes':'No',p.value,p.measure,p.when,p.detail,p.source,p.url])])};
document.addEventListener('click',e=>{
let b=e.target.closest('[data-do],[data-p],[data-profile],[data-go],[data-year]');if(!b)return;
$('#tip').hidden=true;let ds=b.dataset;
if(ds.do){actions[ds.do]();return}
if('profile' in ds){profile(+ds.profile);return}
if('year' in ds){window.goHome?.();yi=+ds.year;view='orders'}
if('p' in ds)selected=+ds.p;
if('go' in ds){selected=+ds.go;yi=4;view='orders'}
dlg.close();render()});
new ResizeObserver(draw).observe($('#trend'));

