
const $=i=>document.getElementById(i),R=n=>Math.round(n).toLocaleString('id-ID'),pc=(a,b)=>b?(a/b*100).toFixed(1)+'%':'-',sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const HARI=['MINGGU','SENIN','SELASA','RABU','KAMIS','JUMAT','SABTU'],utc=d=>new Date(d+'T00:00:00Z'),nm=d=>HARI[utc(d).getUTCDay()].slice(0,3)+' '+d.slice(8)+'/'+d.slice(5,7);
function week(d){const n=Math.floor((utc(d)-Date.UTC(2026,11,28))/6048e5);return(n%52+52)%52+1}
const iso=s=>{const m=s.match(/^(\d\d)\/(\d\d)\/(\d{4})/);return m?`${m[3]}-${m[2]}-${m[1]}`:s.slice(0,10)};
const parse=t=>{const l=t.replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim()),h=l[0].split('|').map(x=>x.trim());return l.slice(1).map(x=>{const c=x.split('|');return Object.fromEntries(h.map((k,i)=>[k,(c[i]||'').trim().replace(/^"|"$/g,'')]))}).filter(r=>r[h[0]]!==h[0])};
// .gz dan .tar.gz dibuka di browser
async function files(f){if(!/\.t?gz$/i.test(f.name))return[[f.name,await f.text()]];
 const u=new Uint8Array(await new Response(f.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),td=new TextDecoder();
 if(String.fromCharCode(...u.slice(257,262))!=='ustar')return[[f.name,td.decode(u)]];
 const out=[];for(let p=0;p+512<=u.length&&u[p];){const name=td.decode(u.slice(p,p+100)).replace(/\0.*/,''),size=parseInt(td.decode(u.slice(p+124,p+136)),8)||0,type=u[p+156];
  if((type===48||type===0)&&!/(^|\/)\./.test(name))out.push([name,td.decode(u.slice(p+512,p+512+size))]);p+=512+Math.ceil(size/512)*512}return out}
const read=async f=>parse((await files(f))[0][1]);
function fileDate(n){const a=[...n.matchAll(/(20\d\d)[-_]?(\d\d)[-_]?(\d\d)|(\d\d)[-_](\d\d)[-_](20\d\d)/g)].at(-1);return a?(a[1]?`${a[1]}-${a[2]}-${a[3]}`:`${a[6]}-${a[5]}-${a[4]}`):null}
let H={},L=[],E=[],P=[],MX=[],tab='ec',M={},un=[],outlet=new Map();
let fokus={'SKH GOMBONG':'SITI MURTOFINGAH','SKH KEBUMEN KOTA':'ISNARNI','SKH PEJAGOAN':'EFI','SKH KUTOWINANGUN':'UMI','SKH PREMBUN':'EKO SAPUTRO','SKH PURWONEGORO':'SRI'};
try{Object.assign(fokus,JSON.parse(localStorage.getItem('mp_fokus'))||{});if(/^NOVI ARI/.test(fokus['SKH PREMBUN']))fokus['SKH PREMBUN']='EKO SAPUTRO'}catch(e){}
const skhOf=(s,m)=>!s||/NGIRFAN|FAJAR SUTRISNO/.test(m)?'SKH PURWONEGORO':s.toUpperCase();
const has=(m,h)=>h&&(' '+m.n).includes(' '+h);
let extra=['VICKY','TUTI'];try{extra=JSON.parse(localStorage.getItem('mp_extra'))||extra}catch(e){}
const isFokus=m=>has(m,fokus[m.skh])||extra.some(x=>has(m,x));
const AREA={KBM:'SKH KEBUMEN KOTA',PJG:'SKH PEJAGOAN',PGJ:'SKH PEJAGOAN',KTW:'SKH KUTOWINANGUN',KUTO:'SKH KUTOWINANGUN',PRM:'SKH PREMBUN',PRB:'SKH PREMBUN',GMB:'SKH GOMBONG',PWN:'SKH PURWONEGORO',BJN:'SKH PURWONEGORO'};
const DEFMAP=`1090037031=ANGGUN PURNOMO
1090037032=ANGGI PRASETYO
1090037033=M SAIRUL
1090037034=NAUFAL YURI BAHY
1090037035=HENDRI PRASETYO
1090037036=RESTU WIBOWO
1090037037=EKO PRASETYO
1090037038=ALFIYATUN
1090037039=ANINDITA YULIA KRISTIANTI
1090037040=SITI NURJANAH
1090037041=DWI YULIANTO
1090037042=IMAM SAFII
1090037043=NURHIDAYAT
1090037044=ARIF SETIAWAN
1090037045=WAHYU HIDAYAT
1090037046=TRIYONO
1090037047=SLAMET RIYADI
1090037048=SITI MUNAWAROH
1090037049=SITI MURTOFINGAH
1090037050=TRI ARTSIH YULIANTI
1090037051=UMI APRIYANTI
1090037052=YULIANTO
1090037053=AGUS SETIAWAN
1090037054=RINA WATI
1090037055=DEWI SARTIKA
1090037056=BUDI SANTOSO
1090037057=AHMAD FAUZI
1090037058=NURUL HIDAYAH
1090037059=FITRIANI
1090037060=HENDRA GUNAWAN
1090037061=EKA SAPUTRA
1090037062=DEDI KURNIAWAN
MUH-KBM2-TWENTY-NJ=NAUFAL YURI BAHY
MUH-KUTO-AGUS-NJ=NURHIDAYAT
MH-GMB-NANA-R2=SITI MUNAWAROH
MH-GMB-SITI-R1=SITI MURTOFINGAH
MH-PJG-DITA-R1=ANINDITA YULIA KRISTIANTI
MUH-PJG-ATUN-NJ=ALFIYATUN
MH-GMB-ANTI-PN=TRI ARTSIH YULIANTI
MH-GMB-YANTI-R2=UMI APRIYANTI
MUH-BJN-FAJAR=FAJAR SUTRISNO
MUH-BJN-FAJAR-NJ=FAJAR SUTRISNO
MUH-BJN-FAJAR-R1=FAJAR SUTRISNO
MUH-BJN-FAJAR-R2=FAJAR SUTRISNO
MUH-BJN-FAJAR-PN=FAJAR SUTRISNO
MUH-BJN-NGIRFAN=NGIRFAN
MUH-BJN-NGIRFAN-NJ=NGIRFAN
MUH-BJN-NGIRFAN-R1=NGIRFAN`;
const pnTok=s=>new Set(String(s||'').toUpperCase().replace(/[^A-Z0-9 ]+/g,' ').split(/\s+/).filter(t=>t.length>1&&!/\d/.test(t)&&!PN_NOISE.has(t)));
const jac=(a,b)=>{if(!a.size||!b.size)return 0;let i=0;a.forEach(x=>{if(b.has(x))i++});return i/(a.size+b.size-i)};

const PN_NOISE=new Set(['GT','NEW','RCG','RC','SC','SCH','PCS','POUCH','BOX','CTN','BAG','GB','PCK','PACK','ISI','DAN']);
const normKey=k=>k.trim().toUpperCase().replace(/^MU?H-/,'').replace(/[-_ ](NJ|R1|R2|PN|PKWT)$/,'');
const MAP=Object.fromEntries(DEFMAP.split('\n').filter(l=>l.includes('=')).map(l=>{const [k,v]=l.split('=');return[normKey(k),v.trim().toUpperCase()]}));
// Sesuai rute = hari kunjungan & pola minggu EDI cocok dengan tanggal faktur
const onPlan=(o,d)=>!!o&&o['VISIT DAY']===HARI[utc(d).getUTCDay()]&&(o.CYCLE==='WEEKLY'||o.CYCLE.includes('GANJIL')===(week(d)%2===1));
function mh(n,skh){n=n.toUpperCase();return M[n]||(M[n]={n,skh:skhOf(skh,n),ec:new Map(),A:{},X:{},edi:[],mx:false})}
// Kunci Matrix: Kebumen = No Outlet, Banjarnegara/Purwonegoro = Kode Sales
const PETA={"701968":"MUH-JAW-1310","701966":"MUH-JAW-5875","701975":"MUH-JAW-9729","701981":"MUH-JAW-5874","701967":"MUH-JAW-5765","701977":"MUH-JAW-6284","701973":"MUH-JAW-1994","701978":"MUH-JAW-7408","701979":"MUH-JAW-7406","1211355":"MUH-JAW-3316","1211866":"MUH-JAW-4271","1211859":"MUH-JAW-1244","1211247":"MUH-JAW-6302","1211912":"MUH-JAW-9317","1211896":"MUH-JAW-1440","1210509":"MUH-JAW-5715","1210978":"MUH-JAW-6318","1211873":"MUH-JAW-7346","1211483":"MUH-JAW-7980","1211954":"MUH-JAW-7255","1211874":"MUH-JAW-9163","1211907":"MUH-JAW-9117","1211486":"MUH-JAW-9945","1211245":"MUH-JAW-6304","1210431":"MUH-JAW-6311","1211903":"MUH-JAW-9031","1211941":"MUH-JAW-1219","1210429":"MUH-JAW-1013","1211963":"MUH-JAW-1611","1211950":"MUH-JAW-1926","1211917":"MUH-JAW-9969","1211552":"MUH-JAW-6316","1211868":"MUH-JAW-9152","1211243":"MUH-JAW-6305","1211913":"MUH-JAW-9241","1210781":"MUH-JAW-8272","1211485":"MUH-JAW-6315","1211241":"MUH-JAW-6303","1211466":"MUH-JAW-6644","1211512":"MUH-JAW-6307","1211469":"MUH-JAW-6646","1210437":"MUH-JAW-6319","1211949":"MUH-JAW-1936","1211872":"MUH-JAW-1251","1211902":"MUH-JAW-9477"};
function build(){AD=MR=null;M={};un=[];outlet=new Map(E.map(o=>[o['OUTLET CODE'],o]));
 E.forEach(o=>{if(o['CUSTOMER STATUS']==='ACTIVE')mh(o['MUH NAME'],o['SKH NAME']).edi.push(o)});
 L.forEach(r=>{const m=mh(r['MUH NAME'],r['SKH NAME']),d=iso(r['DATE FAKTUR']),k=r['OUTLET CODE']+'|'+d,v=+r['TOTAL BRUTO']||0,p=r['PRODUCT CODE'];
  if(!m.ec.has(k))m.ec.set(k,{c:r['OUTLET CODE'],n:r['OUTLET NAME'],d,v:0,plan:onPlan(outlet.get(r['OUTLET CODE']),d)});m.ec.get(k).v+=v;
  const day=m.A[d]||(m.A[d]={});(day[p]||(day[p]={n:r['PRODUCT NAME'],v:0,sb:r['SUBBRAND NAME']})).v+=v});
 const hit={},byId={};[...E,...L].forEach(x=>byId[x['MUH ID']]=x['MUH NAME'].toUpperCase());MX.forEach(r=>{if(!(r.key in hit)){const t=r.key.split('-'),area=AREA[(t[1]||'').replace(/\d+$/,'')],tok=(t[2]||'').split('_')[0].trim();
   const a=Object.values(M).filter(m=>m.skh===area&&tok&&(' '+m.n).includes(' '+tok));hit[r.key]=M[MAP[normKey(r.key)]]||(a.length===1?a[0]:null);if(!hit[r.key]&&!M[byId[r.id]])un.push(r.key)}
  const m=M[byId[r.id]]||hit[r.key];r.mh=m&&m.n;if(!m)return;m.mx=true;const day=m.X[r.d]||(m.X[r.d]={});(day[r.p]||(day[r.p]={n:r.pn,v:0,sb:r.sb})).v+=r.v})}
const list=()=>Object.values(M).filter(m=>adaMx(m)&&(!$('skh').value||m.skh===$('skh').value)&&($('mh').value==='FOKUS'?isFokus(m):!$('mh').value||m.n===$('mh').value)).sort((a,b)=>(a.skh+a.n).localeCompare(b.skh+b.n));
let seen=false;
function options(){const s=$('skh').value,v=$('mh').value;$('skh').innerHTML='<option value="">Semua SKH</option>'+[...new Set(Object.values(M).map(m=>m.skh))].sort().map(x=>`<option>${esc(x)}</option>`).join('');$('skh').value=s;
 $('mh').innerHTML='<option value="FOKUS">📌 MH Fokus</option><option value="">Semua MH</option>'+Object.values(M).filter(m=>!s||m.skh===s).map(m=>m.n).sort().map(x=>`<option>${esc(x)}</option>`).join('');$('mh').value=seen?v:'';seen=true;if($('mh').selectedIndex<0)$('mh').value=''}
const table=(h,rows)=>`<div class="t"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.join('')}</table></div>`;
const tr=(c,k)=>`<tr ${k?`data-k="${esc(k)}"`:''}>${c.map(x=>`<td>${x}</td>`).join('')}</tr>`;
const card=(a,b,c)=>`<div class="k"><small>${a}</small><div class="v">${b}</div><small>${c||''}</small></div>`;
const stat=a=>{const k=a.filter(x=>x.plan).length;return[a.length,k,a.length-k,pc(k,a.length)]};
// Aturan sama dgn index monitoring: Pcode sama, nama identik (beda Pcode), lalu paket/bundle
function overlap(a,x){let ov=0;const lx=[],la=Object.keys(a).filter(k=>!x[k]).map(k=>a[k]),bun=p=>/^PAKET|BUNDLE/i.test(p.n),ex=[];
 Object.keys(x).forEach(k=>{if(!a[k])return lx.push(x[k]);ov+=Math.max(0,Math.min(a[k].v,x[k].v));if(a[k].v-x[k].v>1&&bun(a[k]))ex.push(a[k].v-x[k].v)});
 const c=[];lx.forEach((p,i)=>{const t=pnTok(p.n);la.forEach((q,j)=>{const s=jac(t,pnTok(q.n));if(s>=.6)c.push({i,j,s,eq:Math.abs(p.v-q.v)<=1?1:0})})});
 const ux=new Set(),ua=new Set();c.sort((p,q)=>q.eq-p.eq||q.s-p.s).forEach(y=>{if(ux.has(y.i)||ua.has(y.j))return;ux.add(y.i);ua.add(y.j);if(y.s>=.999)ov+=Math.max(0,Math.min(lx[y.i].v,la[y.j].v))});
 la.forEach((q,j)=>{if(!ua.has(j)&&bun(q))ex.push(q.v)});
 return ov+Math.min(sum(ex,v=>v),sum(lx.filter((p,i)=>!ux.has(i)),p=>p.v))}
function cmp(m,d){const a=m.A[d]||{},x=m.X[d]||{},sa=sum(Object.values(a),p=>p.v),sx=sum(Object.values(x),p=>p.v),ov=overlap(a,x);return{d,sa,sx,ov,max:Math.max(sa,sx),ok:Math.abs(sa-sx)<=.005*sx}}
// ===== Productivity & Rute =====
const num=(r,k)=>+r?.[k]||0;
let wk=0,showEc=false,showNoc=false,mapState=null,map;
const DAYS=['SENIN','SELASA','RABU','KAMIS','JUMAT','SABTU'],DC=['#3b82f6','#a855f7','#14b8a6','#ec4899','#f97316','#84cc16'];
let AD=null,MR=null;const allDates=()=>AD||(AD=[...new Set([...L.map(r=>iso(r['DATE FAKTUR'])),...Object.keys(H),...MX.map(r=>r.d)])].sort());
const mxRange=()=>MR||(MR=MX.reduce((a,r)=>[r.d<a[0]?r.d:a[0],r.d>a[1]?r.d:a[1]],['9','']));
const inWk=d=>!wk||week(d)===wk;
const chips=()=>`<div class="chips">${[0,...new Set(allDates().map(week))].map(w=>`<button data-w="${w}" class="${w===wk?'on':''}">${w?'W'+w:'Semua'}</button>`).join('')}</div>`;
const mapBtn=m=>`<button class="mp" data-map="${esc(m.n)}">🗺️</button>`;
const eprRow=(rows,m)=>rows?.find(r=>r['MUH NAME'].toUpperCase()===m.n);
const fromEpr=r=>r?{sk:num(r,'REAL KPL'),sn:num(r,'REAL NON KPL'),st:num(r,'CALL SCAN'),ek:num(r,'EC KPL'),en:num(r,'EC NON KPL'),et:num(r,'TOTAL EC'),oa:num(r,'OA ALL'),ipt:num(r,'IPT'),noc:num(r,'TOTAL NOC')}:{};
const KEYS=['cb','kr','sk','sn','st','ek','en','et','oa','om','noc'];
function add(a){const o={};KEYS.forEach(k=>{const v=a.filter(x=>x[k]!=null);o[k]=v.length?sum(v,x=>x[k]):null});const i=a.filter(x=>x.ipt!=null&&x.et);o.ipt=i.length?sum(i,x=>x.ipt*x.et)/sum(i,x=>x.et):null;return o}
// Tikum = outlet aktif ber-channel TIKUM di EDI
const tikum=m=>m.edi.filter(o=>o['CHANNEL NAME'].toUpperCase()==='TIKUM').length;
// period=true: pakai EPR periode; selain itu EC dari LBP, scan hanya kalau EPR harian lengkap
function vals(m,ds,period){const set=new Set(ds),b=[...m.ec.values()].filter(x=>set.has(x.d)),base={cb:m.edi.length,kr:sum(ds,d=>m.edi.filter(o=>onPlan(o,d)).length),om:sum(b,x=>x.v)};
 if(period)return{...fromEpr(eprRow(P,m)),...base,oa:new Set(b.map(x=>x.c)).size};
 const h=ds.map(d=>eprRow(H[d],m)),have=h.filter(Boolean),s=have.length?add(have.map(fromEpr)):{},k=b.filter(x=>x.plan).length;
 return{...s,oa:ds.length===1?s.oa:null,...base,ek:k,en:b.length-k,et:b.length,ep:ds.length===1&&have.length?s:null,oa:new Set(b.map(x=>x.c)).size}}
function wrapT(first,list,o){const groups=[['sc','CALL SCAN',['sk','sn','st']],['ec','EC',['ek','en','et']]].filter(g=>g[0]==='ec'||o.scan);
 const pre=[...(o.cb?[['cb','CB<br>Aktif']]:[]),['kr','Rute<br>KPL']],post=[...(o.scan?[['oa','OA'],['ipt','IPT']]:[]),['om','Omset'],...(o.scan?[['noc','NOC']]:[])];
 const th=a=>a.map(x=>`<th rowspan="2">${x[1]}</th>`).join('');
 const head=`<tr><th rowspan="2">${first}</th>${th(pre)}${groups.map(g=>`<th class="${g[0]}" colspan="3">${g[1]}</th>`).join('')}${th(post)}</tr><tr>${groups.map(g=>['KPL','Non KPL','Total'].map(x=>`<th class="${g[0]}">${x}</th>`).join('')).join('')}</tr>`;
 const cell=(v,k,cls,other)=>{const x=v[k];return`<td class="${cls}">${x==null?'-':k==='ipt'?x.toFixed(2):R(x)}${other&&x!=null?`<small>${pc(x,x+v[other])}</small>`:''}${v.ep&&cls==='ec'?`<small class="${v.ep[k]===x?'h':'r'}">EPR ${R(v.ep[k])}${v.ep[k]===x?' ✓':''}</small>`:''}</td>`};
 return`<div class="t pt"><table>${head}${list.map(([label,v,key,cls])=>`<tr ${key?`data-k="${esc(key)}"`:''} class="${cls||''}"><td>${label}</td>${pre.map(c=>cell(v,c[0],'')).join('')}${groups.map(([c,,[a,b,t]])=>cell(v,a,c,b)+cell(v,b,c,a)+cell(v,t,c)).join('')}${post.map(c=>cell(v,c[0],'')).join('')}</tr>`).join('')}</table></div>`}
function summary(v,ms){const f=x=>x==null?'-':R(x),p=(x,y)=>x==null?'perlu EPR harian':pc(x,x+y)+' dari '+R(x+y),n=ms.filter(m=>m.edi.length).length||1,std=720*n,tk=sum(ms,tikum),gap=(x,s)=>x<s?`kurang ${R(s-x)} ke ${R(s)}`:`lebih ${R(x-s)} dari ${R(s)}`,off=sum(ms,m=>E.filter(o=>o['MUH NAME'].toUpperCase()===m.n&&o['CUSTOMER STATUS']!=='ACTIVE').length);
 return`<div class="g g2">${[['Call Scan KPL','sk','sn'],['Call Scan Non KPL','sn','sk'],['EC KPL','ek','en'],['EC Non KPL','en','ek']].map(([l,a,b])=>card(l,f(v[a]),p(v[a],v[b]))).join('')}${card('CB Aktif',R(v.cb),'Standpro: '+gap(v.cb,std))}${card('CB Inactive',R(off),pc(off,off+v.cb)+' dari total outlet')}${card('Tikum',R(tk),'Standpro: '+gap(tk,48*n))}${(n=>card('OA',R(n),pc(n,v.cb)+' dari CB aktif'))(sum(ms,m=>new Set([...m.ec.values()].filter(x=>inWk(x.d)).map(x=>x.c)).size))}</div>`}
function cycle(m){const today=new Date().toLocaleDateString('en-CA'),ds=allDates().filter(d=>d<today),ws=[...new Set(ds.map(week))],day=d=>utc(d).getUTCDay(),list=[];
 ws.slice(0,-2).forEach((w,i)=>{const v=ws[i+2];const both=ds.filter(d=>week(d)===w).map(day).filter(x=>ds.some(d=>week(d)===v&&day(d)===x));
  const get=n=>{const b=[...m.ec.values()].filter(x=>week(x.d)===n&&both.includes(day(x.d))),k=b.filter(x=>x.plan).length,set={},kpl={};b.forEach(x=>{set[x.c]=(set[x.c]||0)+x.v;if(x.plan)kpl[x.c]=(kpl[x.c]||0)+x.v});return{set,kpl,k,t:b.length,om:sum(b,x=>x.v)}};
  list.push({w,n:both.length,a:get(w),b:get(v),v})});
 const df=(x,y)=>`${R(x)} → ${R(y)} <span class="${y<x?'r':'h'}">(${y<x?'':'+'}${R(y-x)})</span>`;
 let out=table(['Minggu','EC KPL','Total EC','Omset','Outlet sama'],list.map(c=>tr([`W${c.w}→W${c.v}<br><small>${c.n} hari</small>`,df(c.a.k,c.b.k),df(c.a.t,c.b.t),df(c.a.om,c.b.om),`${Object.keys(c.a.set).filter(x=>x in c.b.set).length} dari ${Object.keys(c.a.set).length}`])));
 const c=list.filter(x=>x.n>=4&&(!wk||x.w===wk||x.v===wk)).at(-1);if(!c)return out;
 const info=new Map(m.edi.map(o=>[o['OUTLET CODE'],o])),lost=Object.keys(c.a.kpl).filter(x=>!(x in c.b.set)&&info.has(x)).sort((x,y)=>c.a.kpl[y]-c.a.kpl[x]),ch=(x,y)=>x?`${y>=x?'naik':'turun'} ${pc(Math.abs(y-x),x)}`:'-',kpl=c.b.t?c.b.k/c.b.t:0,tk=tikum(m),act=[];
 if(lost.length)act.push(`Kunjungi lagi ${lost.length} outlet EC KPL di W${c.w} yang belum belanja di W${c.v} (nilai ${R(sum(lost,x=>c.a.kpl[x]))}).`);
 if(kpl<.7)act.push(`Baru ${pc(c.b.k,c.b.t)} EC sesuai rute: jalankan kunjungan sesuai hari rute.`);
 if(m.edi.length<720)act.push(`Tambah ${720-m.edi.length} CB aktif menuju 720.`);
 if(tk<48)act.push(`Tambah ${48-tk} tikum menuju 48.`);
 return out+`<h3>🔎 Analisa W${c.w} → W${c.v}</h3><p>EC ${ch(c.a.t,c.b.t)}, EC KPL ${ch(c.a.k,c.b.k)}, omset ${ch(c.a.om,c.b.om)}.</p><h3>✅ Action plan</h3><ol>${act.map(x=>`<li>${x}</li>`).join('')}</ol>`+(lost.length?`<p class="mu">10 outlet prioritas (ketuk nama untuk Google Maps):</p>`+table(['Outlet','Rute','Belanja W'+c.w],lost.slice(0,10).map(x=>{const o=info.get(x);const p=coord(o),n=esc(o['OUTLET NAME']);return tr([p?`<a style="color:#7dd3fc" target="_blank" href="https://www.google.com/maps?q=${p}">${n}</a>`:n,o['VISIT DAY'].slice(0,3)+' '+o.CYCLE.split('_').pop(),R(c.a.kpl[x])])})):'')}
function prod(ms,one,o){if(!P.length){o.textContent='Upload file EPR periode dulu.';return}
 const ds=allDates().filter(inWk),get=m=>vals(m,ds,!wk);
 if(!one){const v=ms.map(get),t=add(v);o.innerHTML=chips()+summary(t,ms)+berhenti()+'<p class="mu">Ketuk nama untuk harian, 🗺️ untuk rute.</p>'+(!$('skh').value&&$('mh').value!=='FOKUS'?'<p class="mu">Pilih SKH atau MH Fokus untuk melihat tabel per MH.</p>':wrapT('MH',[...ms.map((m,i)=>[esc(m.n)+mapBtn(m),v[i],m.n]),['TOTAL',t,'','tot']],{cb:1,scan:1}));return}
 const rows=[],scan=ds.some(d=>eprRow(H[d],one));
 [...new Set(ds.map(week))].forEach(w=>{const a=ds.filter(d=>week(d)===w);a.forEach(d=>rows.push([nm(d),vals(one,[d]),d]));const h=a.filter(d=>H[d]),f=d=>d.slice(8)+'/'+d.slice(5,7);rows.push(['Week '+w+(h.length?`<br><small>scan ${f(h[0])}–${f(h.at(-1))}, ${h.length} hari</small>`:''),vals(one,a),'','tot'])});
 if(!wk)rows.push(['TOTAL',get(one),'','tot']);
 const t=get(one);o.innerHTML=chips()+`<h3>${esc(one.n)} ${mapBtn(one)}</h3>`+summary(t,ms)+wrapT('Hari',rows,{scan})+`<p class="mu">${wk?'EC dan omset dari LBP.':'Ringkasan dan TOTAL memakai EPR periode.'}${scan?' Angka EPR di bawah EC: hijau cocok, merah selisih.':' Scan, OA, IPT, NOC harian muncul setelah EPR harian di-upload.'}</p><h3>Perbandingan siklus sama</h3>`+cycle(one)}
// ===== Rute =====
const slot=(m,c,d)=>m.edi.filter(o=>o['VISIT DAY']===d&&(o.CYCLE==='WEEKLY'||o.CYCLE.endsWith(c)));
function coord(o){let a=parseFloat(o.LATITUDE),b=parseFloat(o.LONGITUDE);if(Math.abs(a)>20&&Math.abs(b)<=20)[a,b]=[b,a];return a>=-11&&a<=6&&b>=95&&b<=141?[a,b]:null}
// EC outlet: belanja di minggu yang sesuai pola (ganjil/genap). 0 = sesuai hari, 1 = beda hari, 2 = belum
function status(m,o,c){const t=[...m.ec.values()].filter(x=>x.c===o['OUTLET CODE']&&inWk(x.d)&&(c==='WEEKLY'||week(x.d)%2===(c==='GANJIL'?1:0)));return t.some(x=>HARI[utc(x.d).getUTCDay()]===o['VISIT DAY'])?0:t.length?1:2}
// NOC = outlet yang CREATED DATE-nya di periode data (atau di week terpilih)
function isNoc(o){const d=iso(o['CREATED DATE']||''),ds=allDates();if(!d||!ds.length)return false;return wk?week(d)===wk&&d>=ds[0]:d>=ds[0]}
function rute(ms,o){o.innerHTML=chips()+`<label class="sw"><input type="checkbox" id="cek" ${showEc?'checked':''}><i></i>Tampilkan EC</label> &nbsp; <label class="sw"><input type="checkbox" id="cekn" ${showNoc?'checked':''}><i></i>Tampilkan NOC</label><p class="mu">Ketuk kotak untuk peta per hari.</p>`+ms.map(m=>`<h3>${esc(m.n)} <small>${m.edi.length} outlet${showNoc?' · NOC '+m.edi.filter(isNoc).length:''}</small> <button class="mp" data-all="${esc(m.n)}">🗺️ Semua rute</button></h3><div class="t rt"><table><tr><th></th>${DAYS.map(d=>`<th>${d.slice(0,3)}</th>`).join('')}</tr>${['GANJIL','GENAP'].map(c=>`<tr><td>${c==='GANJIL'?'Ganjil':'Genap'}</td>${DAYS.map(d=>{const a=slot(m,c,d),skip=wk&&wk%2!==(c==='GANJIL'?1:0);return`<td data-s="${esc(m.n)}|${c}|${d}">${a.length}${showEc?`<small>${skip?'–':'EC '+a.filter(x=>status(m,x,c)<2).length}</small>`:''}${showNoc?`<small class="noc">NOC ${a.filter(isNoc).length}</small>`:''}</td>`}).join('')}</tr>`).join('')}</table></div>`).join('')}
function scanSlot(m,c,d){const ds=Object.keys(H).filter(x=>inWk(x)&&HARI[utc(x).getUTCDay()]===d&&week(x)%2===(c==='GANJIL'?1:0)),r=ds.map(x=>eprRow(H[x],m)).filter(Boolean);
 if(!r.length)return'Call scan: perlu EPR harian tanggal rute ini.';const k=sum(r,y=>num(y,'REAL KPL')),n=sum(r,y=>num(y,'REAL NON KPL')),p=slot(m,c,d).length*ds.length;
 return`Rute ${p} · Call scan ${k+n} (KPL ${k}, Non ${n}) · belum di-scan ±${Math.max(0,p-k)}`}
function showMap(){const s=mapState,m=M[s.n],col=['#22c55e','#f59e0b','#ef4444'],lbl=['EC sesuai hari','EC beda hari','Belum EC'];
 let rows=s.d?slot(m,s.c,s.d).map(o=>[o,s.c]):m.edi.filter(o=>!s.off.has(o['VISIT DAY'])).map(o=>[o,o.CYCLE==='WEEKLY'?'WEEKLY':o.CYCLE.split('_').pop()]);
 rows=rows.map(([o,c])=>({o,c,k:status(m,o,c),p:coord(o)}));const ok=rows.filter(r=>r.p),byEc=s.mode==='ec';
 if(map){map.remove();map=null}
 const legend=byEc?lbl.map((l,i)=>`<b style="color:${col[i]}">● ${l} ${rows.filter(r=>r.k===i).length}</b>`).join(' &nbsp; '):s.d?'':DAYS.map((d,i)=>`<button data-day="${d}" style="border-color:${DC[i]};color:${DC[i]};opacity:${s.off.has(d)?.35:1}">● ${d.slice(0,3)}</button>`).join('')+'<br><small>● penuh = Ganjil, ○ cincin = Genap</small>';
 $('det').innerHTML=`<div class="c"><h3>${esc(s.n)} · ${s.d?s.d+' '+s.c:'Semua rute'}${wk?' · W'+wk:''} · ${ok.length} titik</h3><div class="chips"><button data-mode="day" class="${byEc?'':'on'}">Warna hari</button><button data-mode="ec" class="${byEc?'on':''}">Warna EC</button></div><p>${legend}</p>${s.d?`<p><b>${scanSlot(m,s.c,s.d)}</b></p>`:''}<p class="mu">⊕ = NOC ${ok.filter(r=>isNoc(r.o)).length} outlet</p><div id="map"></div></div>`;
 if(!window.L){$('map').textContent='Peta butuh internet.';return}
 map=window.L.map('map',{preferCanvas:true});window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);map.setView([-7.67,109.65],11);
 ok.forEach(r=>{const c=byEc?col[r.k]:DC[DAYS.indexOf(r.o['VISIT DAY'])]||'#64748b',ring=!byEc&&r.c==='GENAP',pop=`<b>${esc(r.o['OUTLET NAME'])}</b><br>${esc(r.o['OUTLET CODE'])} · ${r.o['VISIT DAY']} ${r.c}<br>${lbl[r.k]}${isNoc(r.o)?'<br>NOC '+iso(r.o['CREATED DATE']):''}<br><a target="_blank" href="https://www.google.com/maps?q=${r.p}">Buka Google Maps</a>`;if(isNoc(r.o))return window.L.marker(r.p,{icon:window.L.divIcon({className:'',iconSize:[20,20],html:`<div class="plus" style="background:${c}">+</div>`})}).bindPopup(pop).addTo(map);window.L.circleMarker(r.p,{radius:6,color:ring?c:'#0f172a',weight:ring?3:1,fillColor:c,fillOpacity:ring?.1:.95}).bindPopup(pop).addTo(map)});
 if(ok.length)map.fitBounds(ok.map(r=>r.p),{padding:[20,20]})}
