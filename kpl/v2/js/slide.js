let SL=[],NO=0,stage,asal;
const SKH_URUT=[/GOMBONG/,/KEBUMEN/,/PEJAGOAN/,/KUTOWINANGUN/,/PREMBUN/,/PURWONEGORO/];
function daftarSlide(){const a=[{j:'cover',t:'Monitoring Productivity'},{j:'data',k:'Semua MH',t:'Productivity Semua MH',skh:'',mh:''},{j:'data',k:'MH Fokus',t:'Productivity MH Fokus',skh:'',mh:'FOKUS'}],ms=Object.values(M).filter(m=>!m.n.startsWith('SKH '));
 SKH_URUT.forEach(r=>{const m=ms.find(x=>r.test(x.skh)&&isFokus(x));if(!m)return;const b={skh:m.skh,mh:'FOKUS',mhn:m.n,sub:m.skh};a.push({...b,j:'data',t:m.n},{...b,j:'peta',t:m.n+' - Rute'})});
 [['op','Optimisasi'],['prod','Produktivitas'],['om','Omset'],['fk','Produk Fokus'],['pr','Prioritas']].forEach(([e,t])=>a.push({j:'ev',e,t,skh:'',mh:''}));a.splice(3,0,{j:'ev',e:'sik',t:'Siklus Ganjil & Genap',skh:'',mh:''});a.push({j:'akhir',t:'Terima kasih'});
 const off=[...CFG.slideOff||[],...CFG.evalSembunyi||[]];return a.filter(s=>!off.includes(s.e||(s.mh==='FOKUS'&&s.mhn?s.j+'F':s.k||s.t)))}
const GRAF=['Call Scan','EC','NOC','Omset','MPP setor','Rata-rata'],KRT=['Call Scan KPL','Call Scan Non KPL','EC KPL','EC Non KPL','CB Aktif','CB Inactive','Tikum','OA'];
const TK=()=>['Laporan Optimisasi Mayora Home','Monitoring Productivity','Area Kebumen – Banjarnegara','Imam Arif Setiawan - 136788','Semangat hidup bukan soal tak pernah lelah, tapi selalu mau melangkah lagi.'].map((d,i)=>CFG.teksSlide?.[i]||d);
// slide grafik: sisakan kotak dan grafik saja, analisa di bawahnya disembunyikan
const sisa=el=>[...el.children].forEach(c=>{if(c.matches('.g2,.k.gr'))return;if(c.querySelector('.g2,.k.gr'))sisa(c);else c.hidden=true});
function saringIsi(){if(SL[NO].j==='data'&&$('out').querySelector('.g2'))sisa($('out'));const t=CFG.slideSembunyi||[];$('out').querySelectorAll('.k').forEach(k=>{const s=k.querySelector('small')?.textContent,g=k.classList.contains('gr')&&GRAF.find(n=>k.textContent.trim().startsWith(n));if(t.includes(g||s))k.hidden=true})}
// tiap slide dipaskan ke layar, tanpa scroll
function pas(){if(!stage)return;const isi=$('isi'),l=$('layar');saringIsi();isi.style.zoom=1;isi.style.width='';if(SL[NO].j==='peta'){window.dispatchEvent(new Event('resize'));return}
 const W=Math.max(1180,l.clientWidth-96);isi.style.width=W+'px';isi.style.zoom=Math.min((l.clientWidth-96)/W,(l.clientHeight-8)/(isi.scrollHeight||1),1.6)}
function ke(i){NO=Math.max(0,Math.min(SL.length-1,i));const s=SL[NO],teks=s.j==='cover'||s.j==='akhir';stage.dataset.j=s.j;
 $('jdl').innerHTML=`<small>${esc(s.sub||'Area Kebumen')} · ${NO+1}/${SL.length}</small><h1>${esc(s.t)}</h1>`;
 $('jdl').hidden=s.j==='cover';const logo=document.querySelector('h2 img')?.src,per=CFG.periode.find(p=>{const d=allDates().slice().sort().at(-1);return d>=p[1]&&d<=p[2]});$('teks').innerHTML=s.j==='akhir'?`<blockquote>“${esc(TK()[4])}”</blockquote>`+'<button id="sx">📊 Monitoring</button> <button id="sh">🏠 Halaman depan</button>':s.j==='cover'?`<div class="cv">${logo?`<img src="${logo}" alt="Mayora Home">`:''}<div><small>${esc(TK()[0])}</small><h1>${esc(TK()[1]).replace(' ','<br>')}</h1><h2>${esc(TK()[2])}</h2><p>${per?'Periode '+per[0].replace('-',' ')+' · ':''}${esc(TK()[3])}</p></div></div>`:'';
 $('isi').hidden=teks;if(!teks){$('skh').value=s.skh;options();$('mh').value=s.mh;wk=0;gOn=true;tab=s.j==='ev'?'ev':s.j==='peta'?'rt':'ec';if(s.e&&s.e!=='sik')evS=s.e;
  mapState=s.j==='peta'?{n:s.mhn,off:new Set(),mode:CFG.tampil.peta||'day'}:null;SW=weekSlide();if(s.e==='sik'){$('det').innerHTML='';$('out').innerHTML=siklus()}else render()}
 [...$('thumb').children].forEach((b,k)=>b.classList.toggle('on',k===NO));$('thumb').children[NO].scrollIntoView({block:'nearest',inline:'center'});$('layar').scrollTop=0;requestAnimationFrame(pas)}
