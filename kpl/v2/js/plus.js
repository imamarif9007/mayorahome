let ALL={};
const omzet=m=>m.ec.size||Object.keys(m.X).length,aktif=m=>CFG.aktif?.[m.n]??!!omzet(m);
const build0=build;build=()=>{build0();ALL={...M};for(const k in M)if(!aktif(M[k]))delete M[k]};
koneksi=()=>{const g={};Object.values(ALL).filter(m=>!m.n.startsWith('SKH ')).forEach(m=>(g[m.skh]=g[m.skh]||[]).push(m));
 return Object.keys(g).sort().map(s=>{const a=g[s];return`<details><summary>🔗 ${esc(s.replace('SKH ',''))}: ${a.filter(m=>m.mx).length}/${a.length} terkoneksi</summary><table><tr><th>MH</th><th>Matrix</th><th>Omset</th><th>Aktif</th></tr>${a.sort((x,y)=>x.n.localeCompare(y.n)).map(m=>`<tr><td>${esc(m.n)}</td><td>${m.mx?'✅':'❌'}</td><td>${omzet(m)?'✅':'❌'}</td><td><input type="checkbox" data-a="${esc(m.n)}" ${aktif(m)?'checked':''}></td></tr>`).join('')}</table></details>`}).join('')};
$('kon').addEventListener('change',e=>{const n=e.target.dataset.a;if(!n)return;(CFG.aktif=CFG.aktif||{})[n]=e.target.checked;ls('kpl2_cfg',CFG);build();options();render()});
// ===== Evaluasi optimisasi =====
const cocok=(p,c,n)=>hit(p,c,n);
const EV=()=>CFG.eval=CFG.eval||{sebelum:'48,49',sesudah:'50,51,52',level:'skh',prio:{}};
function optimisasi(){const c=EV(),D=allDates(),W=t=>String(t).split(',').map(Number),
 hit=(ms,weeks)=>{const P5=produk(),o=[0,0,0,0,...P5.map(()=>0)],ada=new Set(),epr=new Set();D.filter(d=>weeks.includes(week(d))).forEach(d=>{ada.add(week(d));ms.forEach(m=>{const r=H[d]&&eprRow(H[d],m);if(r){epr.add(d);o[0]+=num(r,'REAL KPL');o[1]+=num(r,'EC KPL')}m.ec.forEach(x=>{if(x.d===d){o[2]+=x.v;o[3]++}});Object.entries(m.A[d]||{}).forEach(([k,q])=>P5.forEach((p,i)=>{if(cocok(p,k,q.n))o[4+i]+=q.v}))})});return{v:o.map(x=>ada.size?x/ada.size:0),hari:epr.size}};
 const g={};Object.values(M).filter(m=>!m.n.startsWith('SKH ')&&inSkh(m)).forEach(m=>{const k=c.level==='mh'?m.n:m.skh;(g[k]=g[k]||[]).push(m)});
 return`<h3>Optimisasi: W${esc(c.sebelum)} → W${esc(c.sesudah)} (rata-rata per week)</h3>`+Object.keys(g).sort().map(k=>{const a=hit(g[k],W(c.sebelum)),b=hit(g[k],W(c.sesudah));
 return`<div class="k"><b>${esc(k)}</b>${c.prio[g[k][0].skh]?`<br>🎯 ${esc(c.prio[g[k][0].skh])}`:''}<table><tr><th></th><th>Sebelum</th><th>Sesudah</th><th>Naik/turun</th></tr>${['Scan KPL','EC KPL','Omset','EC total',...produk().map(p=>esc(p.n))].map((l,i)=>{const x=a.v[i],y=b.v[i],p=x?(y-x)/x*100:null,f=n=>Math.round(n).toLocaleString('id-ID');return`<tr><td>${l}</td><td>${f(x)}</td><td>${f(y)}</td><td class="${p<0?'r':'h'}">${p===null?'-':(p>0?'▲ ':'▼ ')+Math.abs(p).toFixed(1)+'%'}</td></tr>`}).join('')}</table><small>Hari ber-EPR: ${a.hari} → ${b.hari}</small></div>`}).join('')}
// ===== Panel evaluasi & update =====
const panel0=panel;panel=()=>{panel0();const c=EV(),skh=[...new Set(Object.values(ALL).map(m=>m.skh))].sort();$('v2').querySelector('#es')?.closest('details').remove();
 $('v2').insertAdjacentHTML('afterbegin',`<details open><summary>⬆️ Update data online</summary><button id="up1">1. Unggah file terbaru</button> <button id="up2">2. Kirim ke online</button></details><details><summary>📈 Evaluasi optimisasi</summary>Week sebelum<input id="es" value="${esc(c.sebelum)}">Week sesudah<input id="ed" value="${esc(c.sesudah)}"><select id="el">${opsi([['skh','Per SKH'],['mh','Sampai MH']],c.level)}</select>${skh.map(s=>`Prioritas ${esc(s)}<input data-p="${esc(s)}" value="${esc(c.prio[s]||'')}">`).join('')}<button id="evs">Terapkan</button></details>`)};
