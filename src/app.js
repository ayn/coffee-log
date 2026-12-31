const el = selector => document.querySelector(selector);
const icons={
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 chevron:'<path d="m6 9 6 6 6-6"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 share:'<path d="M12 15V3m-4 4 4-4 4 4M5 10H4v11h16V10h-1"/>',
 link:'<path d="m10 14 4-4m-6 1-3 3a4 4 0 0 0 5.6 5.6l3-3M16 13l3-3a4 4 0 0 0-5.6-5.6l-3 3"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 bean:'<ellipse cx="12" cy="12" rx="8" ry="11" transform="rotate(40 12 12)"/><path d="M18.7 4C9 5 15 17 5 20"/>',
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M3 12h18"/>',
 flame:'<path d="M13 2C15 9 4 9 6 5c-7 12 1 17 6 17s12-6 5-14c1 5-2 5-2 5 2-6-2-11-2-11Z"/><path d="M10 21q-2-3 2-6 4 4 1 6"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.4M3 12h.4M3 19h.4" stroke-width="2.3"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 sort:'<path d="m3 9 4-4 4 4m-4-4v14m6-4 4 4 4-4M17 5v14"/>',
 down:'<path d="M12 4v16m-6-6 6 6 6-6"/>',
 pause:'<path stroke-width="3.5" d="M8 5v14M16 5v14"/>',
 play:'<path fill="currentColor" d="m7 4 12 8-12 8Z"/>',
 filter:'<path d="M4 7h6m5 0h5M4 17h2m5 0h9"/><circle cx="12.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 check:'<path d="M4 12l5 5L20 6"/>'
};
function icon(name){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replaceAll('gesha','geisha').replaceAll('faysell','faysel');
const months=['Unknown','January','February','March','April','May','June','July','August','September','October','November','December'];
const coffees=JSON.parse(el('#dataset').textContent);
const pageURL=new URL(location.href), params=pageURL.searchParams;
// Keep links shared with the previous variety spelling working.
if(params.has('variety'))params.set('variety',params.get('variety').replace(/Geisha/g,'Gesha'));
const query=el('input[type=search]'), dialog=el('dialog'),results=el('#results');
const byName=new Intl.Collator('en',{sensitivity:'base',numeric:true});
const unique=xs=>[...new Set(xs)];
const facets={origin:'Origin',variety:'Variety',process:'Process',roaster:'Roaster',country:'Roaster country',month:'Month'};
const columns={coffee:'Coffee',roaster:'Roaster',origin:'Origin',variety:'Variety',process:'Process',month:'Month'};
const brewDates=a=>a.brewMonths??(a.month?[a.month]:[]);
const usingBrews=()=>params.get('dates')==='brew';
const dates=a=>usingBrews()?brewDates(a):[a.recordMonth];
const monthNumber=a=>Math.max(0,...dates(a));
const field=(a,k)=>k==='month'?months[monthNumber(a)]:a[k]||'Unknown';
// A blend contributes once to each named origin or variety.
const labelsFor=(coffee,key)=>coffee.components && (key==='origin'||key==='variety')
 ? unique(coffee.components.map(part=>part[key]||'Unknown'))
 : [field(coffee,key)];
const years=unique(coffees.map(a=>a.year)).sort((a,b)=>b-a);
const hosted=pageURL.protocol!=='file:';
const pathYear=hosted && pageURL.pathname.match(/^\/(\d{4})\/?$/)?.[1];
const legacyYear=years.find(y=>String(y)===params.get('year'));
let selectedYear=pathYear ? Number(pathYear) : legacyYear ?? years[0];
const year=()=>selectedYear;
function pinYear(url){
 url.pathname='/'+year();
 url.searchParams.delete('year');
}
const setForYear=()=> coffees.filter(a=>a.year===year()&&(!usingBrews()||brewDates(a).length));
function update(key,value){
 if(key==='year'){
  selectedYear=Number(value);
  if(hosted)pinYear(pageURL);
 }else if(value)params.set(key,value);else params.delete(key);
 if(location.protocol!=='file:')history.replaceState(null,'',pageURL);
}
function updateClock(){
 el('time').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Taipei',hour12:false});
}
updateClock();setInterval(updateClock,1000);
let paused=reduced.matches;
function motion(){
 document.body.classList.toggle('paused',paused);
 const b=el('#motion');
 b.innerHTML=icon(paused?'play':'pause');
 b.title=paused?'Play landscape':'Pause landscape';
 b.setAttribute('aria-label',b.title);
}
el('#motion').onclick=()=>{paused=!paused;motion()};
reduced.onchange=()=>{paused=reduced.matches;motion()};
motion();
let timer;
function toast(msg){
 const t=el('#toast');t.textContent=msg;t.classList.add('open');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('open'),2600);
}
function modal(body){
 el('#inside').innerHTML='<button class="close" aria-label="Close">'+icon('close')+'</button>'+body;
 el('.close').onclick=()=>dialog.close();dialog.showModal();
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
el('#share').innerHTML=icon('share')+'<span>Share view</span>';
el('#share').setAttribute('aria-label','Share view');
el('#share').onclick=async()=>{
 if(location.protocol==='file:'){toast('Open the hosted page to share a link.');return}
 const shareURL=new URL(pageURL);
 pinYear(shareURL);
 try{await navigator.clipboard.writeText(shareURL.href);toast('View link copied')}
 catch{modal('<h2>Share view</h2><input readonly aria-label="View link" value="'+esc(shareURL.href)+'">');el('dialog input').select()}
};
function controls(sel,items,action){
 const wrap=el(sel);wrap.replaceChildren();
 for(const [name,label,pressed] of items){
  const b=document.createElement('button');
  b.setAttribute('aria-pressed',pressed);b.innerHTML=label;b.title=name;b.setAttribute('aria-label',name);
  b.onclick=()=>action(name);wrap.append(b);
 }
}
function choose(k,label,values){
 const box=document.createElement('label');box.className='choice';
 const select=document.createElement('select');select.setAttribute('aria-label',label);
 if(k!=='year')select.add(new Option(label,''));
 for(const v of values)select.add(new Option(v,v));
 select.disabled=k==='year'&&values.length===1;
 const chosen=k==='year'?String(year()):params.get(k);
 if(chosen)select.value=chosen;
 select.onchange=()=>{update(k,select.value);render();el('[aria-label="'+label+'"]').focus()};
 box.innerHTML='<span>'+esc(chosen||label)+'</span>'+icon('chevron');
 box.append(select);box.classList.toggle('chosen',!!chosen&&k!=='year');return box;
}
function resetFilters(){
 for(const k of [...Object.keys(facets),'q'])update(k,'');
 query.value='';
}
function clearFilters(){resetFilters();render()}
el('#filterToggle').onclick=()=>{const on=el('#facets').classList.toggle('expanded');el('#filterToggle').setAttribute('aria-expanded',on)};
query.oninput=()=>{update('q',query.value);render()};
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!dialog.open&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();query.focus()}
 if(e.key==='Escape'&&document.activeElement===query){query.value='';query.oninput();query.blur()}
});
const colors={Washed:'blue',Honey:'gold',Natural:'coral',Anaerobic:'violet',Decaf:'green'};
function badge(a){
 return '<span class="badge '+(colors[a.process]||'neutral')+'"><i></i>'+esc(a.process||'Unknown')+'</span>';
}
function tile(a){
 // Each lot gets its own landscape, with a palette shared by its origin.
 const palette={Panama:['#ffdf91','#fc9062','#aa4c3b','#4b2332'],Ethiopia:['#f4dc92','#9cbd8f','#437b6d','#16383c'],China:['#f2acc2','#be84bc','#654d87','#312444'],Colombia:['#f7df88','#dca03f','#a05524','#44231b']};
 const p=palette[a.origin]||['#f3c4a4','#82acba','#386582','#162d47'];
 const rand=randomFor([...a.coffee+a.process+a.roaster].reduce((s,c)=>s*31+c.charCodeAt(0)>>>0,11));
 let art='<rect width="68" height="56" fill="'+p[1]+'"/><circle cx="'+(13+rand()*40)+'" cy="17" r="10" fill="'+p[0]+'"/>';
 for(let i=0;i<3;i++){
  let pts='M-1 58';
  for(let x=-1;x<75;x+=4)pts+=' L'+x+' '+(23+i*9+Math.sin(x*.081+rand()*.5+i*2)*7+rand()*5);
  art+='<path d="'+pts+' V58Z" fill="'+p[i+1]+'" stroke="'+p[0]+'" stroke-opacity=".58" stroke-width=".85"/>';
 }
 return '<svg aria-hidden="true" class="tile" viewBox="0 0 68 56">'+art+'</svg>';
}
const flags={
 Honduras:'🇭🇳',
 'United States':'🇺🇸', France:'🇫🇷', Czechia:'🇨🇿', Taiwan:'🇹🇼', Belgium:'🇧🇪', Spain:'🇪🇸',
 'South Korea':'🇰🇷', Singapore:'🇸🇬', 'United Kingdom':'🇬🇧', Canada:'🇨🇦', Mexico:'🇲🇽',
 Ecuador:'🇪🇨',Yemen:'🇾🇪',Thailand:'🇹🇭',Rwanda:'🇷🇼',Burundi:'🇧🇮',Brazil:'🇧🇷',Vietnam:'🇻🇳','El Salvador':'🇸🇻',Mexico:'🇲🇽',Indonesia:'🇮🇩',India:'🇮🇳',Panama:'🇵🇦',Ethiopia:'🇪🇹',Colombia:'🇨🇴',China:'🇨🇳',Peru:'🇵🇪','Costa Rica':'🇨🇷',Kenya:'🇰🇪',Ecuador:'🇪🇨',Burundi:'🇧🇮',Guatemala:'🇬🇹'};