function mulaiSlide(){if(!L.length)return alert('Muat data dulu.');SL=daftarSlide();asal={skh:$('skh').value,mh:$('mh').value,tab,evS,gOn};
 stage=document.createElement('div');stage.id='stage';stage.innerHTML=`<div id="jdl"></div><div id="layar"><div id="teks"></div><div id="isi"></div></div><button id="sp" aria-label="Sebelumnya">❮</button><button id="sn" aria-label="Berikutnya">❯</button><button id="sx2" aria-label="Keluar">✕</button><div id="thumb">${SL.map((s,k)=>`<button data-k="${k}">${k+1}. ${esc(s.t)}</button>`).join('')}</div>`;
 document.body.append(stage);[$('out'),$('det')].forEach(e=>{e.dataset.p='';const c=document.createComment(e.id);e.before(c);e._c=c;$('isi').append(e)});document.body.classList.add('slide');
 stage.onclick=e=>{const id=e.target.id,k=e.target.closest('#thumb button')?.dataset.k;if(!document.fullscreenElement&&id!=='sx'&&id!=='sx2')penuh();
  if(id==='sp')ke(NO-1);else if(id==='sn')ke(NO+1);else if(k!==undefined)ke(+k);else if(id==='sx'||id==='sx2')tutup();else if(id==='sh')location.href='index.html'};
 let x,y;stage.ontouchstart=e=>{x=e.target.closest('#map,#thumb')?null:e.touches[0].clientX;y=e.touches[0].clientY};
 stage.ontouchend=e=>{if(x==null)return;const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))ke(NO+(dx<0?1:-1))};
 penuh();new MutationObserver(()=>requestAnimationFrame(pas)).observe($('out'),{childList:true});ke(0)}
const penuh=()=>document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{});
addEventListener('resize',e=>{if(stage&&e.isTrusted)pas()});
// peta: ketuk satu hari = tampil hari itu saja, ketuk lagi = semua
document.addEventListener('click',e=>{const d=e.target.closest('[data-day]')?.dataset.day;if(!d||!mapState)return;e.stopPropagation();const solo=mapState.off.size===DAYS.length-1&&!mapState.off.has(d);mapState.off=new Set(solo?[]:DAYS.filter(x=>x!==d));showMap()},true);
function tutup(){SW=[];[$('out'),$('det')].forEach(e=>{e._c.replaceWith(e)});stage.remove();stage=null;document.body.classList.remove('slide');if(document.fullscreenElement)document.exitFullscreen();
 $('skh').value=asal.skh;options();$('mh').value=asal.mh;tab=asal.tab;evS=asal.evS;gOn=asal.gOn;mapState=null;render()}
addEventListener('keydown',e=>{if(!stage)return;if(e.key==='ArrowRight'||e.key===' ')ke(NO+1);if(e.key==='ArrowLeft')ke(NO-1);if(e.key==='Escape'&&!document.fullscreenElement)tutup()});
$('pres').onclick=mulaiSlide;
const panel1=panel;panel=()=>{panel1();[...$('v2').querySelectorAll('details')].find(d=>d.textContent.includes('Mode Presentasi'))?.remove();const off=CFG.slideOff||[];
 $('v2').insertAdjacentHTML('beforeend',`<details><summary>🎬 Slide yang ditampilkan</summary>${[['sik','Siklus Ganjil/Genap'],['Semua MH','Semua MH'],['MH Fokus','MH Fokus'],['dataF','Grafik per MH'],['petaF','Peta per MH'],['op','Optimisasi'],['prod','Produktivitas'],['om','Omset'],['fk','Produk Fokus'],['pr','Prioritas']].map(([v,l])=>ctk('sl',v,l,!off.includes(v))).join('')}<p>Kotak angka di slide:<br>${KRT.map(v=>ctk('si',v,v,!(CFG.slideSembunyi||[]).includes(v))).join('')}</p><p>Grafik di slide:<br>${GRAF.map(v=>ctk('si',v,v,!(CFG.slideSembunyi||[]).includes(v))).join('')}</p>Week yang ditampilkan (mis. 1,2 · kosong = semua)<input id="swk" value="${esc(CFG.slideWeek||'')}"><button id="sls">Terapkan</button></details>`)};
