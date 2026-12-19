'use strict';
let measuredRows=[];
const scenarios={end:'Target ID terakhir',same:'Asal = tujuan',deep:'Target terakhir dikunjungi DFS'};
const methodText='Setiap ukuran memakai ID 0 hingga V − 1. Dua versi menerima graf, asal, tujuan, dan urutan tetangga yang sama. Grafik memakai median 7 kelompok pengulangan setelah pemanasan. Waktu hanya mencakup fungsi pencarian.';
byId('method').textContent=methodText;
byId('plot').innerHTML='<div class="empty">Grafik akan muncul setelah pengukuran pertama.</div>';
function parseSizes(raw) {
  const tokens=raw.split(',').map(t=>t.trim());
  if(!tokens.length||tokens.length>16||tokens.some(t=>!/^([1-9]\d*|[1-9]\d{0,2}(\.\d{3})+)$/.test(t))) throw Error('Masukkan 1–16 ukuran, misalnya 10, 100, 500, 1.000.');
  const sizes=[...new Set(tokens.map(t=>Number(t.replaceAll('.',''))))].sort((a,b)=>a-b);
  if(sizes.some(n=>n<1||n>4039)) throw Error('Setiap ukuran harus berada dalam rentang 1–4.039 akun.');
  return sizes;
}
const median=values=>values.slice().sort((a,b)=>a-b)[Math.floor(values.length/2)];
const frame=()=>new Promise(resolve=>setTimeout(resolve,0));
function benchmarkCase(graph, target, sampleCount=7) {
  const funcs=[dfsIterative,dfsRecursive], safe=[true,true];
  const reference=dfsIterative(graph,0,target);
  for(let i=0;i<2;i++) {
    try {
      const answer=funcs[i](graph,0,target);
      if(answer.checks!==reference.checks || answer.visited.size!==reference.visited.size || answer.path.join(',')!==reference.path.join(',')) throw Error('Dua implementasi menghasilkan penelusuran berbeda.');
    } catch(err) {
      if(i===1 && err instanceof RangeError) safe[i]=false; else throw err;
    }
  }
  // Gunakan ukuran batch yang sama; cukup besar agar waktu singkat dapat terukur.
  function batch(index,count) {
    const begin=performance.now();
    for(let j=0;j<count;j++) funcs[index](graph,0,target);
    return performance.now()-begin;
  }
  let count=1;
  while(count<32768) {
    const times=funcs.map((_,i)=>safe[i]?batch(i,count):0);
    if(Math.max(...times)>=5) break;
    count*=2;
  }
  const samples=[[],[]];
  for(let k=0;k<sampleCount;k++) {
    for(const i of k%2?[1,0]:[0,1]) if(safe[i]) samples[i].push(batch(i,count)/count);
  }
  return {visited:reference.visited.size,checks:reference.checks,found:reference.path.length>0,iter:median(samples[0]),rec:safe[1]?median(samples[1]):null,batch:count};
}
function timeLabel(ms) {
  if(ms===null) return 'Batas stack';
  if(ms===0) return '< resolusi timer';
  return ms.toLocaleString('id-ID',{maximumSignificantDigits:4});
}
function plotRows(rows) {
  if(!rows.length) return;
  const w=760,h=260,pad={l:82,r:28,t:15,b:55};
  const minV=rows[0].v,maxV=rows.at(-1).v;
  const maxT=Math.max(0.000001,...rows.flatMap(row=>[row.iter,row.rec??0]))*1.1;
  const x=v=>minV===maxV?(pad.l+w-pad.r)/2:pad.l+(w-pad.l-pad.r)*(v-minV)/(maxV-minV);
  const y=t=>h-pad.b-(h-pad.t-pad.b)*t/maxT;
  let body='';
  for(let i=0;i<=4;i++) {
    const t=maxT*i/4;
    body+='<line x1="'+pad.l+'" y1="'+y(t)+'" x2="'+(w-pad.r)+'" y2="'+y(t)+'" stroke="#dce6de"/><text x="'+(pad.l-8)+'" y="'+(y(t)+4)+'" text-anchor="end">'+t.toLocaleString('id-ID',{maximumSignificantDigits:2})+'</text>';
  }
  let lastTick=-100;
  rows.forEach(({v},i)=>{
    const px=x(v);
    if(i===rows.length-1 || (px-lastTick>=55 && (i===0 || x(maxV)-px>=55))) {
      body+='<text x="'+px+'" y="'+(h-pad.b+19)+'" text-anchor="middle">'+numberID(v)+'</text>';
      lastTick=px;
    }
  });
  for(const [field,color,title] of [['iter','#1b7559','Iteratif'],['rec','#9c5719','Rekursif']]) {
    let pen=false, path='',dots='';
    for(const row of rows){
      if(row[field]===null){pen=false;continue;}
      path+=(pen?'L':'M')+x(row.v)+' '+y(row[field])+' ';pen=true;
      dots+='<circle cx="'+x(row.v)+'" cy="'+y(row[field])+'" r="4" fill="'+color+'"><title>'+title+' · V='+row.v+' · '+timeLabel(row[field])+' ms</title></circle>';
    }
    body+='<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="2.5" '+(field==='rec'?'stroke-dasharray="6 3"':'')+'/>'+dots;
  }
  byId('plot').innerHTML='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Grafik median waktu DFS iteratif dan rekursif. Angka lengkap tersedia pada tabel." fill="#456050" font-family="system-ui" font-size="13">'+body+'<text x="18" y="112" transform="rotate(-90 18 112)" text-anchor="middle">Waktu (ms)</text><text x="390" y="250" text-anchor="middle">Jumlah akun (V)</text></svg><div class="chart-key"><span><i></i>Iteratif</span><span><i></i>Rekursif</span></div>';
}
function renderBench(rows) {
  byId('bench-rows').innerHTML=rows.map(r=>'<tr><td>'+numberID(r.v)+'</td><td>'+numberID(r.e)+'</td><td>0 → '+r.target+'</td><td>'+numberID(r.visited)+'</td><td>'+numberID(r.checks)+'</td><td>'+timeLabel(r.iter).replace('<','&lt;')+'</td><td>'+timeLabel(r.rec).replace('<','&lt;')+'</td></tr>').join('');
  plotRows(rows);
}
byId('bench').onsubmit=async e=>{
  e.preventDefault();
  const message=byId('bench-error');message.hidden=true;
  let sizes;
  try {sizes=parseSizes(byId('sizes').value);} catch(err){message.hidden=false;message.textContent=err.message;return;}
  const scenario=byId('scenario').value;
  const controls=[byId('bench-run'),byId('scenario'),byId('sizes')];
  controls.forEach(el=>el.disabled=true);
  byId('export').disabled=true;byId('bench-analysis').textContent='';measuredRows=[];
  byId('bench-rows').replaceChildren();byId('plot').innerHTML='<div class="empty">Pengukuran sedang berjalan…</div>';
  try {
    for(const v of sizes){
      byId('bench-state').textContent='Mengukur '+numberID(v)+' akun…';await frame();
      const {graph,edges}=graphForSize(v);
      const target=scenario==='deep'?Array.from(dfsIterative(graph,0,-1).visited).at(-1):scenario==='end'?v-1:0;
      const result=benchmarkCase(graph,target);
      measuredRows.push({v,e:edges,target,scenario,...result});
      renderBench(measuredRows);
    }
    const r=measuredRows.at(-1);
    const comparison=r.rec===null?'Versi rekursif mencapai batas stack pada browser ini.':r.iter===r.rec?'Median kedua versi sama pada ukuran ini.':'Median '+(r.iter<r.rec?'iteratif':'rekursif')+' lebih kecil pada pengukuran ini.';
    byId('bench-analysis').textContent='Pada V = '+numberID(r.v)+' dan E = '+numberID(r.e)+', DFS mengunjungi '+numberID(r.visited)+' akun dan memeriksa '+numberID(r.checks)+' entri tetangga. '+comparison+' Kelas waktu terburuk kedua versi tetap O(V + E). Angka milidetik dapat berubah antarperangkat dan antarpercobaan.';
    byId('bench-state').textContent=scenarios[scenario]+' · '+sizes.length+' ukuran selesai · median 7 kelompok.';
  } catch(err) {message.hidden=false;message.textContent=err.message;byId('bench-state').textContent='Pengukuran terhenti. '+measuredRows.length+' ukuran selesai.';}
  finally {controls.forEach(el=>el.disabled=false);byId('export').disabled=!measuredRows.length;}
};
byId('export').onclick=()=>{
  const header='skenario,V,E,asal,tujuan,terhubung,akun_dikunjungi,cek_tetangga,iteratif_ms,rekursif_ms,status_rekursif,ulangan_per_kelompok,jumlah_kelompok';
  const lines=measuredRows.map(r=>[scenarios[r.scenario],r.v,r.e,0,r.target,r.found,r.visited,r.checks,r.iter,r.rec??'',r.rec===null?'batas_stack':'selesai',r.batch,7].join(','));
  const url=URL.createObjectURL(new Blob([header+'\r\n'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='pengukuran-dfs-facebook.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
};