function row(a){
 const m=params.get('month')||field(a,'month');
 return tile(a)+'<span class="lot"><strong>'+esc(a.coffee)+'</strong><small>'+esc(a.status||a.region||a.series||a.detail||a.origin)+'</small></span>'+
 '<span class="roast">'+esc(a.roaster)+'<small>'+esc(a.country||'')+'</small></span>'+
 '<span class="origin"><span aria-hidden="true">'+(flags[a.origin]||'')+'</span>'+esc(a.origin||'Unknown')+'</span>'+
 '<span class="variety">'+esc(a.variety||'—')+'</span>'+badge(a)+'<span class="month">'+(m==='Unknown'?'—':m.slice(0,3))+'</span>'+icon('arrow');
}

function componentLabel(part){
 const label=[part.origin,part.name,part.method];
 if(part.variety&&!part.method.includes(part.variety))label.push(part.variety);
 return label.join(' · ');
}

function openCoffee(a){
 const fields={
  'Origin':[a.region,a.origin].filter(Boolean).join(', '),
  ...Object.fromEntries((a.components||[]).map((part,i)=>['Component '+(i+1),componentLabel(part)])),
  'Roasted in':[a.city,a.country].filter(Boolean).join(', '),
  Variety:a.variety,Process:a.detail||a.process,Producer:a.producer,Harvest:a.harvestMonth?months[a.harvestMonth]+" "+a.harvest:a.harvest,
  Farm:a.farm,'Lot code':a.lotCode,Elevation:a.altitude,Quantity:a.quantity,
  Roasted:a.roastDate,'Tasting notes':a.notes,
  Released:a.releaseDate,
  'Season release':a.release,Status:a.status,
  [a.release&&!a.calendar?'Roast window':'Recorded']:months[a.recordMonth]+' '+a.year,
  'Brew months':brewDates(a).map(m=>months[m]).join(', ')||(a.status?'':'Month unknown'),
  Source:a.source,Series:a.series!==a.roaster?a.series:''
 };
 modal('<div class="detailtop">'+tile(a)+esc(a.series||a.roaster)+'</div><h2>'+esc(a.coffee)+'</h2><p>'+esc(a.roaster)+'</p><dl>'+Object.entries(fields).filter(([,v])=>v).map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl><button class="control" id="more">More from '+esc(a.roaster)+'</button>');
 if(a.calendar){
  const link=document.createElement('a');
  link.href=a.calendar;link.textContent='HYUNAH lot notes ↗';
  link.className='control';link.target='_blank';link.rel='noopener noreferrer';
  el('#more').after(link);
 }
 el('#more').onclick=()=>{dialog.close();clearFilters();update('roaster',a.roaster);render()};
}
const headings={origin:'Origins',roaster:'Roasters',variety:'Varieties',country:'Roasters by country'};
function breakdown(records,key){
 const groups=new Map();
 for(const c of records){
  for(const name of labelsFor(c,key)){
   if(name==='Unknown')continue;
   if(!groups.has(name))groups.set(name,{count:0,country:key==='roaster'?c.country:undefined});
   const group=groups.get(name);
   if(key==='country'){
    group.roasters??=new Set();
    group.roasters.add(c.roaster);
    group.count=group.roasters.size;
   }else group.count++;
  }
 }
 return [...groups].sort(([a,x],[b,y])=>y.count-x.count||byName.compare(a,b));
}
function selectGroup(key,name){
 if(dialog.open)dialog.close();
 el('#review').open=false;
 resetFilters();
 update(key,name);
 render();
 el('#active button').focus();
}
function showIndex(key,rows){
 const hint=key==='country'?'Counts are distinct roasters. Select a country to see its coffees.':'Select a name to filter the log.';
 modal('<h2>'+headings[key]+'</h2><p>'+year()+' · '+hint+'</p><div class="browse"></div>');
 const list=el('.browse');
 for(const [name,{count,country,roasters}] of rows){
  const button=document.createElement('button');
  const flag=key==='roaster'?flags[country]:key==='origin'||key==='country'?flags[name]:undefined;
  const note=roasters?[...roasters].sort(byName.compare).join(', '):key==='roaster'?country||'Unconfirmed':'';
  button.innerHTML=(flag?'<span aria-hidden="true">'+flag+'</span>':'')+'<span>'+esc(name)+(note?'<small>'+esc(note)+'</small>':'')+'</span><b>'+count+'</b>';
  button.onclick=()=>selectGroup(key,name);
  list.append(button);
 }
}
let reviewKey;
function renderReview(records,groups){
 const keyForView=year()+'-'+usingBrews();
 if(reviewKey===keyForView)return;
 reviewKey=keyForView;
 const review=el('#review');
 review.hidden=!records.length;
 if(review.hidden)return;
 el('#reviewTitle').textContent=year()+' in review';
 const tally=(n,unit)=>n+' '+unit+(n===1?'':'s');
 const topOrigins=groups.origin.slice(0,3).map(([name])=>name);
 const names=new Intl.ListFormat('en');
 const sets=topOrigins.map(origin=>new Set(records.filter(c=>labelsFor(c,"origin").includes(origin)).map(c=>c.roaster)));
 const shared=sets.length===3?[...sets[0]].filter(r=>sets.every(set=>set.has(r))).sort(byName.compare):[];
 const headline=el('#highlight');
 const tie=shared.length && shared.length<sets[0].size && sets.every(set=>set.size===sets[0].size);
 headline.textContent=topOrigins.length?"Top origins · "+names.format(topOrigins):tally(records.length,"coffee");
 const picks=el('#picks');
 picks.replaceChildren();
 function pick(title,label,action){
  const button=document.createElement('button');
  button.innerHTML='<small>'+esc(title)+'</small>'+esc(label);
  button.onclick=action;
  picks.append(button);
 }
 const leader=groups.roaster[0];
 if(leader){
  const [roaster,{count}]=leader;
  pick('Most coffees',roaster+' · '+tally(count,'coffee'),()=>selectGroup('roaster',roaster));
 }
 if(year()===2026 && !usingBrews()){
  const center=records.find(c=>c.roaster==='Center Coffee'&&c.coffee.includes('Esmeralda')&&c.process==='Natural');
  if(center){
   pick('Best packaging',center.roaster,()=>selectGroup('roaster',center.roaster));
   pick('Most memorable brew',center.roaster+' · Esmeralda Noria 4NB Natural',()=>openCoffee(center));
  }
 }
 const seasonNote=el("#seasonNote");
 seasonNote.hidden=year()!==2026||usingBrews();
 if(!seasonNote.hidden){
  seasonNote.innerHTML='<button>Aviary</button> ranks high because I subscribed to the 2026 season. I picked up all 12 releases (#022–033), plus #018 from the HYUNAH Advent calendar.';
  seasonNote.querySelector("button").onclick=()=>selectGroup("roaster","Aviary");
 }
 const facts=el('#facts');
 facts.replaceChildren();
 if(tie){
  const line=document.createElement('p');
  line.textContent=names.format(topOrigins)+" each had coffees from "+sets[0].size+" roasters. "+names.format(shared)+(shared.length===1?' was the only roaster':' were the only roasters')+' with coffees from all three top origins.';
  facts.append(line);
 }
 const rankings=el('#rankings');
 rankings.replaceChildren();
 for(const [key,title] of Object.entries(headings)){
  const rows=groups[key];
  if(!rows.length)continue;
  const section=document.createElement('section');
  const heading=document.createElement('h3');
  heading.textContent=title;
  section.append(heading);
  for(const [label,{count}] of rows.slice(0,5)){
   const button=document.createElement('button');
   button.innerHTML='<span>'+esc(label)+'</span><b>'+count+'</b>';
   button.style.setProperty('--share',100*count/rows[0][1].count+'%');
   button.onclick=()=>selectGroup(key,label);
   section.append(button);
  }
  if(rows.length>5){
   const more=document.createElement('button');
   more.className='see-all';
   more.textContent='All '+rows.length+' '+(key==='country'?'countries':title.toLowerCase());
   more.setAttribute('aria-haspopup','dialog');
   more.onclick=()=>showIndex(key,rows);
   section.append(more);
  }
  rankings.append(section);
 }
}
function render(){
 const inYear=setForYear(),cards=params.get('view')==='grid';
 const yearBox=el('.yearbox');
 const missingYear=!years.includes(year());
 yearBox.replaceChildren(choose('year','Year',missingYear?[year(),...years]:years));
 const stats=el('#stats');
 stats.replaceChildren();
 const groups=Object.fromEntries(Object.keys(headings).map(key=>[key,breakdown(inYear,key)]));
 renderReview(inYear,groups);
 for(const [ic,key] of [['bean','coffee'],['globe','origin'],['flame','roaster']]){
  const counts=groups[key]||[];
  const n=key==='coffee'?inYear.length:counts.length;
  const label=key+(n===1?'':'s');
  const stat=document.createElement('span');
  const control=counts.length?document.createElement('button'):stat;
  control.innerHTML=icon(ic)+'<b>'+n+'</b> '+label;
  if(counts.length){
   control.setAttribute('aria-haspopup','dialog');
   control.onclick=()=>showIndex(key,counts);
   stat.append(control);
  }
  stats.append(stat);
 }
 const brewMode=usingBrews();
 controls('#mode',[['All coffees','All coffees <b>'+coffees.filter(a=>a.year===year()).length+'</b>',!brewMode],['Brew months','Brew months',brewMode]],mode=>{
  update('dates',mode==='Brew months'?'brew':'');update('month','');render();
 });
 controls('#layout',[['List',icon('list'),!cards],['Grid',icon('grid'),cards]],name=>{update('view',name==='Grid'?'grid':'');render()});
 el('#share').hidden=location.protocol==='file:';
 el('#share').disabled=false;
 el('#filterToggle').innerHTML=icon('filter')+'Filters';
 el('#facets').replaceChildren();el('#active').replaceChildren();
 const f=Object.keys(facets);
 for(const k of f){
  let values=k==='month'?unique(inYear.flatMap(dates).map(i=>months[i])):unique(inYear.flatMap(a=>labelsFor(a,k)));
  if(k==='month')values=months.filter(m=>values.includes(m));else values.sort(byName.compare);
  el('#facets').append(choose(k,k==='month'&&brewMode?'Brew month':facets[k],values));
  if(!params.get(k))continue;
  const b=document.createElement('button');b.innerHTML=esc(facets[k])+': '+esc(params.get(k))+icon('close');
  b.onclick=()=>{update(k,'');render()};el('#active').append(b);
 }
 if(el('#active').childElementCount||params.has('q')){
  const clear=document.createElement('button');clear.textContent='Clear all';clear.onclick=clearFilters;el('#active').append(clear);
 }
 const q=norm(query.value.trim()).split(/\s+/);
 const matches=inYear.filter(a=>{
  for(const k of f){
   if(!params.has(k))continue;
   const selected=params.get(k);
   if(k==='month'?!dates(a).includes(months.indexOf(selected)):!labelsFor(a,k).includes(selected))return false;
  }
  if(!q[0])return true;
  const parts=(a.components||[]).flatMap(part=>Object.values(part));
  const text=norm([...Object.values(a),...parts,field(a,'month')].join(' '));
  return q.every(part=>text.includes(part));
 });
 const sort=Object.hasOwn(columns,params.get('sort'))?params.get('sort'):'month',dir=params.get('dir')==='asc'?1:-1;
 const value=a=>sort==='month'?(monthNumber(a)):String(a[sort]||'');
 matches.sort((a,b)=>{
  const x=value(a),y=value(b);
  if(!x||!y)return Number(!x)-Number(!y);
  return dir*(sort==='month'?x-y:byName.compare(x,y));
 });
 el('#columns').replaceChildren();
 el('#columns').hidden=cards;
 for(const [k,v] of Object.entries(columns)){
  const b=document.createElement('button');b.innerHTML=(k==='month'?(brewMode?'Brewed':'Month'):v)+icon(k===sort?'down':'sort');
  if(k===sort)b.className=dir===1?'asc':'desc';
  b.onclick=()=>{update('sort',k);update('dir',k===sort&&dir===1?'desc':'asc');render();el('#columns').children[Object.keys(columns).indexOf(k)].focus()};
  el('#columns').append(b);
 }
 const ctx=el('#context');
 ctx.replaceChildren();
 if(brewMode){
  ctx.textContent='Months with a dated brew note. A coffee can appear in more than one month.';
 }
 results.classList.toggle('grid',cards);results.replaceChildren();
 matches.forEach((a,i)=>{
  const b=document.createElement('button');b.className='entry';b.innerHTML=row(a);
  b.style.setProperty('--idx',Math.min(i,7));b.onclick=()=>openCoffee(a);results.append(b);
 });
 if(!matches.length){
  const empty=document.createElement('div');empty.className='empty';
  if(missingYear){
   empty.innerHTML='<h2>No coffees logged for '+year()+'</h2><button class="control">View '+years[0]+'</button>';
   empty.querySelector('button').onclick=()=>{update('year',years[0]);render()};
  }else{
   empty.innerHTML='<h2>No coffees match</h2><button class="control">Clear filters</button>';
   empty.querySelector('button').onclick=clearFilters;
  }
  results.append(empty);
 }
 el('#count').textContent=matches.length+' of '+inYear.length+' coffees';
}
if(hosted && (pathYear || params.has('year'))){
 if(pathYear || legacyYear)pinYear(pageURL);
 else params.delete('year');
 history.replaceState(null,'',pageURL);
}
query.value=params.get('q')||'';
render();