$('area').addEventListener('click',e=>{if(e.target.id!=='sls')return;CFG.slideOff=[...document.querySelectorAll('[data-g=sl]:not(:checked)')].map(x=>x.value);CFG.slideSembunyi=[...document.querySelectorAll('[data-g=si]:not(:checked)')].map(x=>x.value);CFG.slideWeek=$('swk').value.trim();ls('kpl2_cfg',CFG);alert('Tersimpan. Push config agar online.')});
{let mau;try{mau=sessionStorage.getItem('kpl2_slide');sessionStorage.removeItem('kpl2_slide')}catch(e){}if(mau){const t=setInterval(()=>{if(CFG&&L.length){clearInterval(t);mulaiSlide()}},300)}}
const panel3=panel;panel=()=>{panel3();const t=TK();$('v2').insertAdjacentHTML('beforeend',`<details><summary>✏️ Teks slide</summary>${['Baris atas cover','Judul','Area','Nama - NIK','Quote penutup'].map((l,i)=>`${l}<input data-tk="${i}" value="${esc(t[i])}">`).join('')}<button id="tks">Terapkan</button></details>`)};
$('area').addEventListener('click',e=>{if(e.target.id!=='tks')return;CFG.teksSlide=[...document.querySelectorAll('[data-tk]')].map(x=>x.value.trim());ls('kpl2_cfg',CFG);alert('Tersimpan. Push config agar online.')});

const weekSlide=()=>String(CFG.slideWeek||'').split(',').map(Number).filter(Boolean);
// bandingkan week dengan week sejenis sebelumnya (ganjil-ganjil, genap-genap)
function siklus(hanya){const D=allDates0(),pilih=hanya?[hanya]:weekSlide(),W=pilih.length?pilih:[...new Set(D.map(week))].slice(-2),ms=Object.values(M).filter(m=>!m.n.startsWith('SKH '));
 const hit=(a,w)=>{const o=[0,0,0,0],hari=D.filter(d=>week(d)===w);hari.forEach(d=>a.forEach(m=>{const r=H[d]&&eprRow(H[d],m);if(r){o[0]+=num(r,'REAL KPL');o[1]+=num(r,'TARGET KPL');o[2]+=num(r,'EC KPL')}m.ec.forEach(x=>{if(x.d===d)o[3]+=x.v})}));return{o,n:hari.length}};
 const f=n=>Math.round(n).toLocaleString('id-ID'),sel=(x,y)=>{if(!x)return f(y);const p=(y-x)/x*100;return`${f(x)} → <b>${f(y)}</b><br><span class="${p<0?'r':'h'}">${p<0?'▼':'▲'} ${Math.abs(p).toFixed(1)}%</span>`};
 const grup=[...[...new Set(ms.map(m=>m.skh))].sort().map(s=>[s.replace('SKH ',''),ms.filter(m=>m.skh===s)]),['TOTAL AREA',ms]];
 return W.map(w=>{const pw=w>2?w-2:w+50,ada=hit(ms,pw).n;return`<div class="k"><b>W${pw} → W${w} (${w%2?'ganjil':'genap'})</b>${ada?`<small> · ${ada} vs ${hit(ms,w).n} hari</small><table><tr><th>SKH</th><th>Scan KPL</th><th>% Target</th><th>EC KPL</th><th>Omset</th></tr>${grup.map(([n,a])=>{const x=hit(a,pw).o,y=hit(a,w).o;return`<tr><td>${esc(n)}</td><td>${sel(x[0],y[0])}</td><td>${y[1]?(y[0]/y[1]*100).toFixed(0)+'%':'-'}</td><td>${sel(x[2],y[2])}</td><td>${sel(x[3],y[3])}</td></tr>`}).join('')}</table>`:`<p>Data W${pw} belum dimuat. Pilih "Semua Data" di halaman depan.</p>`}</div>`}).join('')}
const render3=render;render=()=>{render3();if(!stage&&((tab==='ev'&&evS==='op')||(tab==='ec'&&wk)))$('out').insertAdjacentHTML('beforeend',siklus(tab==='ec'?wk:0));if(!stage)SW=[]};$('mh').onchange=render;

// ===== Area SS dikelompokkan per tab =====
const TABS=['Data','Tampilan','Presentasi','Koneksi','Evaluasi'];let TA='Data';
const grup=t=>/Slide|Mode Presentasi/.test(t)?'Presentasi':/Evaluasi/.test(t)?'Evaluasi':/GitHub/.test(t)?'Koneksi':/Tampilan/.test(t)?'Tampilan':'Data';
function kelompok(){const a=$('area');let bar=$('tabss');if(!bar){bar=document.createElement('div');bar.id='tabss';a.querySelector('h3').after(bar);bar.append(...TABS.map(t=>Object.assign(document.createElement('button'),{type:'button',textContent:t,onclick:()=>{TA=t;kelompok()}})),$('xarea'))}
 [...a.children].forEach(c=>{if(c.tagName==='H3'||c===bar||c.id==='v2')return;c.dataset.tab=c.id==='kon'?'Koneksi':c.querySelector('#atur')?'Tampilan':'Data'});
 $('v2')?.querySelectorAll(':scope>details').forEach(d=>d.dataset.tab=grup(d.querySelector('summary').textContent));
 a.querySelectorAll('[data-tab]').forEach(e=>e.style.display=e.dataset.tab===TA?'':'none');[...bar.children].forEach(b=>b.classList.toggle('on',b.textContent===TA));a.scrollTop=0}
const panel4=panel;panel=()=>{panel4();kelompok()};