const openMap=(n,c,d)=>{mapState={n,c,d,off:new Set(),mode:d?'ec':'day'};showMap();$('det').scrollIntoView()};
document.addEventListener('change',e=>{if(e.target.id==='cek'){showEc=e.target.checked;render()}if(e.target.id==='cekn'){showNoc=e.target.checked;render()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-w],[data-mode],[data-day],[data-per]');if(!b)return;const d=b.dataset;
 if(d.per!==undefined){perHari=d.per==='1';render()}else if(d.w!==undefined){wk=+d.w;render()}else{if(d.mode)mapState.mode=d.mode;else mapState.off.has(d.day)?mapState.off.delete(d.day):mapState.off.add(d.day);showMap()}});
// ===== Prioritas: apa dikerjakan dulu (batas bisa diubah di Admin) =====
let BT={en:70,var:5};try{Object.assign(BT,JSON.parse(localStorage.getItem('mp_batas')))}catch(e){}
function cek(m,D){const src=m.mx?m.X:m.A,batas=m.mx?mxRange()[1]:'9',ds=D.filter(d=>d<=batas),days=ds.filter(d=>src[d]),f=[];
 if(!days.length)return{m,s:99,f:[['Tidak ada penjualan sama sekali di periode ini','Pastikan MH masih aktif. Kalau aktif, dampingi sejak berangkat.']]};
 let en=[],vr=[],paket=false;days.forEach(d=>{const it=Object.values(src[d]),t=sum(it,p=>p.v),e=t?sum(it.filter(p=>/ENERGEN/i.test((p.sb||'')+p.n)),p=>p.v)/t*100:0;if(e>BT.en)en.push(d);if(it.length<BT.var)vr.push(d);if(it.some(p=>PAKET.test(p.n)))paket=true});
 let s=0;const tg=a=>a.slice(-3).map(d=>d.slice(8)+'/'+d.slice(5,7)).join(', '),add=(w,apa,buat)=>{s+=w;f.push([apa,buat,w])};
 const diam=ds.slice(-3).filter(d=>!src[d]).length;if(diam>=2)add(diam*2,`${diam} dari 3 hari kerja terakhir tidak jualan`,'Hubungi hari ini, cek kendala, ikut muter besok.');
 if(en.length)add(en.length/days.length>=.3?3:1,`Energen di atas ${BT.en}% pada ${en.length} dari ${days.length} hari (${tg(en)})`,'Sebelum berangkat cek isi tas: bawa minimal '+BT.var+' varian, tawarkan yang lain setelah Energen.');
 if(vr.length)add(vr.length/days.length>=.3?3:1,`Kurang dari ${BT.var} varian pada ${vr.length} hari (${tg(vr)})`,'Siapkan daftar varian wajib saat loading.');
 if(!paket)add(2,'Belum pernah jual paket','Latih cara menawarkan Paket Mama, contohkan di 5 outlet pertama.');
 if(m.mx){const x=days.reduce((a,d)=>{const q=sum(Object.values(src[d]),p=>p.v),g=sum(Object.values(m.A[d]||{}),p=>p.v);return[a[0]+Math.abs(g-q),a[1]+q]},[0,0]),acc=1-x[0]/x[1];if(acc<.8)add(2,`Input Agenin baru akurat ${pc(Math.max(0,acc),1)}`,'Cocokkan nota dengan input saat setoran.')}
 const ec=[...m.ec.values()].filter(x=>ds.includes(x.d)),k=ec.filter(x=>x.plan).length;if(ec.length&&k/ec.length<.3)add(1,`Hanya ${pc(k,ec.length)} belanja yang sesuai rute`,'Briefing rute harian, kirim peta rute pagi hari.');
 f.sort((a,b)=>b[2]-a[2]);return{m,s,f}}