const periodeKini=t=>{const i=CFG.periode.findIndex(p=>t>=p[1]&&t<=p[2]);return i<0?t.slice(0,7):CFG.periode[i][2].slice(0,4)<'2028'||i===11?`${CFG.periode[i][0].slice(-4)}-${String(i+1).padStart(2,'0')}`:t.slice(0,7)};
let LANGKAH='';async function kirim(){LANGKAH='cek data unggahan';if(!S.off)throw Error('unggah file dulu');const pw=prompt('Password data (min. 10):');if(!pw||pw.length<10)throw Error('password minimal 10 karakter');
 LANGKAH='cek file online';const n=`data-${periodeKini(S.off.L.map(r=>iso(r['DATE FAKTUR'])).sort().at(-1))}.gz.enc`;
 if((await fetch(n,{method:'HEAD',cache:'no-store'})).ok){LANGKAH='buka file lama (password harus sama)';const o=await muatOnline([n],pw),c=S.off,tl=new Set(c.L.map(r=>iso(r['DATE FAKTUR']))),tm=new Set(c.MX.map(r=>r.bjn+'|'+r.d));
  S.off={...c,L:o.L.filter(r=>!tl.has(iso(r['DATE FAKTUR']))).concat(c.L),MX:o.MX.filter(r=>!tm.has(r.bjn+'|'+r.d)).concat(c.MX),H:{...c.H,...o.H}}}
 S.aktif='off';RENTANG={dari:'',sampai:''};await simpan(S);pasang();LANGKAH='push ke GitHub';await push(n,new Uint8Array(await(await bungkus(pw)).arrayBuffer()));alert(n+' sudah terupdate di GitHub.')}
$('area').addEventListener('click',async e=>{const id=e.target.id;try{
 if(id==='up1')location.href='index.html';
 if(id==='up2')await kirim();
 if(id==='evs'){Object.assign(EV(),{sebelum:$('es').value,sesudah:$('ed').value,level:$('el').value});document.querySelectorAll('[data-p]').forEach(i=>EV().prio[i.dataset.p]=i.value);simpanCfg();alert('Tersimpan. Buka menu Evaluasi, Push config agar online.')}}catch(x){alert((id==='up2'?'Gagal di langkah: '+LANGKAH+'\n':'')+pesan(x))}});
{const b=document.createElement('div');b.className='bar';b.append($('tema'),$('pres')||'',$('adm'));document.querySelector('h2').append(b)}

// ===== pengaturan semut & isi evaluasi =====
const EVT=[['op','Optimisasi'],['pr','Prioritas'],['prod','Produktivitas'],['om','Omset'],['fk','Produk Fokus']],EVB=['Scan KPL','EC KPL','Omset','EC total'];
const render2=render;render=()=>{render2();document.body.classList.toggle('adasemut',!!CFG.semut);if(tab!=='ev')return;const off=CFG.evalSembunyi||[];
 $('out').querySelectorAll('.chips button').forEach(b=>b.hidden=Object.values(b.dataset).some(v=>off.includes(v)));
 $('out').querySelectorAll('.k tr').forEach(r=>r.hidden=off.includes(r.cells[0].textContent))};$('mh').onchange=render;
const panel2=panel;panel=()=>{panel2();const off=CFG.evalSembunyi||[],c=(v,l)=>ctk('ev',v,l,!off.includes(v));
 $('v2').insertAdjacentHTML('beforeend',`<details><summary>🧩 Isi Evaluasi & tampilan</summary><p>Menu evaluasi:<br>${EVT.map(([v,l])=>c(v,l)).join('')}</p><p>Baris tabel Optimisasi:<br>${EVB.map(v=>c(v,v)).join('')}</p><p>${ctk('smt','1','Semut berjalan',!!CFG.semut)}</p><button id="evt">Terapkan</button></details>`);
 $('v2').querySelectorAll('[data-p]').forEach(i=>i.placeholder='Catatan prioritas, mis. naikkan EC KPL')};
$('area').addEventListener('click',e=>{if(e.target.id!=='evt')return;CFG.evalSembunyi=[...document.querySelectorAll('[data-g=ev]:not(:checked)')].map(x=>x.value);CFG.semut=!!document.querySelector('[data-g=smt]:checked');simpanCfg();alert('Tersimpan. Push config agar online.')});
