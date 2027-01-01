let SL=[],NO=0,stage,asal;
const SKH_URUT=[/GOMBONG/,/KEBUMEN/,/PEJAGOAN/,/KUTOWINANGUN/,/PREMBUN/,/PURWONEGORO/];
function daftarSlide(){const a=[{j:'cover',t:'Monitoring Productivity'},{j:'data',k:'Semua MH',t:'Productivity Semua MH',skh:'',mh:''},{j:'data',k:'MH Fokus',t:'Productivity MH Fokus',skh:'',mh:'FOKUS'}],ms=Object.values(M).filter(m=>!m.n.startsWith('SKH '));
 SKH_URUT.forEach(r=>{const m=ms.find(x=>r.test(x.skh)&&isFokus(x));if(!m)return;const b={skh:m.skh,mh:'FOKUS',mhn:m.n,sub:m.skh};a.push({...b,j:'data',t:m.n},{...b,j:'peta',t:m.n+' - Rute'})});
 [['op','Optimisasi'],['prod','Produktivitas'],['om','Omset'],['fk','Produk Fokus'],['pr','Prioritas']].forEach(([e,t])=>a.push({j:'ev',e,t,skh:'',mh:''}));a.push({j:'akhir',t:'Terima kasih'});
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
 $('isi').hidden=teks;if(!teks){$('skh').value=s.skh;options();$('mh').value=s.mh;wk=0;gOn=true;tab=s.j==='ev'?'ev':s.j==='peta'?'rt':'ec';if(s.e)evS=s.e;
  mapState=s.j==='peta'?{n:s.mhn,off:new Set(),mode:CFG.tampil.peta||'day'}:null;render()}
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
function tutup(){[$('out'),$('det')].forEach(e=>{e._c.replaceWith(e)});stage.remove();stage=null;document.body.classList.remove('slide');if(document.fullscreenElement)document.exitFullscreen();
 $('skh').value=asal.skh;options();$('mh').value=asal.mh;tab=asal.tab;evS=asal.evS;gOn=asal.gOn;mapState=null;render()}
addEventListener('keydown',e=>{if(!stage)return;if(e.key==='ArrowRight'||e.key===' ')ke(NO+1);if(e.key==='ArrowLeft')ke(NO-1);if(e.key==='Escape'&&!document.fullscreenElement)tutup()});
$('pres').onclick=mulaiSlide;
const panel1=panel;panel=()=>{panel1();[...$('v2').querySelectorAll('details')].find(d=>d.textContent.includes('Mode Presentasi'))?.remove();const off=CFG.slideOff||[];
 $('v2').insertAdjacentHTML('beforeend',`<details><summary>🎬 Slide yang ditampilkan</summary>${[['Semua MH','Semua MH'],['MH Fokus','MH Fokus'],['dataF','Grafik per MH'],['petaF','Peta per MH'],['op','Optimisasi'],['prod','Produktivitas'],['om','Omset'],['fk','Produk Fokus'],['pr','Prioritas']].map(([v,l])=>ctk('sl',v,l,!off.includes(v))).join('')}<p>Kotak angka di slide:<br>${KRT.map(v=>ctk('si',v,v,!(CFG.slideSembunyi||[]).includes(v))).join('')}</p><p>Grafik di slide:<br>${GRAF.map(v=>ctk('si',v,v,!(CFG.slideSembunyi||[]).includes(v))).join('')}</p><button id="sls">Terapkan</button></details>`)};
$('area').addEventListener('click',e=>{if(e.target.id!=='sls')return;CFG.slideOff=[...document.querySelectorAll('[data-g=sl]:not(:checked)')].map(x=>x.value);CFG.slideSembunyi=[...document.querySelectorAll('[data-g=si]:not(:checked)')].map(x=>x.value);ls('kpl2_cfg',CFG);alert('Tersimpan. Push config agar online.')});
{let mau;try{mau=sessionStorage.getItem('kpl2_slide');sessionStorage.removeItem('kpl2_slide')}catch(e){}if(mau){const t=setInterval(()=>{if(CFG&&L.length){clearInterval(t);mulaiSlide()}},300)}}
const panel3=panel;panel=()=>{panel3();const t=TK();$('v2').insertAdjacentHTML('beforeend',`<details><summary>✏️ Teks slide</summary>${['Baris atas cover','Judul','Area','Nama - NIK','Quote penutup'].map((l,i)=>`${l}<input data-tk="${i}" value="${esc(t[i])}">`).join('')}<button id="tks">Terapkan</button></details>`)};
$('area').addEventListener('click',e=>{if(e.target.id!=='tks')return;CFG.teksSlide=[...document.querySelectorAll('[data-tk]')].map(x=>x.value.trim());ls('kpl2_cfg',CFG);alert('Tersimpan. Push config agar online.')});
