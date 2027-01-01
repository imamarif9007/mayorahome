
const $=i=>document.getElementById(i);
const iso=s=>{const m=s.match(/^(\d\d)\/(\d\d)\/(\d{4})/);return m?`${m[3]}-${m[2]}-${m[1]}`:s.slice(0,10)};
const parse=t=>{const l=t.replace(/^﻿/,'').split(/\r?\n/).filter(x=>x.trim()),h=l[0].split('|').map(x=>x.trim());return l.slice(1).map(x=>{const c=x.split('|');return Object.fromEntries(h.map((k,i)=>[k,(c[i]||'').trim().replace(/^"|"$/g,'')]))}).filter(r=>r[h[0]]!==h[0])};
// .gz dan .tar.gz dibuka di browser
async function files(f){if(!/\.t?gz$/i.test(f.name))return[[f.name,await f.text()]];
 const u=new Uint8Array(await new Response(f.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),td=new TextDecoder();
 if(String.fromCharCode(...u.slice(257,262))!=='ustar')return[[f.name,td.decode(u)]];
 const out=[];for(let p=0;p+512<=u.length&&u[p];){const name=td.decode(u.slice(p,p+100)).replace(/ .*/,''),size=parseInt(td.decode(u.slice(p+124,p+136)),8)||0,type=u[p+156];
  if((type===48||type===0)&&!/(^|\/)\./.test(name))out.push([name,td.decode(u.slice(p+512,p+512+size))]);p+=512+Math.ceil(size/512)*512}return out}
const read=async f=>parse((await files(f))[0][1]);
function fileDate(n){const a=[...n.matchAll(/(20\d\d)[-_]?(\d\d)[-_]?(\d\d)|(\d\d)[-_](\d\d)[-_](20\d\d)/g)].at(-1);return a?(a[1]?`${a[1]}-${a[2]}-${a[3]}`:`${a[6]}-${a[5]}-${a[4]}`):null}
const need=(a,k)=>{if(!a.length||!(k in a[0]))throw Error('kolom '+k+' tidak ada, cek file');return a};
const PETA={"701968":"MUH-JAW-1310","701966":"MUH-JAW-5875","701975":"MUH-JAW-9729","701981":"MUH-JAW-5874","701967":"MUH-JAW-5765","701977":"MUH-JAW-6284","701973":"MUH-JAW-1994","701978":"MUH-JAW-7408","701979":"MUH-JAW-7406","1211355":"MUH-JAW-3316","1211866":"MUH-JAW-4271","1211859":"MUH-JAW-1244","1211247":"MUH-JAW-6302","1211912":"MUH-JAW-9317","1211896":"MUH-JAW-1440","1210509":"MUH-JAW-5715","1210978":"MUH-JAW-6318","1211873":"MUH-JAW-7346","1211483":"MUH-JAW-7980","1211954":"MUH-JAW-7255","1211874":"MUH-JAW-9163","1211907":"MUH-JAW-9117","1211486":"MUH-JAW-9945","1211245":"MUH-JAW-6304","1210431":"MUH-JAW-6311","1211903":"MUH-JAW-9031","1211941":"MUH-JAW-1219","1210429":"MUH-JAW-1013","1211963":"MUH-JAW-1611","1211950":"MUH-JAW-1926","1211917":"MUH-JAW-9969","1211552":"MUH-JAW-6316","1211868":"MUH-JAW-9152","1211243":"MUH-JAW-6305","1211913":"MUH-JAW-9241","1210781":"MUH-JAW-8272","1211485":"MUH-JAW-6315","1211241":"MUH-JAW-6303","1211466":"MUH-JAW-6644","1211512":"MUH-JAW-6307","1211469":"MUH-JAW-6646","1210437":"MUH-JAW-6319","1211949":"MUH-JAW-1936","1211872":"MUH-JAW-1251","1211902":"MUH-JAW-9477"};
const muatMatrix=async fs=>{for(const f of fs){const rows=need(await read(f),'Tanggal Faktur'),isBjn=r=>!/^MUH-/i.test(r['Nama Outlet']),tg=new Set(rows.map(r=>isBjn(r)+'|'+iso(r['Tanggal Faktur'])));MX=MX.filter(r=>!tg.has(r.bjn+'|'+r.d));rows.forEach(r=>{const sm=r.Salesman.toUpperCase(),n=r['Nama Outlet'].toUpperCase(),bjn=isBjn(r);
 if(bjn?!r.Salesforce.includes('116'):!/MUH/.test(r.Salesforce.toUpperCase()+sm)&&!/^MUH-/.test(n))return;
 MX.push({bjn,id:PETA[(bjn?r['Kode Sales']:r['No Outlet']).trim()],key:!bjn&&/^MUH-/.test(n)?n:sm,d:iso(r['Tanggal Faktur']),v:+r['Harga Bruto']||0,p:r.Pcode,pn:r['Nama Produk'],sb:r.SUBBRANDNAME})})}};
// ===== Data online terkunci: gzip lalu AES-GCM. Hanya kolom yang dipakai =====
const KOL={L:['MUH ID','MUH NAME','SKH NAME','DATE FAKTUR','OUTLET CODE','OUTLET NAME','PRODUCT CODE','PRODUCT NAME','SUBBRAND NAME','TOTAL BRUTO'],
E:['OUTLET CODE','OUTLET NAME','MUH ID','MUH NAME','SKH NAME','CUSTOMER STATUS','VISIT DAY','CYCLE','CHANNEL NAME','LATITUDE','LONGITUDE','CREATED DATE'],
P:['MUH ID','MUH NAME','SKH NAME','TOTAL CB ACTIVE','TARGET KPL','REAL KPL','REAL NON KPL','CALL SCAN','EC KPL','EC NON KPL','TOTAL EC','OA ALL','IPT','TOTAL NOC','HKA']};
// disimpan sebagai tabel (nama kolom sekali saja)
const padat=(a,k)=>a.map(r=>k.map(x=>r[x]??'')),urai=(a,k)=>a.map(v=>Object.fromEntries(k.map((x,i)=>[x,v[i]])));
const salur=async(u8,S)=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new S('gzip'))).arrayBuffer());
async function kunci(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const db=()=>new Promise((ok,no)=>{const q=indexedDB.open('mp',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const simpan=async v=>{try{const t=(await db()).transaction('p','readwrite');t.objectStore('p').put(v,'sesi');return await new Promise(ok=>{t.oncomplete=()=>{t.db.close();ok(true)};t.onerror=t.onabort=()=>{t.db.close();ok(false)}})}catch(e){return false}};
const ambil=async()=>{try{const d=await db();return await new Promise(ok=>{const q=d.transaction('p').objectStore('p').get('sesi');q.onsuccess=()=>ok(q.result);q.onerror=()=>ok()})}catch(e){}};

$('orbit').innerHTML=Array.from({length:18},(_,i)=>`<i style="transform:rotate(${i*20}deg)">🐜</i>`).join('');
let S={},L=[],E=[],P=[],H={},MX=[];const NAMA={off:'data offline',on:'data online'};
function tampil(){$('status').innerHTML=['off','on'].filter(k=>S[k]).map(k=>`<div class="sambung"><span>🟢 Terhubung ${NAMA[k]}</span><button data-putus="${k}">Putuskan</button></div>`).join('');
 const siap=!!(S.off||S.on);$('mulai').disabled=!siap;$('mulai').textContent=siap?'Mulai Presentasi →':'Hubungkan data dulu'}
const napas=()=>new Promise(r=>setTimeout(r,60));
async function sambung(k,d){S[k]={parts:d.parts,L:d.L,E:d.E,P:d.P,H:d.H,MX:d.MX};S.aktif=k;if(!await simpan(S))alert('HP tidak bisa menyimpan data (mode samaran?).');$('panel').hidden=true;tampil()}
const dariPaket=d=>({L:urai(d.L,KOL.L),E:urai(d.E,KOL.E),P:urai(d.P,KOL.P),H:Object.fromEntries(Object.entries(d.H).map(([k,v])=>[k,urai(v,KOL.P)])),MX:d.MX});
async function buka(u,pw,k){try{const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(16,28)},await kunci(pw,u.slice(0,16)),u.slice(28));await sambung(k,dariPaket(JSON.parse(new TextDecoder().decode(await salur(new Uint8Array(raw),DecompressionStream)))));return true}catch(e){alert(e.name==='OperationError'?'Password salah atau file rusak.':'Gagal: '+e.message)}}
function on(id,fn){$(id).onchange=async()=>{const f=[...$(id).files];if(!f.length)return;const lb=$(id).parentNode;try{await fn(f);lb.className='ok';lb.querySelector('small').textContent='✓ '+(f.length>1?f.length+' file':f[0].name.slice(0,30));if(L.length&&E.length&&P.length)await sambung('off',{L,E,P,H,MX})}catch(e){alert('Gagal membaca file: '+e.message)}}}
on('fL',async([f])=>L=need(await read(f),'DATE FAKTUR'));on('fE',async([f])=>E=need(await read(f),'VISIT DAY'));on('fP',async([f])=>P=need(await read(f),'CALL SCAN'));
on('fH',async fs=>{for(const f of fs)for(const [n,t] of await files(f)){const d=fileDate(n.split('/').pop());if(d)H[d]=need(parse(t),'CALL SCAN');else alert('Dilewati (tanpa tanggal): '+n)}});
on('fM',muatMatrix);
$('off').onclick=()=>$('panel').hidden=!$('panel').hidden;
$('panel').onclick=e=>{const t=e.target.dataset.t;if(!t)return;$('ts').hidden=t!=='s';$('tg').hidden=t!=='g';document.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b===e.target))};
$('bukag').onclick=async()=>{const f=$('fG').files[0];if(!f)return alert('Pilih file data.gz.enc dulu.');if(await buka(new Uint8Array(await f.arrayBuffer()),$('pwg').value,'off'))$('pwg').value=''};
$('onl').onclick=async()=>{$('dlg').showModal();$('pilih').innerHTML='<option value="">Mencari data…</option>';const f=await daftarOnline();
 $('pilih').innerHTML=f.map(n=>{const m=n.match(/^data-(\d{4})-(\d\d)\./),o=document.createElement('option');o.value=n;o.textContent=m?BLN[m[2]-1]+' '+m[1]:n;return o.outerHTML}).join('')||'<option value="">Belum ada data online</option>'};$('batal').onclick=()=>$('dlg').close();
