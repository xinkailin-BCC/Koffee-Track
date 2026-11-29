'use strict';
/* Read-only guide content: no user journal data or database migration is needed. */
let selectedOrigin='', originQuery='';
const ORIGIN_CONTINENTS=['Africa','Asia','Central America','South America','Caribbean','North America','Oceania'];
function originPlace(o){
  // Hawaii and Yunnan are regional origins, so use their location, not the country label point.
  if(o.id==='hawaii')return {x:67,y:181};
  if(o.id==='china')return {x:784,y:169};
  return WORLD_COUNTRIES.find(c=>c.id===o.mapId);
}
function originMap(origins,label,interactive){
  const points=origins.map(o=>{const p=originPlace(o);if(!p)return '';
    return interactive?`<g class="origin-point" data-action="open-origin" data-id="${esc(o.id)}" role="button" tabindex="0" aria-label="Explore ${esc(o.name)}"><circle cx="${p.x}" cy="${p.y}" r="8"></circle></g>`:`<g class="origin-point current"><circle cx="${p.x}" cy="${p.y}" r="13"></circle></g>`;
  }).join('');
  return `<div class="world-map guide-map"><svg viewBox="0 0 1000 403" role="img" aria-label="${esc(label)}"><path d="${WORLD_SHAPE}" fill-rule="evenodd" class="world-land"></path>${points}</svg></div>`;
}
function originSearchText(o){return cleanText([o.name,o.continent,o.location,...o.regions.map(r=>r.name)].join(' '));}
function showGuide(){
  const groups=ORIGIN_CONTINENTS.map(continent=>{
    const entries=ORIGINS.filter(o=>o.continent===continent).sort((a,b)=>a.name.localeCompare(b.name));
    return `<section class="origin-group"><div class="section-head"><h2>${esc(continent)}</h2><span>${entries.length} ${entries.length===1?'origin':'origins'}</span></div><div class="origin-list">${entries.map(o=>`<button class="origin-card" data-action="open-origin" data-id="${esc(o.id)}" data-search="${esc(originSearchText(o))}"><span class="origin-card-mark" aria-hidden="true">${icon('world')}</span><span><strong>${esc(o.name)}</strong><small>${esc(o.regions.map(r=>r.name).slice(0,3).join(' · '))}</small></span><b>›</b></button>`).join('')}</div></section>`;
  }).join('');
  page(`${header()}<p class="eyebrow">KOFFEE TRACK · COFFEE GUIDE</p><h1 class="title">Coffee origins.</h1><p class="subtitle">Trace your cup from the growing regions to the stories behind it.</p>${originMap(ORIGINS,'Map of coffee origins',true)}<p class="hint guide-map-hint">Tap a marker or browse below. Map: Natural Earth, public domain.</p><div class="field origin-search"><label for="originSearch">Search by country or region</label><input id="originSearch" type="search" autocomplete="off" placeholder="Try Yemen or Yirgacheffe" value="${esc(originQuery)}"></div><p class="hint" id="originCount" aria-live="polite"></p>${groups}<div class="empty-state hidden" id="originEmpty">No origins found. Try another country or region.</div><p class="hint guide-footer">Information adapted from Coffee Info. Growing conditions and processes can vary by farm. Source links and photos open in your browser.</p>`,true);
  filterOrigins();
}
function filterOrigins(){
  const query=cleanText(originQuery);let count=0;
  for(const section of root.querySelectorAll('.origin-group')){
    let visible=0;
    for(const card of section.querySelectorAll('.origin-card')){const match=!query||card.dataset.search.includes(query);card.hidden=!match;if(match){visible++;count++;}}
    section.hidden=!visible;
  }
  const countEl=$('#originCount');if(countEl)countEl.textContent=`${count} ${count===1?'origin':'origins'}`;
  const empty=$('#originEmpty');if(empty)empty.classList.toggle('hidden',count!==0);
}
function showOrigin(){
  const o=ORIGINS.find(x=>x.id===selectedOrigin);if(!o){screen='guide';showGuide();return;}
  const regions=o.regions.map((r,i)=>`<details class="origin-region"><summary><span><small>REGION ${String(i+1).padStart(2,'0')}</small><strong>${esc(r.name)}</strong></span></summary><div class="region-facts"><p><span>Reported altitude</span><strong>${esc(r.altitude)}</strong></p><p><span>Processes reported</span><strong>${esc(r.processes.map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(' · '))}</strong></p></div><p class="hint">A growing area in ${esc(o.name)}. Conditions and processing differ between individual farms.</p></details>`).join('');
  page(`${header(true)}<p class="eyebrow">${esc(o.continent)} · ORIGIN GUIDE</p><h1 class="title">${esc(o.name)}.</h1><p class="subtitle">${esc(o.location)}</p>${o.photo?`<figure class="origin-photo"><img src="${esc(o.photo.src)}" alt="${esc(o.photo.alt)}"><figcaption>${esc(o.photo.caption)} · <a href="${esc(o.photo.url)}">${esc(o.photo.credit)}</a> · <a href="${esc(o.photo.license)}">License</a></figcaption></figure>`:''}${originMap([o],`Location of ${o.name}`,false)}<p class="hint guide-map-hint">Country or regional location · Natural Earth map</p><div class="origin-fact-grid"><article><span>COFFEE &amp; VARIETIES</span><p>${esc(o.varieties)}</p></article><article><span>REPORTED PROCESSES</span><p>${esc(o.processes.map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(' · '))}</p></article></div><div class="section-head"><h2>Growing regions</h2><span>${o.regions.length} ${o.regions.length===1?'region':'regions'}</span></div><p class="hint">Tap a region for its reported altitude and processing.</p><div class="origin-regions">${regions}</div><section class="origin-story"><p class="eyebrow">PEOPLE &amp; HISTORY</p><h2>A story in every cup.</h2><p>${esc(o.culture)}</p></section><div class="section-head"><h2>Further reading</h2></div><p class="hint">This summary and its regional data use the Coffee Info origin profile. Explore its article and photos online.</p><a class="source-link" href="${esc(o.url)}">Coffee Info · ${esc(o.name)} <span>↗</span></a>${(o.extraSources||[]).map(source=>`<a class="source-link secondary" href="${esc(source.url)}">${esc(source.name)} <span>↗</span></a>`).join('')}<a class="source-link secondary" href="https://coffee-infos.com/en/origins">Coffee Info · All origins <span>↗</span></a><p class="hint guide-footer">Altitudes and processes are indicative. Check the producer’s information for your specific coffee.</p>`,true);
}
function attachOriginListeners(){
  root.addEventListener('click',e=>{const el=e.target.closest('[data-action="open-origin"]');if(!el)return;const found=ORIGINS.find(x=>x.id===el.dataset.id);if(!found)return;selectedOrigin=found.id;screen='origin';render();});
  root.addEventListener('input',e=>{if(e.target.id==='originSearch'){originQuery=e.target.value;filterOrigins();}});
  root.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.origin-point[data-action]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});
}