function prioritas(){const today=new Date().toLocaleDateString('en-CA'),ada=new Set();Object.values(M).forEach(m=>m.ec.forEach(x=>ada.add(x.d)));
 const D=allDates().filter(d=>d<today&&ada.has(d)&&(!wk||week(d)===wk)),one=M[$('mh').value];
 const all=(one?[one]:Object.values(M).filter(m=>(!$('skh').value||m.skh===$('skh').value)&&!m.n.startsWith('SKH ')&&m.edi.length&&adaMx(m))).map(m=>cek(m,D)).sort((a,b)=>b.s-a.s);
 const G=[['🔴 Dampingi di lapangan',x=>x.s>=6&&x.s<99],['🟠 Coaching saat briefing',x=>x.s>=3&&x.s<6],['⚫ Belum ada penjualan',x=>x.s===99],['🟢 Pertahankan',x=>x.s<3]].map(([t,f])=>[t,all.filter(f)]);
 const kartu=x=>`<div class="k pr"><b>${isFokus(x.m)?'📌 ':''}${esc(x.m.n)}</b> <small>${esc(x.m.skh.replace('SKH ',''))}</small><p>👉 <b>${x.f[0][1]}</b></p>${x.f.slice(0,3).map(y=>`<small>• ${y[0]}</small>`).join('')}</div>`;
 const top=G[0][1][0]||G[1][1][0];
 return`<p>${G.map(([t,l])=>`${t}: <b>${l.length}</b>`).join('<br>')}</p>${top?`<p class="y">Minggu ini cukup 5 MH teratas, mulai dari <b>${esc(top.m.n)}</b>.</p>`:''}`+G.slice(0,3).map(([t,l])=>l.length?`<h3>${t}</h3>${l.slice(0,5).map(kartu).join('')}${l.length>5?`<details><summary>${l.length-5} MH lainnya</summary>${l.slice(5).map(kartu).join('')}</details>`:''}`:'').join('')+(G[3][1].length?`<h3>${G[3][0]}</h3><p>${G[3][1].map(x=>esc(x.m.n)).join(', ')}</p>`:'')}