$('bukao').onclick=async()=>{const n=[...$('pilih').selectedOptions].map(o=>o.value).filter(Boolean),t=$('bukao'),asli=t.textContent;if(!n.length)return alert('Pilih data dulu.');t.disabled=$('batal').disabled=true;
 try{t.textContent='Membuka data, tunggu…';await napas();await sambung('on',await muatOnline(n,$('pwo').value));$('pwo').value='';$('dlg').close()}
 catch(e){alert(pesan(e))}finally{t.textContent=asli;t.disabled=$('batal').disabled=false}};
$('dlg').oncancel=e=>{if($('bukao').disabled)e.preventDefault()};
$('status').onclick=async e=>{const k=e.target.dataset.putus;if(!k)return;e.target.disabled=true;e.target.textContent='Memutuskan…';await napas();delete S[k];if(S.aktif===k)S.aktif=S.off?'off':S.on?'on':null;await simpan(S);tampil()};
$('mulai').onclick=()=>location.href='kpl.html';
(async()=>{S=await ambil()||{};tampil()})();

{const s=$('pilih'),o=new MutationObserver(()=>{const a=[...s.options].filter(x=>x.value.includes('.enc'));if(!a.length)return;o.disconnect();a.forEach(x=>x.textContent=label(x.value));s.prepend(new Option('Semua Data','*'));s.value='*';o.observe(s,{childList:true})});o.observe(s,{childList:true})}
{const m=$('mulai'),b=m.cloneNode(),w=document.createElement('div');b.id='mulaiP';w.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px';m.before(w);w.append(m,b);b.textContent='📺 Presentasi';
const rapi=()=>{if(m.textContent!=='📈 Monitoring')m.textContent='📈 Monitoring';b.disabled=m.disabled;w.hidden=m.hidden};rapi();new MutationObserver(rapi).observe(m,{attributes:true,childList:true});
b.onclick=()=>{try{sessionStorage.setItem('kpl2_slide','1')}catch(e){}m.click()}}
