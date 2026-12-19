'use strict';
const byId = id => document.getElementById(id);
const numberID = value => Number(value).toLocaleString('id-ID');
const network = readNetwork(SNAP_EDGES);
const demo = inducedGraph(network, DEMO_IDS);
const algorithms = { iterative: dfsIterative, recursive: dfsRecursive };
const pages = { eksplorasi: 'Eksplorasi graf', pengujian: 'Uji kinerja', panduan: 'Kode & hitungan', studi: 'Studi kasus' };
const paths = {
  graph:'<path d="m5 16 5-10 8 11M5 16l13 1"/><circle cx="5" cy="16" r="2.5"/><circle cx="10" cy="6" r="2.5"/><circle cx="18" cy="17" r="2.5"/>',
  chart:'<path d="M3 4v16h18M6 15l4-5 4 2 6-8"/>',book:'<path d="M12 6v14M3 4c4 0 6 0 9 2 3-2 5-2 9-2v14c-4 0-6 0-9 2-3-2-5-2-9-2z"/>',
  layers:'<path d="m3 7 9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4"/>',
  database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  cap:'<path d="m2 9 10-5 10 5-10 5zM6 11v5c4 3 8 3 12 0v-5"/>',
  expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
  sliders:'<path d="M4 7h6m4 0h6M4 17h10m4 0h2"/><circle cx="12" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
  play:'<path d="m7 4 12 8-12 8z" fill="currentColor" stroke="none"/>',
  route:'<circle cx="5" cy="17" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M5 14v-3a4 4 0 0 1 4-4h1m9 2v3a4 4 0 0 1-4 4h-2"/>',
  list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1"/>'
};
for (const el of document.querySelectorAll('i[data-icon]')) {
  el.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[el.dataset.icon]+'</svg>';
}
function setPage() {
  const hash = location.hash.slice(1);
  const key = Object.hasOwn(pages, hash) ? hash : 'eksplorasi';
  document.querySelectorAll('[data-page]').forEach(el => { el.hidden = el.dataset.page !== key; });
  document.querySelectorAll('[data-nav]').forEach(el => {
    if (el.dataset.nav === key) el.setAttribute('aria-current','page'); else el.removeAttribute('aria-current');
  });
  byId('crumb').textContent = pages[key];
  document.title = pages[key]+' · Simpul';
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',setPage);
document.querySelector('.skip').onclick = event => { event.preventDefault(); byId('main').focus(); };
const coords = {6:[61,163],95:[120,78],89:[179,153],19:[276,163],175:[234,247],227:[334,254],17:[340,79],41:[438,142],14:[558,129],28:[637,64],20:[566,231],2:[687,246],44:[444,248],11:[711,153]};
function pickedNodes(graph, result, start, target) {
  const picked = new Set([start,target]);
  if (graph.size <= 24) return Array.from(graph.keys());
  for (const id of result.path.slice(0,10).concat(result.path.slice(-6))) picked.add(id);
  for (const id of result.visited) { if (picked.size >= 24) break; picked.add(id); }
  for (const id of graph.keys()) { if (picked.size >= 24) break; picked.add(id); }
  return [...picked];
}
function arrangeNodes(ids, links) {
  // Buat tata letak deterministik hanya untuk bagian graf yang digambar.
  const n = ids.length;
  if (n === 1) return new Map([[ids[0],[385,147]]]);
  const points = ids.map((id,i) => {
    const angle = (2*Math.PI*i/n) - Math.PI/2;
    return [380+285*Math.cos(angle),150+109*Math.sin(angle)];
  });
  const indexes = new Map(ids.map((id,i)=>[id,i]));
  for (let k=0;k<85;k++) {
    const forces=points.map(([x,y])=>[(380-x)*.003,(150-y)*.003]);
    for(let i=0;i<n;i++) for(let j=0;j<i;j++) {
      const dx=points[i][0]-points[j][0], dy=points[i][1]-points[j][1];
      const dist=Math.max(1,Math.hypot(dx,dy)), repulse=3800/(dist*dist);
      forces[i][0]+=dx/dist*repulse; forces[i][1]+=dy/dist*repulse;
      forces[j][0]-=dx/dist*repulse; forces[j][1]-=dy/dist*repulse;
    }
    for(const [a,b] of links) {
      const i=indexes.get(a),j=indexes.get(b);
      const dx=points[j][0]-points[i][0],dy=points[j][1]-points[i][1],dist=Math.max(1,Math.hypot(dx,dy));
      const spring=(dist-95)*.012;
      forces[i][0]+=dx/dist*spring; forces[i][1]+=dy/dist*spring;
      forces[j][0]-=dx/dist*spring; forces[j][1]-=dy/dist*spring;
    }
    points.forEach((p,i)=>{p[0]=Math.max(32,Math.min(733,p[0]+forces[i][0]));p[1]=Math.max(35,Math.min(265,p[1]+forces[i][1]));});
  }
  return new Map(ids.map((id,i)=>[id,points[i]]));
}
function drawNetwork(graph,result,start,target,isDemo) {
  const ids=pickedNodes(graph,result,start,target), visible=new Set(ids);
  const links=[];
  for(const a of ids) for(const b of graph.get(a)) if(a<b && visible.has(b)) links.push([a,b]);
  const loc=isDemo ? new Map(ids.map(id=>[id,coords[id]])) : arrangeNodes(ids,links);
  const key=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
  const route=new Set(result.path.slice(1).map((id,i)=>key(result.path[i],id)));
  links.sort((a,b)=>Number(route.has(key(...a)))-Number(route.has(key(...b))));
  const lines=links.map(([a,b])=>{
    const [x1,y1]=loc.get(a),[x2,y2]=loc.get(b),on=route.has(key(a,b));
    return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+(on?'#22805a':'#a0b7a6')+'" stroke-width="'+(on?4:1.65)+'"/>';
  });
  const pathIds=new Set(result.path);
  const nodes=ids.map(id=>{
    const [x,y]=loc.get(id), first=id===start,last=id===target,active=pathIds.has(id);
    const radius=id>999?21:18;
    const fill=first?'#1a684c':last?'#edc781':active?'#d3eacb':'#e1ebe0';
    const border=last?'#9a732c':first||active?'#2b8056':'#90a895';
    const ring=first||last?'<circle r="'+(radius+6)+'" fill="none" stroke="'+(last?'#d3ac65':'#7db896')+'" stroke-width="1.5"/>':'';
    return '<g transform="translate('+x+' '+y+')"><title>Akun '+id+(first?' · asal':'')+(last?' · tujuan':'')+'</title>'+ring+'<circle r="'+radius+'" fill="'+fill+'" stroke="'+border+'" stroke-width="2"/><text dy=".35em" text-anchor="middle" fill="'+(first?'white':'#244836')+'" font-size="14">'+id+'</text></g>';
  });
  const svg='<svg viewBox="0 0 770 305" role="img" aria-label="Graf relasi akun '+start+' ke '+target+'; '+ids.length+' akun ditampilkan">'+lines.join('')+nodes.join('')+'</svg>';
  byId('map').innerHTML=svg;byId('large-svg').innerHTML=svg;
  return ids.length;
}
const searchForm=byId('search');
function inputSize() { return byId('scope').value==='full'?network.size:byId('size').valueAsNumber; }
function updateAccountFields(reset) {
  const isDemo=byId('scope').value==='demo';
  byId('size-label').hidden=byId('scope').value!=='custom';
  byId('size').disabled=byId('scope').value!=='custom';
  const n=inputSize();
  for(const [name,parent,preferred] of [['start','start-field',isDemo?6:0],['target','end-field',isDemo?28:n-1]]) {
    const old=byId(name)?.value;
    const field=document.createElement(isDemo?'select':'input');
    field.id=name;
    if(isDemo) for(const id of DEMO_IDS) field.add(new Option(String(id),String(id)));
    else {field.type='number';field.min=0;field.max=Number.isInteger(n)?n-1:4038;field.step=1;field.required=true;}
    field.value=!reset && old!==undefined && Number(old)<=n-1 ? old : (Number.isFinite(preferred) ? String(preferred) : '');
    byId(parent).replaceChildren(field);
  }
  byId('id-hint').textContent=isDemo?'':Number.isInteger(n)&&n>0&&n<=4039?'ID yang tersedia 0–'+(n-1)+'.':'Pilih 1–4.039 akun.';
}
byId('scope').onchange=()=>updateAccountFields(true);
byId('size').oninput=()=>updateAccountFields(false);
function graphForSize(n) {
  return inducedGraph(network,Array.from({length:n},(_,i)=>i));
}
const perPage=12;
let currentTrace=[], tracePage=0, traceTarget;
function renderTrace() {
  const offset=tracePage*perPage, rows=currentTrace.slice(offset,offset+perPage);
  byId('trace-rows').innerHTML=rows.map(([event,id,depth,checks],i)=>{
    const label=event==='kembali'?'Mundur dari akun':id===traceTarget?'Tujuan ditemukan':offset+i===0?'Mulai pencarian':'Kunjungi akun';
    return '<tr><td>'+numberID(offset+i+1)+'</td><td>'+id+'</td><td>'+label+'</td><td>'+numberID(depth)+'</td><td>'+numberID(checks)+'</td></tr>';
  }).join('');
  byId('trace-range').textContent='Langkah '+numberID(offset+1)+'–'+numberID(offset+rows.length)+' dari '+numberID(currentTrace.length);
  byId('prev').disabled=tracePage===0;byId('next').disabled=offset+perPage>=currentTrace.length;
}
byId('prev').onclick=()=>{tracePage--;renderTrace();};byId('next').onclick=()=>{tracePage++;renderTrace();};
function searchGraph() {
  const isDemo=byId('scope').value==='demo',n=isDemo?DEMO_IDS.length:inputSize();
  if(!Number.isInteger(n)||n<1||n>network.size) throw Error('Ukuran input harus bilangan bulat dari 1 sampai 4.039.');
  const {graph,edges}=isDemo?demo:graphForSize(n);
  const start=Number(byId('start').value),target=Number(byId('target').value);
  if(!graph.has(start)||!graph.has(target)) throw Error('Pilih ID asal dan tujuan yang ada pada input.');
  const mode=searchForm.elements.mode.value,trace=[];
  const result=algorithms[mode](graph,start,target,(...step)=>trace.push(step));
  const displayed=drawNetwork(graph,result,start,target,isDemo);
  byId('graph-caption').textContent=(isDemo?'Sampel demo':'Subgraf aktif')+' · '+numberID(n)+' akun · '+numberID(edges)+' relasi'+(displayed<n?' · peta menampilkan '+displayed+' akun':'');
  const found=result.path.length>0;
  byId('found').textContent=found?'Terhubung':'Tidak terhubung';byId('found').classList.toggle('off',!found);
  const chips=result.path.map(id=>'<b>'+id+'</b>').join('<em aria-hidden="true">→</em>');
  byId('result-body').innerHTML='<div class="result-in"><div><div class="small-label">'+(found?'Jalur DFS':'Pencarian selesai')+' · '+(mode==='iterative'?'Iteratif':'Rekursif')+' · '+start+' ke '+target+'</div><div class="path">'+(found?chips:'Tidak ada jalur pada graf yang dipilih.')+'</div></div><div class="stats"><div><strong>'+numberID(result.visited.size)+'</strong><small>Akun dikunjungi</small></div><div><strong>'+numberID(result.checks)+'</strong><small>Cek tetangga</small></div><div><strong>'+(found?numberID(result.path.length-1):'—')+'</strong><small>Relasi jalur</small></div></div></div>';
  currentTrace=trace;tracePage=0;traceTarget=target;renderTrace();
  byId('trace-caption').textContent=(mode==='iterative'?'Stack eksplisit':'Call stack')+' · Masuk dan mundur per akun, dengan pemeriksaan tetangga kumulatif.';
  byId('search-error').hidden=true;
}
function submitSearch() {
  try {searchGraph();} catch(error) {
    const alert=byId('search-error');alert.hidden=false;
    alert.textContent=(error instanceof RangeError?'Batas call stack browser tercapai. Coba ukuran lebih kecil atau pilih DFS iteratif.':error.message)+' Peta dan hasil tetap menunjukkan pencarian terakhir yang selesai.';
  }
}
searchForm.onsubmit=e=>{e.preventDefault();submitSearch();};
byId('expand').onclick=()=>byId('big-map').showModal();byId('close-map').onclick=()=>byId('big-map').close();
byId('try-example').onclick=()=>{
  byId('scope').value='demo';updateAccountFields(true);byId('start').value=2;byId('target').value=28;searchForm.elements.mode.value='iterative';submitSearch();location.hash='eksplorasi';
};
byId('code-i').textContent=dfsIterative.toString();byId('code-r').textContent=dfsRecursive.toString();
setPage();updateAccountFields(true);submitSearch();