// ===== Grafik, tabel produk fokus, koneksi =====
const adaMx=m=>!MX.length||m.mx;
function grafik(judul,lbl,seri){const W=tab==='mx'&&innerWidth>=700?900:320,n=Math.ceil(lbl.length/(W/45)),angka=lbl.length<=10;
 const max=Math.max(1,...seri.flatMap(s=>s.v)),X=i=>lbl.length<2?W/2:14+i*(W-28)/(lbl.length-1),Y=v=>112-v/max*92;
 return`<div class="k gr"><b>${judul}</b><svg viewBox="0 0 ${W} 132" width="100%">${lbl.map((l,i)=>`<text x="${X(i)}" y="128" fill="#94a3b8" font-size="9" text-anchor="middle">${i%n?'':l}</text>`).join('')}${seri.map((s,j)=>`<polyline fill="none" stroke="${s.c}" stroke-width="2.5" points="${s.v.map((v,i)=>X(i)+','+Y(v)).join(' ')}"/>`+s.v.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="3" fill="${s.c}"/>${seri.length<3&&angka?`<text x="${X(i)}" y="${Y(v)+(seri.length>1&&(v<seri[1-j].v[i]||(v===seri[1-j].v[i]&&j))?14:-7)}" fill="${s.c}" font-size="9" text-anchor="middle">${v>=1e6?(v/1e6).toFixed(1)+'jt':R(v)}</text>`:''}`).join('')).join('')}</svg><small>${seri.map(s=>`<span style="color:${s.c}">● ${s.n}</span>`).join(' &nbsp;')}</small></div>`}
// sumbu: per week, atau per hari bila satu week dipilih
let perHari=false;
function sumbu(){const d=allDates(),mx=tab==='mx';return(mx?perHari:wk)?d.filter(x=>mx||week(x)===wk).map(x=>({l:mx?x.slice(8)+'/'+x.slice(5,7):nm(x).slice(0,3),d:[x]})):[...new Set(d.map(week))].map(w=>({l:'W'+w,d:d.filter(x=>week(x)===w)}))}
const jumlah=(m,src,ds)=>sum(ds,d=>sum(Object.values(src[d]||{}),p=>p.v));
function produkTabel(){const S=sumbu(),all=Object.values(M).filter(m=>!m.n.startsWith('SKH ')&&adaMx(m)&&m.ec.size&&(!$('skh').value||m.skh===$('skh').value));
 const rows=evL==='skh'?[...new Set(all.map(m=>m.skh))].sort().map(k=>({n:k.replace('SKH ',''),g:all.filter(m=>m.skh===k)})):list().map(m=>({n:m.n,g:[m]}));
 return produk().map((p,i)=>{const val=(g,src,ds)=>sum(g,m=>sum(ds,d=>sum(Object.entries(m[src][d]||{}).filter(([c,q])=>hit(p,c,q.n)),e=>e[1].v)));
  const data=rows.map(r=>({n:r.n,x:S.map(s=>val(r.g,MX.length?'X':'A',s.d)),a:S.map(s=>val(r.g,'A',s.d))})),lebih=data.filter(r=>MX.length&&sum(r.a,v=>v)>sum(r.x,v=>v)*1.1);
  return`<h3>${i+1}. ${esc(p.n)}</h3>`+grafik(MX.length?'Penjualan real (Matrix)':'Input Agenin',S.map(s=>s.l),data.length<=8?data.map((r,j)=>({n:esc(r.n),c:DC[j%6]||'#fff',v:r.x})):[{n:'Total',c:'#22c55e',v:S.map((_,k)=>sum(data,r=>r.x[k]))}])
  +`<div class="t pt"><table><tr><th rowspan="2">${evL==='skh'?'SKH':'MH'}</th>${S.map(s=>`<th colspan="2">${s.l}</th>`).join('')}</tr><tr>${S.map(()=>'<th class="ec">Matrix</th><th class="sc">Agenin</th>').join('')}</tr>${data.map(r=>`<tr><td>${esc(r.n)}</td>${S.map((_,k)=>`<td class="ec">${MX.length?R(r.x[k]):'-'}</td><td class="sc">${R(r.a[k])}</td>`).join('')}</tr>`).join('')}</table></div>`
  +(lebih.length?`<p class="y">⚠️ Input Agenin lebih besar dari jualan real: ${lebih.map(r=>esc(r.n)).join(', ')}. Latih lagi aplikasi MUH: jangan input produk yang tidak terjual.</p>`:'')}).join('')}
function koneksi(){const k=new Map();MX.forEach(r=>k.set(r.key,r.mh));const tanpa=Object.values(M).filter(m=>MX.length&&!m.mx&&!m.n.startsWith('SKH ')&&(m.ec.size||m.edi.length));
 return`<details><summary>🔗 Data koneksi (${k.size} rute Matrix)</summary><div class="t"><table><tr><th>Rute Matrix</th><th>Akun Agenin</th></tr>${[...k].sort().map(([a,b])=>tr([esc(a),b?esc(b):'<span class="r">belum cocok</span>'])).join('')}</table></div></details><details><summary>🚫 Akun tanpa setoran Matrix (${tanpa.length})</summary><p>${tanpa.map(m=>esc(m.n)+' <small>'+esc(m.skh.replace('SKH ',''))+'</small>').join('<br>')||'-'}</p><small>Tidak ikut tampil. Ajukan SKH untuk dinonaktifkan bila memang sudah tidak jualan.</small></details>`}
// ===== MPP setor, grafik, ringkasan =====
let gOn=true;try{gOn=localStorage.getItem('mp_grafik')!=='0'}catch(e){}
const sumber=m=>MX.length?m.X:m.A,setor=(m,ds)=>ds.some(d=>sumber(m)[d]);
const akt=()=>{const one=M[$('mh').value];return one?[one]:Object.values(M).filter(m=>!m.n.startsWith('SKH ')&&m.edi.length&&(!$('skh').value||m.skh===$('skh').value))};
const hk=(ms,ds)=>ds.filter(d=>ms.some(m=>sumber(m)[d])).length,omz=(ms,ds)=>sum(ms,m=>jumlah(m,sumber(m),ds)),mhHari=(ms,ds)=>sum(ms,m=>ds.filter(d=>sumber(m)[d]).length);
function grafikData(ms,jenis){const S=sumbu(),l=S.map(s=>s.l),v=f=>S.map(s=>sum(ms,m=>f(m,s.d))),ec=(m,d)=>[...m.ec.values()].filter(x=>d.includes(x.d)),min=allDates()[0],scan=k=>v((m,d)=>sum(d,x=>num(eprRow(H[x],m),k)));
 const om=grafik('Omset',l,[...(MX.length?[{n:'Matrix (real)',c:'#22c55e',v:v((m,d)=>jumlah(m,m.X,d))}]:[]),{n:'Agenin (input)',c:'#f59e0b',v:v((m,d)=>jumlah(m,m.A,d))}]);
 if(jenis==='om')return om;const a=akt();
 return(Object.keys(H).length?grafik('Call Scan',l,[{n:'KPL',c:'#2dd4bf',v:scan('REAL KPL')},{n:'Non KPL',c:'#f472b6',v:scan('REAL NON KPL')}]):'<div class="k gr"><b>Call Scan</b><p class="mu">Muncul kalau EPR harian di-upload.</p></div>')
 +grafik('EC',l,[{n:'EC KPL',c:'#38bdf8',v:v((m,d)=>ec(m,d).filter(x=>x.plan).length)},{n:'EC Non KPL',c:'#a78bfa',v:v((m,d)=>ec(m,d).filter(x=>!x.plan).length)}])
 +grafik('NOC',l,[{n:'NOC',c:'#fbbf24',v:v((m,d)=>m.edi.filter(o=>{const c=iso(o['CREATED DATE']||'');return c>=min&&d.includes(c)}).length)}])+om
 +grafik('MPP setor vs aktif',l,[{n:'Aktif',c:'#64748b',v:S.map(()=>a.length)},{n:'Setor',c:'#22c55e',v:S.map(s=>a.filter(m=>setor(m,s.d)).length)}])
 +grafik('Rata-rata setor per MH per hari',l,[{n:'Rupiah',c:'#38bdf8',v:S.map(s=>Math.round(omz(a,s.d)/(mhHari(a,s.d)||1)))}])}
const minggu=()=>[...new Set(allDates().map(week))].map(w=>({w,d:allDates().filter(x=>week(x)===w)}));
function berhenti(){const W=minggu(),i=wk?W.findIndex(x=>x.w===wk):W.length-1,a=W[i-1],b=W[i];if(!a)return'';
 const s=akt().filter(m=>setor(m,a.d)&&!setor(m,b.d));
 return s.length?`<p class="y">🔔 Setor di W${a.w}, belum setor di W${b.w}: ${s.map(m=>{const t=Object.keys(sumber(m)).sort().at(-1);return`<b>${esc(m.n)}</b> (terakhir ${t.slice(8)}/${t.slice(5,7)})`}).join(', ')}. Konfirmasi ke SKH: keluar, cuti, atau ada kendala?</p>`:`<p class="mu">Semua MH yang setor di W${a.w} masih setor di W${b.w}.</p>`}
function ringkasan(){const W=minggu(),penuh=W.filter(x=>(MX.length?x.d.filter(d=>Object.values(M).some(m=>m.X[d])):x.d).length>=5),b=penuh.at(-1),a=W[W.indexOf(b)-2];
 const all=akt(),K=[...new Set(all.map(m=>m.skh))].sort(),grup=[...K.map(k=>({n:k.replace('SKH ',''),g:all.filter(m=>m.skh===k)})),{n:'TOTAL',g:all}];
 // total per HK = jumlah rata-rata tiap SKH, supaya SKH yang datanya telat tidak mengacaukan
 const perHK=(g,d)=>sum([...new Set(g.map(m=>m.skh))],k=>{const x=g.filter(m=>m.skh===k);return omz(x,d)/(hk(x,d)||1)}),jt=v=>(v/1e6).toFixed(1);
 const tabel=(judul,f)=>`<h3>${judul}</h3><div class="t"><table><tr><th>SKH</th>${W.map(x=>`<th>W${x.w}${penuh.includes(x)?'':'*'}</th>`).join('')}</tr>${grup.map(r=>tr([esc(r.n),...W.map(x=>f(r.g,x.d))])).join('')}</table></div>`;
 let out=berhenti()+tabel('Omset (juta)',(g,d)=>jt(omz(g,d)))+tabel('Rata-rata omset per hari kerja (juta)',(g,d)=>jt(perHK(g,d)))+tabel('MH setor / aktif',(g,d)=>g.filter(m=>setor(m,d)).length+'/'+g.length)+'<p class="mu">* week belum selesai: bandingkan rata-rata per hari.</p>';
 if(!a)return out;
 const u=g=>{const f=d=>{const e=g.flatMap(m=>[...m.ec.values()].filter(x=>d.includes(x.d)));let t=0,p=0;d.forEach(x=>g.forEach(m=>Object.values(sumber(m)[x]||{}).forEach(y=>{t+=y.v;if(/PAKET/i.test(y.n))p+=y.v})));return{om:t,ec:e.length,kpl:e.length?e.filter(x=>x.plan).length/e.length:0,pk:t?p/t:0,noc:sum(g,m=>m.edi.filter(o=>d.includes(iso(o['CREATED DATE']||''))).length),mh:g.filter(m=>setor(m,d)).length}};return[f(a.d),f(b.d)]};
 const[x,y]=u(all),skh=grup.slice(0,-1).map(r=>{const[p,q]=u(r.g);return{n:r.n,g:p.om?(q.om-p.om)/p.om:0,ec:q.ec-p.ec}}).sort((p,q)=>q.g-p.g),ok=[],no=[],act=[],pr=v=>(v*100).toFixed(1)+'%';
 const cek=(nama,p,q,f,aksi)=>{if(q>=p)ok.push(`${nama} naik: ${f(p)} → ${f(q)}`);else{no.push(`${nama} turun: ${f(p)} → ${f(q)}`);act.push(aksi)}};
 cek('Omset',x.om,y.om,v=>jt(v)+' jt','Kejar omset harian per SKH, cek di briefing.');cek('Porsi EC sesuai rute',x.kpl,y.kpl,pr,'Briefing rute tiap pagi, kirim peta rute.');cek('NOC',x.noc,y.noc,R,'Target NOC harian di hari rute yang masih di bawah 60.');cek('Jumlah EC',x.ec,y.ec,R,'Pulihkan jumlah kunjungan, dampingi SKH yang EC-nya turun.');cek('MH setor',x.mh,y.mh,R,'Konfirmasi MH yang berhenti setor dan isi MPP.');
 const low=skh.at(-1),top=skh[0];if(skh.length>1){if(top.g>0)ok.unshift(`${top.n} tumbuh tertinggi ${pr(top.g)}`);if(low.g<0){no.unshift(`${low.n} omset turun ${pr(-low.g)}`);act.unshift(`Dampingi ${low.n} di lapangan minggu depan.`)}}
 if(y.pk<.05){no.push(`Paket baru ${pr(y.pk)} dari omset`);act.push('Wajibkan tawarkan paket di setiap call; jangan input paket yang tidak terjual.')}
 const list=(j,l)=>`<h3>${j}</h3><ol>${l.slice(0,3).map(i=>`<li>${esc(i)}</li>`).join('')||'<li>-</li>'}</ol>`;
 return`<h3>Ringkasan W${a.w} → W${b.w}</h3>`+list('✅ Capaian',ok)+list('⚠️ Masalah',no)+list('🎯 Action plan',act)+'<small>Kenaikan EC sesuai rute bisa dipengaruhi perubahan rute di EDI.</small>'+out}
// ===== Evaluasi =====
let evS='pr',evL='skh',fp='Paket Mama = PAKET MAMA';try{fp=localStorage.getItem('mp_produk5')??fp}catch(e){}
const produk=()=>fp.split('\n').filter(Boolean).slice(0,5).map(l=>{const [n,k]=l.split('=');return{n:n.trim(),k:(k||n).toUpperCase().split(',').map(x=>x.trim()).filter(Boolean)}});
const hit=(p,c,n)=>p.k.some(k=>k===String(c).toUpperCase()||String(n).toUpperCase().includes(k));
const PAKET=/PAKET|PACKAGE|BUNDL/i,isMH=m=>adaMx(m)&&!m.n.startsWith('SKH ')&&m.ec.size>0,DW=['','Sen','Sel','Rab','Kam','Jum','Sab'],plus=(o,k,v)=>o[k]=(o[k]||0)+v;
function ukur(g,ws){const set=new Set(ws),today=new Date().toLocaleDateString('en-CA'),ada=new Set();Object.values(M).forEach(m=>m.ec.forEach(x=>ada.add(x.d)));
 const D=allDates().filter(d=>set.has(week(d))&&d<today&&ada.has(d)),hd=D.filter(d=>H[d]),min=allDates()[0];
 const o={hk:D.length,hs:hd.length,mpp:0,cb:0,ec:0,kpl:0,om:0,noc:0,sc:0,sp:0,hka:0,err:0,real:0,pm:0,px:0,mx:0,tk:[],sb:{},day:DW.map(()=>({n:0,ec:0,om:0,noc:0,sc:0,ns:0})),out:new Set(),f:produk().map(()=>({x:0,a:0,o:new Set()}))};
 D.forEach(d=>{const w=o.day[utc(d).getUTCDay()];if(w){w.n++;if(H[d])w.ns++}});
 g.forEach(m=>{const b=[...m.ec.values()].filter(x=>set.has(week(x.d))),on=isMH(m)&&b.length;if(on)o.mpp++;o.cb+=m.edi.length;o.ec+=b.length;o.kpl+=b.filter(x=>x.plan).length;const buy=new Set(b.map(x=>x.c));buy.forEach(c=>o.out.add(c));
  b.forEach(x=>{const w=o.day[utc(x.d).getUTCDay()];if(w&&D.includes(x.d))w.ec++});
  m.edi.forEach(e=>{if(e['CHANNEL NAME'].toUpperCase()==='TIKUM')o.tk.push({m:m.n,n:e['OUTLET NAME'],on:buy.has(e['OUTLET CODE'])});const c=iso(e['CREATED DATE']||'');if(c>=min&&set.has(week(c))){o.noc++;const w=o.day[utc(c).getUTCDay()];if(w)w.noc++}});
  hd.forEach(d=>{const v=num(eprRow(H[d],m),'CALL SCAN');o.sc+=v;const w=o.day[utc(d).getUTCDay()];if(w)w.sc+=v});
  const r=eprRow(P,m);if(on&&r){o.sp+=num(r,'CALL SCAN');o.hka+=num(r,'HKA')}
  if(m.mx)o.mx++;const src=m.mx?m.X:m.A;
  Object.entries(src).forEach(([d,day])=>{if(!set.has(week(d)))return;Object.values(day).forEach(p=>{o.om+=p.v;plus(o.sb,p.sb||'LAINNYA',p.v);const w=o.day[utc(d).getUTCDay()];if(w&&D.includes(d))w.om+=p.v})});
  produk().forEach((p,i)=>['X','A'].forEach(k=>Object.entries(m[k]).forEach(([d,day])=>{if(set.has(week(d)))Object.entries(day).forEach(([c,q])=>{if(hit(p,c,q.n))o.f[i][k.toLowerCase()]+=q.v})})));
  if(m.mx){const [lo,hi]=mxRange();new Set([...Object.keys(m.X),...Object.keys(m.A)].filter(d=>set.has(week(d))&&d>=lo&&d<=hi)).forEach(d=>{const a=Object.values(m.A[d]||{}),x=Object.values(m.X[d]||{}),s=l=>sum(l,p=>p.v),pk=l=>s(l.filter(p=>PAKET.test(p.n)));o.err+=Math.abs(s(a)-s(x));o.real+=s(x);o.pm+=pk(x);o.px+=pk(a)})}});
 const names=new Set(g.map(m=>m.n));L.forEach(r=>{if(!names.has(r['MUH NAME'].toUpperCase())||!set.has(week(iso(r['DATE FAKTUR']))))return;produk().forEach((p,i)=>{if(hit(p,r['PRODUCT CODE'],r['PRODUCT NAME']))o.f[i].o.add(r['OUTLET CODE'])})});
 return o}
const tbl=(h,r)=>`<div class="ev ${h.at(-1).startsWith('Action')?'ap':''}">`+table(h,r.map(c=>tr(c)))+'</div>';
function slotKurang(g){return g.flatMap(m=>['GANJIL','GENAP'].flatMap(c=>DAYS.map(d=>({m:m.n,s:d.slice(0,3)+' '+(c==='GANJIL'?'Gjl':'Gnp'),k:60-slot(m,c,d).length})))).filter(x=>x.k>0).sort((a,b)=>b.k-a.k)}
function planProd(x,t,weekly){const skh=evL==='skh',m=t.mpp||1,mh=x.g.filter(isMH),short=n=>esc(n.split(' ').slice(0,2).join(' ')),rows=[];
 if(skh){const k=Math.max(0,12-t.mpp),eta=new Date(Date.now()+k*14*864e5).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
  rows.push(['MPP','12',t.mpp,k,!k?'Penuhi: jaga, dampingi yang lemah':weekly?'Minggu ini: sebar loker offline di kelurahan dan tikum, data calon, dampingi MH baru (pola 2 minggu di TV)':`+1 MH tiap 2 minggu, pendampingan 2 minggu. 12 MH tercapai ±${eta}`])}
 const need=720*m-t.cb,near=mh.filter(y=>y.edi.length<720).sort((a,b)=>b.edi.length-a.edi.length);
 rows.push(['CB aktif',R(720*m),R(t.cb),R(Math.max(0,need)),need<=0?'Standpro tercapai':`Push dulu (terdekat): ${near.slice(0,2).map(y=>short(y.n)+' -'+(720-y.edi.length)).join(', ')||'-'}. Terjauh: ${near.length>2?short(near.at(-1).n)+' -'+(720-near.at(-1).edi.length):'-'}${weekly?`. Minggu ini +${R(Math.ceil(need/(24*m))*m)} NOC`:''}`]);
 const on=t.tk.filter(y=>y.on).length,off=t.tk.filter(y=>!y.on);
 rows.push(['Tikum aktif',48*m,`${on} <small>dari ${t.tk.length}</small>`,Math.max(0,48*m-on),off.length?`Aktifkan ${weekly?Math.min(off.length,6*m):off.length} tikum: ${off.slice(0,3).map(y=>esc(y.n)+' ('+short(y.m)+')').join(', ')}`:'Buka tikum baru di area kosong']);
 const sc=t.hs?t.sc/(m*t.hs):null,sp=t.hka?t.sp/t.hka:null;
 rows.push(['Call scan /MH/hari',60,sc==null?`belum ada call scan harian${sp!=null?`<small>rata2 EPR bulanan ${R(sp)}</small>`:''}`:R(sc),sc==null?'-':Math.max(0,Math.round(60-sc)),sc==null?'Upload EPR harian':sc<60?`Tambah ${R(60-sc)} scan/hari: jalankan pagi + sore, cek jam 12`:'Jaga ritme']);
 const pk=t.ec?t.kpl/t.ec:0;rows.push(['EC KPL','70%',pc(t.kpl,t.ec),pk<.7?pc(.7-pk,1):0,pk<.7?'Briefing rute hari ini sebelum berangkat':'Pertahankan']);
 const ecd=t.hk?t.ec/(m*t.hk):0,sl=slotKurang(mh);
 rows.push(['EC /MH/hari','-',ecd.toFixed(1),'-',`Scan yang belum belanja: tawarkan Paket Mama`]);
 rows.push(['NOC (hari rute <60)','0 hari',`${sl.length} hari<small>NOC ${t.noc}</small>`,R(sum(sl,y=>y.k)),sl.length?`Arahkan NOC ke: ${sl.slice(0,3).map(y=>y.s+' '+short(y.m)+' (-'+y.k+')').join(', ')}`:'Semua hari sudah 60']);
 return tbl(['Kolom','Target','Realisasi','Kurang',weekly?'Action minggu ini':'Action bulanan'],rows)}
function pola(t){const m=t.mpp||1,a=t.day.map((d,i)=>({...d,i})).filter(d=>d.n);if(!a.length)return'';const low=[...a].sort((x,y)=>x.om/x.n-y.om/y.n)[0];
 return'<h3>📅 Pola harian (rata-rata per HK)</h3>'+tbl(['Hari','Scan/MH','EC/MH','Omset','NOC'],a.map(d=>[DW[d.i]+'<small>'+d.n+' HK</small>',d.ns?R(d.sc/(d.ns*m)):'-',(d.ec/(d.n*m)).toFixed(1),R(d.om/d.n),(d.noc/d.n).toFixed(1)]))+`<p>Hari terlemah <b>${DW[low.i]}</b>: cek rute hari itu dan dampingi di lapangan.</p>`}
function omset(x,t,a,b,weekly){const s=Object.entries(t.sb).sort((p,q)=>q[1]-p[1]),tot=sum(s,y=>y[1]);let c=0,n=0;while(n<s.length&&c<.8*tot)c+=s[n++][1];
 const grow=k=>a&&a.sb[k]?(b.sb[k]||0)-a.sb[k]:null,g=x=>x==null?'-':`<span class="${x<0?'r':'h'}">${x<0?'':'+'}${R(x)}</span>`;
 const up=Object.keys({...a?.sb,...b?.sb}).map(k=>[k,(b.sb[k]||0)-(a.sb[k]||0)]).sort((p,q)=>p[1]-q[1]),acc=t.real?Math.max(0,1-t.err/t.real):null,act=[];
 if(a&&up.length){if(up[0][1]<0)act.push(['Turun terbesar',`${esc(up[0][0])} ${R(up[0][1])}: cek stok dan tawarkan ulang`]);if(up.at(-1)[1]>0)act.push(['Penunjang naik',`${esc(up.at(-1)[0])} +${R(up.at(-1)[1])}: pertahankan, tularkan caranya`])}
 if(n<=3)act.push(['Distribusi',weekly?`Minggu ini tiap MH tawarkan 2 subbrand di luar ${esc(s[0]?.[0])}`:'Target bulanan: 80% omset dari minimal 5 subbrand']);
 act.push(['Paket Mama',weekly?'Tawarkan di setiap call, cek hasil harian':'Naikkan outlet pembeli tiap minggu']);
 if(acc!=null&&acc<.9)act.push(['Input Agenin',`Akurasi ${pc(acc,1)}: input sesuai barang terjual`]);
 return(n<=3&&tot?`<p class="y">⚠️ 80% omset dikuasai ${n} subbrand (${s.slice(0,n).map(y=>esc(y[0])).join(', ')}).</p>`:'')+tbl(['Subbrand','Omset','Porsi','Tumbuh'],s.slice(0,8).map(y=>[esc(y[0]),R(y[1]),pc(y[1],tot),g(grow(y[0]))]))+(t.real?`<p>Matrix vs Agenin: akurasi ${pc(acc,1)}; paket Matrix ${R(t.pm)}, Agenin ${R(t.px)}, selisih ${R(t.px-t.pm)}.</p>`:'')+tbl(['Fokus','Action'],act)}
function evaluasi(o){const ds=allDates(),ws=[...new Set(ds.map(week))],today=new Date().toLocaleDateString('en-CA'),weekly=!!wk;
 const v=wk||ws.filter(w=>ds.filter(d=>week(d)===w&&d<today).length>=5).at(-1),u=ws[ws.indexOf(v)-2],now=wk?[wk]:ws;
 const all=Object.values(M).filter(m=>!$('skh').value||m.skh===$('skh').value);
 const gs=evL==='skh'?[...new Set(all.filter(isMH).map(m=>m.skh))].sort().map(k=>({k,n:k.replace('SKH ',''),g:all.filter(m=>m.skh===k)})):list().filter(isMH).map(m=>({n:m.n,g:[m]}));
 const chip=(a,key,cur)=>a.map(([k,l])=>`<button data-${key}="${k}" class="${k===cur?'on':''}">${l}</button>`).join('');
 if(evS==='pr'){o.innerHTML=chips()+`<div class="chips">${chip([['pr','Prioritas'],['prod','Produktivitas'],['om','Omset'],['fk','Produk Fokus']],'ev',evS)}</div>`+prioritas();return}
 if(evS==='fk'){o.innerHTML=chips()+`<div class="chips">${chip([['pr','Prioritas'],['prod','Produktivitas'],['om','Omset'],['fk','Produk Fokus']],'ev',evS)}</div><div class="chips">${chip([['skh','Per SKH'],['mh','Per MH']],'lv',evL)}</div>`+produkTabel();return}
 const F=produk(),html=gs.map(x=>{const t=ukur(x.g,now),a=u?ukur(x.g,[u]):null,b=u?ukur(x.g,[v]):null;
  const head=`<h3>${x.k?`<button class="mp" data-skh="${esc(x.k)}">${esc(x.n)} ›</button>`:esc(x.n)} <small>${t.hk} HK</small></h3>`;
  if(evS==='prod')return head+planProd(x,t,weekly)+pola(t);
  if(evS==='om'){const gr=a&&a.om?(b.om-a.om)/a.om:null;return head+`<p>Omset <b>${R(t.om)}</b> (${t.mx?t.mx>=t.mpp?'Matrix':'Matrix + Agenin':'Agenin'}), rata-rata ${R(t.hk?t.om/t.hk:0)}/HK.${gr==null?'':` W${u}→W${v}: <span class="${gr<0?'r':'h'}">${gr<0?'turun':'naik'} ${pc(Math.abs(gr),1)}</span>.`}</p>`+omset(x,t,a,b,weekly)}
  const rows=F.map((p,i)=>{const f=t.f[i],n=f.o.size,target=Math.ceil(t.out.size*(i?0.3:0.5));return[`${i+1}. ${esc(p.n)}`,`${n}<small>${pc(n,t.out.size)}</small>`,t.mx?R(f.x):'-',R(f.a),n<target?(weekly?`+${Math.ceil((target-n)/4)} outlet minggu ini`:`kejar ${target-n} outlet lagi`):'tercapai']});
  return head+tbl(['Produk','Outlet','Matrix','Agenin','Action'],rows)}).join('');
 o.innerHTML=chips()+`<div class="chips">${chip([['pr','Prioritas'],['prod','Produktivitas'],['om','Omset'],['fk','Produk Fokus']],'ev',evS)}</div><div class="chips">${chip([['skh','Per SKH'],['mh','Per MH']],'lv',evL)}</div><p class="mu">${weekly?'Rencana mingguan W'+wk:'Rencana bulanan (semua week)'}${u?` · tumbuh: W${u}→W${v}`:''}</p>`+html}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ev],[data-lv],[data-skh]');if(!b)return;const d=b.dataset;
 if(d.ev)evS=d.ev;if(d.lv){evL=d.lv;if(d.lv==='mh'&&$('mh').value==='FOKUS'&&$('skh').value)$('mh').value=''}if(d.skh){$('skh').value=d.skh;evL='mh';options();$('mh').value=''}render()});
function render(){document.querySelector('[data-t=mx]').hidden=!MX.length;if(wk&&!allDates().some(d=>week(d)===wk))wk=0;draw();pasangGrafik();addBar($('out'));tombolGrafik();if(tab==='rt'&&mapState&&list().some(m=>m.n===mapState.n))showMap();else mapState=null}
function draw(){$('det').innerHTML='';const o=$('out');o.className='c';if(!L.length||!E.length){o.textContent='Upload LBP Agenin dan EDI Outlet.';return}
 const ms=list();if(!ms.length){o.textContent='MH tidak ditemukan.';return}const one=ms.length===1&&ms[0];
 if(tab==='rk')o.innerHTML=ringkasan();else if(tab==='ev'){o.innerHTML='';evaluasi(o)}else if(tab==='rt')rute(ms,o);
 else if(tab==='ec')prod(ms,one,o);
 else if(tab==='mx'){if(!MX.length){o.textContent='Upload LBP Matrix Kebumen/Banjarnegara dulu.';return}
  const ds=MX.map(r=>r.d).sort(),min=ds[0],max=ds.at(-1);
  const calc=m=>{const r=[...new Set([...Object.keys(m.A),...Object.keys(m.X)])].filter(d=>d>=min&&d<=max).sort().map(d=>cmp(m,d)).filter(x=>x.max>0),ok=r.filter(x=>x.ok).length,W=sum(r,x=>x.max),cocok=W?sum(r,x=>x.ov)/W:0;return{r,ok,cocok,sx:sum(r,x=>x.sx),sa:sum(r,x=>x.sa),skor:r.length?Math.round((ok/r.length+cocok)*50):0}};
  const warn=un.length?`<p class="y">Rute Matrix belum cocok dengan MH: ${esc(un.join(', '))}</p>`:'';
  if(!one){o.innerHTML=warn+table(['SKH / MH','Matrix','Agenin','Selisih','Hari sesuai','Produk cocok','Skor'],ms.filter(m=>m.mx).map(m=>{const s=calc(m);return tr([esc(m.n),R(s.sx),R(s.sa),R(s.sa-s.sx),s.ok+'/'+s.r.length,pc(s.cocok,1),`<b class="${s.skor<70?'r':s.skor<90?'y':'h'}">${s.skor}</b>`],m.n)}));return}
  if(!one.mx){o.innerHTML=warn+'Tidak ada data Matrix untuk MH ini.';return}
  const s=calc(one),oa=new Set([...one.ec.values()].filter(x=>x.d>=min&&x.d<=max).map(x=>x.c)).size;let last;const rows=[];
  s.r.forEach(x=>{const w=week(x.d);if(w!==last){last=w;const a=s.r.filter(y=>week(y.d)===w);rows.push(`<tr class="wk"><td colspan="6">Week ${w} · Matrix ${R(sum(a,y=>y.sx))} · Agenin ${R(sum(a,y=>y.sa))}</td></tr>`)}
   rows.push(tr([nm(x.d),R(x.sx),R(x.sa),R(x.sa-x.sx),x.ok?'<span class="h">Sesuai</span>':`<span class="${x.sa<x.sx?'y':'r'}">Agenin ${x.sa<x.sx?'KURANG':'LEBIH'} ${pc(Math.abs(x.sa-x.sx),x.sx)}</span>`,pc(x.ov,x.max)],x.d))});
  o.innerHTML=`<h3>📌 ${esc(one.n)} · ${esc(one.skh)}</h3><div class="g">${card('Omset Matrix',R(s.sx),s.r.length+' hari')}${card('Omset Agenin',R(s.sa),'Selisih '+R(s.sa-s.sx))}${card('OA aktif / EDI',oa+'/'+one.edi.length,pc(oa,one.edi.length))}${card('Skor input',s.skor,`Hari sesuai ${s.ok}/${s.r.length}, produk cocok ${pc(s.cocok,1)}`)}</div>`+(s.skor<70?'<p class="r">🚨 Training call URGENT: inputan Agenin harus disamakan dengan Matrix.</p>':'')+table(['Hari','Matrix','Agenin','Selisih','Keterangan','Produk cocok'],rows)}
}
function detail(k){const m=list()[0];if(tab==='ec'){const b=[...m.ec.values()].filter(x=>x.d===k),done=new Set(b.map(x=>x.c));
  $('det').innerHTML=`<div class="c"><h3>${nm(k)}</h3>`+table(['Outlet','Status','Bruto'],[...b.map(x=>tr([esc(x.c+' '+x.n),x.plan?'<span class="h">EC KPL</span>':'<span class="y">Non KPL</span>',R(x.v)])),...m.edi.filter(o=>onPlan(o,k)&&!done.has(o['OUTLET CODE'])).map(o=>tr([esc(o['OUTLET CODE']+' '+o['OUTLET NAME']),'<span class="r">Di rute, belum EC</span>','-']))])+'</div>'}
 else{const a=m.A[k]||{},x=m.X[k]||{},ps=[...new Set([...Object.keys(a),...Object.keys(x)])],kata=n=>new Set(String(n).toUpperCase().split(/[^A-Z]+/).filter(w=>w.length>2));
  const mirip=(p,q)=>{const u=kata(p),v=kata(q);return [...u].filter(w=>v.has(w)).length>=Math.max(1,Math.min(u.size,v.size)/2)};
  const sama=[],beda=[],sisa=[];
  ps.forEach(p=>{const xv=x[p]?.v||0,av=a[p]?.v||0,r={l:p+' '+(x[p]||a[p]).n,n:(x[p]||a[p]).n,x:xv,a:av};if(xv===av){if(xv)sama.push(r)}else if(x[p]&&a[p])beda.push(r);else sisa.push(r)});
  sisa.filter(r=>r.x).forEach(r=>{const j=sisa.findIndex(q=>!q.x&&q.a===r.x&&mirip(r.n,q.n));if(j<0)beda.push(r);else{const q=sisa.splice(j,1)[0];sama.push({l:r.l+' (kode Agenin '+q.l.split(' ')[0]+')',x:r.x,a:q.a})}});
  sisa.filter(r=>!r.x).forEach(r=>beda.push(r));
  const jml=(z,f)=>z.reduce((t,r)=>t+r[f],0),tb=(j,z)=>`<h3>${j}</h3>`+table(['Pcode / produk','Matrix','Agenin'],[...z.map(r=>tr([esc(r.l),R(r.x),R(r.a)])),tr(['<b>Total</b>',`<b>${R(jml(z,'x'))}</b>`,`<b>${R(jml(z,'a'))}</b>`])]);
  const tx=jml(sama,'x')+jml(beda,'x'),ta=jml(sama,'a')+jml(beda,'a');
  $('det').innerHTML=`<div class="c">${tb('Produk yang Berbeda antara Matrix dan Agenin '+nm(k),beda)}${tb('Produk yang Sama',sama)}<div class="g g3">${card('Total Omset Matrix',R(tx),nm(k))}${card('Total Omset Agenin',R(ta),nm(k))}${card('Selisih',R(ta-tx),'Agenin - Matrix')}</div></div>`}
 addBar($('det').firstElementChild);$('det').scrollIntoView()}
$('out').onclick=e=>{const t=e.target,mb=t.closest('[data-map]');if(mb){$('mh').value=mb.dataset.map;document.querySelector('[data-t=rt]').click();return openMap(mb.dataset.map)}
 const all=t.closest('[data-all]')?.dataset.all;if(all)return openMap(all);const sl=t.closest('[data-s]')?.dataset.s;if(sl){const [n,c,d]=sl.split('|');return openMap(n,c,d)}
 const k=t.closest('tr[data-k]')?.dataset.k;if(!k)return;if(M[k]){$('mh').value=k;render()}else detail(k)};
$('skh').onchange=()=>{options();render()};$('mh').onchange=render;
const SKHS=Object.keys(fokus);
$('atur').onclick=()=>{$('area').close();if(!Object.keys(M).length)return alert('Upload LBP dan EDI dulu.');let pin='1234';try{pin=localStorage.getItem('mp_pin')||pin}catch(e){}
 const x=prompt('PIN admin:');if(x===null)return;if(x!==pin)return alert('PIN salah');
 const all=Object.values(M).sort((a,b)=>a.n.localeCompare(b.n));
 const sel=(label,list,cur)=>`<label>${esc(label)}<select><option value="">- kosong -</option>${list.map(m=>`<option${has(m,cur)&&m.n.indexOf(cur)===0?' selected':''}>${esc(m.n)}</option>`).join('')}</select></label>`;
 $('slots').innerHTML=SKHS.map(k=>sel(k,all.filter(m=>m.skh===k),fokus[k])).join('')+[0,1].map(i=>sel('Fokus SS '+(i+1),all,extra[i])).join('');$('pin').value='';$('b1').value=BT.en;$('b2').value=BT.var;[1,2,3,4,5].forEach(i=>$('p'+i).value=fp.split('\n')[i-1]||'');$('dlg').showModal()};
$('tutup').onclick=()=>$('dlg').close();
$('simpan').onclick=()=>{BT={en:+$('b1').value||70,var:+$('b2').value||5};try{localStorage.setItem('mp_batas',JSON.stringify(BT))}catch(e){}fp=[1,2,3,4,5].map(i=>$('p'+i).value.trim()).filter(Boolean).join('\n');try{localStorage.setItem('mp_produk5',fp)}catch(e){}const v=[...$('slots').querySelectorAll('select')].map(e=>e.value);SKHS.forEach((k,i)=>fokus[k]=v[i]);extra=v.slice(SKHS.length);
 try{localStorage.setItem('mp_fokus',JSON.stringify(fokus));localStorage.setItem('mp_extra',JSON.stringify(extra));if($('pin').value)localStorage.setItem('mp_pin',$('pin').value)}catch(e){alert('Browser tidak bisa menyimpan setelan.')}
 $('dlg').close();$('mh').value='FOKUS';render()};
// Share WA: kartu difoto jadi PNG, lalu menu bagikan HP
const bar='<div class="sh"><button data-sh="png">🖼️ PNG</button><button data-sh="wa" class="wa">📤 Share WA</button></div>';
function addBar(el){if(!el.querySelector('table,.g'))return;const c=el.querySelector('.chips');if(!c)return el.insertAdjacentHTML('afterbegin',bar);
 const w=document.createElement('div');w.className='alat';c.before(w);w.appendChild(c);w.insertAdjacentHTML('beforeend',bar)}
function tombolGrafik(){const o=$('out');if(!(tab==='ec'||tab==='mx'||(tab==='ev'&&(evS==='om'||evS==='prod'))))return;
 (o.querySelector('.sh')||o).insertAdjacentHTML('afterbegin',`<button class="tg ${gOn?'on':''}">📈</button>`);const b=o.querySelector('.tg');b.onclick=()=>{gOn=!gOn;try{localStorage.setItem('mp_grafik',gOn?'1':'0')}catch(e){}render()}}
function pasangGrafik(){const o=$('out'),ms=list();if(!ms.length||!(tab==='ec'||tab==='mx'||(tab==='ev'&&(evS==='om'||evS==='prod'))))return;
 if(!gOn){o.querySelector('.alat')||0;return}const pil=tab==='mx'?`<div class="chips"><button data-per="0" class="${perHari?'':'on'}">Per week</button><button data-per="1" class="${perHari?'on':''}">Per hari</button></div>`:'',g=pil+`<div class="grafik">${grafikData(ms,tab==='ec'||evS==='prod'&&tab==='ev'?'':'om')}</div>`,a=o.querySelector('.g2')||[...o.querySelectorAll(':scope>.chips')].at(-1)||o.querySelector('.g');
 a?a.insertAdjacentHTML('afterend',g):o.insertAdjacentHTML('afterbegin',g)}
async function share(btn){if(!window.html2canvas)return alert('Butuh internet untuk membuat gambar.');
 const src=btn.closest('.c'),box=document.createElement('div');box.className='shot';
 const title=`${tab==='rk'?'Ringkasan':tab==='ev'?'Evaluasi':tab==='ec'?'Productivity':tab==='mx'?'Matrix vs Agenin':'Rute'} - ${$('mh').selectedOptions[0].text}${$('skh').value?' - '+$('skh').value:''}`;
 box.innerHTML=`<h3>${esc(title)}</h3>`+src.innerHTML+`<small>Dibuat ${new Date().toLocaleString('id-ID')} · @cekersemut</small>`;box.querySelectorAll('.sh').forEach(x=>x.remove());document.body.appendChild(box);btn.disabled=true;
 try{const cv=await html2canvas(box,{scale:Math.min(2,14000/box.scrollHeight),backgroundColor:'#1e293b',windowWidth:box.scrollWidth+40}),blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  const name=title.replace(/[^\w-]+/g,'_')+'.png',file=new File([blob],name,{type:'image/png'});
  if(btn.dataset.sh==='wa'&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],text:'📊 '+title,title});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();if(btn.dataset.sh==='wa')alert('Gambar diunduh. Lampirkan di chat WhatsApp.')}
 catch(e){alert('Gagal membuat gambar: '+e.message)}finally{box.remove();btn.disabled=false}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sh]');if(b)share(b)});
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;document.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x===b));render()});
// ===== Data online terkunci: gzip lalu AES-GCM. Hanya kolom yang dipakai =====
const KOL={L:['MUH ID','MUH NAME','SKH NAME','DATE FAKTUR','OUTLET CODE','OUTLET NAME','PRODUCT CODE','PRODUCT NAME','SUBBRAND NAME','TOTAL BRUTO'],
E:['OUTLET CODE','OUTLET NAME','MUH ID','MUH NAME','SKH NAME','CUSTOMER STATUS','VISIT DAY','CYCLE','CHANNEL NAME','LATITUDE','LONGITUDE','CREATED DATE'],
P:['MUH ID','MUH NAME','SKH NAME','TOTAL CB ACTIVE','TARGET KPL','REAL KPL','REAL NON KPL','CALL SCAN','EC KPL','EC NON KPL','TOTAL EC','OA ALL','IPT','TOTAL NOC','HKA']};
// disimpan sebagai tabel (nama kolom sekali saja)
const padat=(a,k)=>a.map(r=>k.map(x=>r[x]??'')),urai=(a,k)=>a.map(v=>Object.fromEntries(k.map((x,i)=>[x,v[i]])));
const salur=async(u8,S)=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new S('gzip'))).arrayBuffer());
async function kunci(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const db=()=>new Promise((ok,no)=>{const q=indexedDB.open('mp',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const simpan=async v=>{try{const t=(await db()).transaction('p','readwrite');t.objectStore('p').put(v,'sesi');return await new Promise(ok=>{t.oncomplete=()=>ok(true);t.onerror=t.onabort=()=>ok(false)})}catch(e){return false}};
const ambil=async()=>{try{const d=await db();return await new Promise(ok=>{const q=d.transaction('p').objectStore('p').get('sesi');q.onsuccess=()=>ok(q.result);q.onerror=()=>ok()})}catch(e){}};
// ===== Sesi data (dipasang dari index.html) =====
async function bungkus(pw){const d={at:new Date().toISOString(),L:padat(L,KOL.L),E:padat(E,KOL.E),P:padat(P,KOL.P),H:Object.fromEntries(Object.entries(H).map(([k,v])=>[k,padat(v,KOL.P)])),MX};
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),isi=await salur(new TextEncoder().encode(JSON.stringify(d)),CompressionStream);
 const enc=await crypto.subtle.encrypt({name:'AES-GCM',iv},await kunci(pw,salt),isi);return new Blob([salt,iv,enc])}
let S={};const NAMA={off:'📂 Data offline',on:'☁️ Data online'};
const tgl=d=>{const m=d.MX.reduce((a,r)=>r.d>a?r.d:a,'');return m?'Matrix s/d '+m.slice(8)+'/'+m.slice(5,7):'tanpa Matrix'};
function pasang(){const d=S[S.aktif];L=d.L;E=d.E;P=d.P;H=d.H;MX=d.MX;build();options();render()}
function daftar(){$('src').innerHTML=['off','on'].map(k=>{const d=S[k];return`<div class="k" style="margin-bottom:8px"><b>${NAMA[k]}</b> ${k===S.aktif?'<span class="h">● dipakai</span>':''}<small>${d?'Terhubung · '+tgl(d):'Belum terhubung'}</small><div class="row" style="margin-top:6px">${d?`<button data-pakai="${k}" ${k===S.aktif?'disabled':''}>Pakai</button><button data-putus="${k}">Putuskan</button>`:'<button data-ke>Hubungkan</button>'}</div></div>`}).join('')}
$('src').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const{pakai,putus}=b.dataset;
 if('ke'in b.dataset)return location.href='index.html';
 if(putus){delete S[putus];if(S.aktif===putus)S.aktif=S.off?'off':S.on?'on':null}else S.aktif=pakai;
 await simpan(S);if(!S.aktif)return location.replace('index.html');pasang();daftar()};
$('adm').onclick=()=>{daftar();$('kon').innerHTML=koneksi();$('area').showModal()};$('bersih').onclick=async()=>{await simpan({});location.replace('index.html')};$('xarea').onclick=()=>$('area').close();
$('buat').onclick=async()=>{const pw=$('pw1').value;if(pw.length<10)return alert('Password minimal 10 karakter.');const a=document.createElement('a');a.href=URL.createObjectURL(await bungkus(pw));a.download='data.gz.enc';a.click();$('pw1').value=''};

