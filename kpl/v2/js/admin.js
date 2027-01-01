let CFG,RENTANG={dari:'',sampai:''};
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
function saring(d){const{dari,sampai}=RENTANG;if(!dari&&!sampai)return d;const ok=t=>(!dari||t>=dari)&&(!sampai||t<=sampai);
 const L=d.L.filter(r=>ok(iso(r['DATE FAKTUR'])));if(!L.length){alert('Tidak ada data di rentang itu, menampilkan semua.');return d}
 const p=(d.parts||[]).filter(x=>!x.b||((!dari||x.b>=dari.slice(0,7))&&(!sampai||x.b<=sampai.slice(0,7))));
 return{...d,L,MX:d.MX.filter(r=>ok(r.d)),H:Object.fromEntries(Object.entries(d.H).filter(([k])=>ok(k))),P:p.length?sumP(p):d.P}}
function terapkan(){const t=CFG.tampil;Object.assign(PETA,CFG.peta);Object.assign(AREA,CFG.area);MAP=Object.fromEntries(Object.entries(CFG.mapNama).map(([k,v])=>[normKey(k),v.toUpperCase()]));
 fokus={...CFG.fokus};extra=[...CFG.extra];BT={...CFG.batas};fp=CFG.produk;gOn=t.grafik;
 document.documentElement.classList.toggle('terang',t.tema==='terang');document.documentElement.style.zoom=t.huruf?1+t.huruf/10:''}
function tata(){const t=CFG.tampil;document.querySelectorAll('[data-t]').forEach(b=>{if(t.sembunyiTab.includes(b.dataset.t))b.hidden=true;else if(b.dataset.t!=='mx')b.hidden=false});
 document.querySelectorAll('#out .g2').forEach(g=>{g.style.gridTemplateColumns=`repeat(${t.kolom},1fr)`;[...g.children].forEach(k=>k.hidden=t.sembunyiKartu.includes(k.querySelector('small')?.textContent))})}
const render0=render;render=()=>{if(CFG.tampil.sembunyiTab.includes(tab)){tab='ec';document.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tab))}render0();tata()};$('mh').onchange=render;
// ===== GitHub =====
function repo(){const o=location.hostname.split('.')[0],p=location.pathname.split('/').slice(1,-1),r=p.shift();return ls('kpl2_repo')||{repo:`${o}/${r}`,folder:p.join('/')}}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
async function push(nama,bytes){const key=$('tok').value.trim(),r={repo:$('rp').value.trim(),folder:$('fd').value.trim()};if(!key)throw Error('isi key GitHub dulu');
 ls('kpl2_repo',r);ls('kpl2_key',$('ingat').checked?key:null);
 const url=`https://api.github.com/repos/${r.repo}/contents/${r.folder?r.folder+'/':''}${nama}`,h={Authorization:'Bearer '+key,Accept:'application/vnd.github+json'};
 const a=await fetch(url,{headers:h,cache:'no-store'});if(!a.ok&&a.status!==404)throw Error('GitHub '+a.status+', cek key/repo');
 const sha=a.ok?(await a.json()).sha:undefined,w=await fetch(url,{method:'PUT',headers:h,body:JSON.stringify({message:'update '+nama,content:b64(bytes),sha})});
 if(!w.ok)throw Error('Push gagal '+w.status+', key perlu izin Contents: Read and write')}
// ===== Panel Area SS =====
const ctk=(g,v,l,on)=>`<label style="display:inline-block;margin:0 10px 6px 0"><input type="checkbox" data-g="${g}" value="${v}" ${on?'checked':''}> ${l}</label>`;
const opsi=(a,c)=>a.map(([v,l])=>`<option value="${v}" ${String(v)===String(c)?'selected':''}>${l}</option>`).join('');
function panel(){let p=$('v2');if(!p){p=document.createElement('div');p.id='v2';$('kon').before(p)}const t=CFG.tampil,r=repo(),k=ls('kpl2_key')||'';
 p.innerHTML=`<details open><summary>📅 Data ditampilkan</summary><select id="per">${opsi([['','Semua data'],...CFG.periode.map((x,i)=>[i,x[0]])],'')}</select><p class="row"><input type="date" id="d1" value="${RENTANG.dari}"><input type="date" id="d2" value="${RENTANG.sampai}"></p><button id="pakaiR">Terapkan</button></details>
<details><summary>☁️ Ambil data online</summary><select multiple size="5" id="fl" style="width:100%"></select><input type="password" id="pwf" placeholder="Password data"><button id="ambilF">Terapkan</button></details>
<details><summary>🎨 Tampilan</summary><p>Sembunyikan menu:<br>${[['mx','Matrix vs Agenin'],['ev','Evaluasi'],['rk','Ringkasan']].map(([v,l])=>ctk('sembunyiTab',v,l,t.sembunyiTab.includes(v))).join('')}</p><p>Sembunyikan kartu:<br>${['Call Scan KPL','Call Scan Non KPL','EC KPL','EC Non KPL','CB Aktif','CB Inactive','Tikum','OA'].map(v=>ctk('sembunyiKartu',v,v,t.sembunyiKartu.includes(v))).join('')}</p>
Tema <select id="tm">${opsi([['gelap','Gelap'],['terang','Terang']],t.tema)}</select> Kolom <select id="kl">${opsi([[1,1],[2,2],[3,3]],t.kolom)}</select> Ukuran <select id="hr">${opsi([[-1,'Kecil'],[0,'Normal'],[1,'Besar']],t.huruf)}</select> Peta <select id="pt">${opsi([['','Otomatis'],['day','Warna hari'],['ec','Warna EC']],t.peta)}</select><br>${ctk('grafik','1','Grafik tampil',t.grafik)}<br><button id="pakaiT">Terapkan</button></details>
<details><summary>🛠️ Semua config</summary><textarea id="js" rows="10" style="width:100%">${esc(JSON.stringify(CFG,null,1))}</textarea><button id="pakaiJ">Terapkan</button></details>
<details><summary>🔑 Online (GitHub)</summary><input id="rp" value="${esc(r.repo)}" placeholder="user/repo"><input id="fd" value="${esc(r.folder)}" placeholder="folder, mis. kpl/v2"><input type="password" id="tok" value="${esc(k)}" placeholder="Key GitHub">${ctk('ingat','1','Ingat key di HP ini',!!k).replace('data-g="ingat"','id="ingat"')}<p class="row"><button id="pc">⬆️ Push config</button><button id="pd">⬆️ Push data</button></p><small>Push data memakai password di kolom "Buat file data" (min. 10).</small></details>`;
 daftarOnline().then(f=>$('fl').innerHTML=f.map(n=>`<option>${esc(n)}</option>`).join(''))}
const simpanCfg=()=>{ls('kpl2_cfg',CFG);terapkan();if(L.length){build();options();render()}};
async function aksi(id){const t=CFG.tampil;
 if(id==='pakaiR'){RENTANG={dari:$('d1').value,sampai:$('d2').value};pasang()}
 if(id==='ambilF'){const n=[...$('fl').selectedOptions].map(o=>o.value);if(!n.length)throw Error('pilih file dulu');S.on=await muatOnline(n,$('pwf').value);S.aktif='on';await simpan(S);RENTANG={dari:'',sampai:''};pasang();daftar()}
 if(id==='pakaiT'){['sembunyiTab','sembunyiKartu'].forEach(g=>t[g]=[...document.querySelectorAll(`[data-g=${g}]:checked`)].map(e=>e.value));Object.assign(t,{tema:$('tm').value,kolom:+$('kl').value,huruf:+$('hr').value,peta:$('pt').value,grafik:!!document.querySelector('[data-g=grafik]:checked')});simpanCfg()}
 if(id==='pakaiJ'){CFG=JSON.parse($('js').value);simpanCfg();panel()}
 if(id==='pc'){await push('config.json',new TextEncoder().encode(JSON.stringify(CFG,null,1)));ls('kpl2_cfg',null);alert('Config online. Tampil untuk semua dalam 1–2 menit.')}
 if(id==='pd'){const pw=$('pw1').value;if(pw.length<10)throw Error('password minimal 10 karakter');const bl=L.map(r=>iso(r['DATE FAKTUR'])).sort().at(-1).slice(0,7),n=prompt('Nama file di GitHub:',`data-${bl}.gz.enc`);if(!n)return;await push(n,new Uint8Array(await(await bungkus(pw)).arrayBuffer()));alert('Data berhasil di-push.')}}
$('area').addEventListener('click',async e=>{const b=e.target.closest('#v2 button');if(!b)return;b.disabled=true;try{await aksi(b.id)}catch(x){alert(pesan(x))}b.disabled=false});
$('area').addEventListener('change',e=>{if(e.target.id!=='per')return;const p=CFG.periode[e.target.value];$('d1').value=p?p[1]:'';$('d2').value=p?p[2]:''});
const adm0=$('adm').onclick;$('adm').onclick=()=>{panel();adm0()};
const simpan0=$('simpan').onclick;$('simpan').onclick=()=>{simpan0();Object.assign(CFG,{fokus:{...fokus},extra:[...extra],batas:{...BT},produk:fp});ls('kpl2_cfg',CFG)};
(async()=>{let o;try{const r=await fetch('config.json',{cache:'no-store'});if(r.ok){o=await r.json();ls('kpl2_online',o)}}catch(e){}
 CFG=ls('kpl2_cfg')||o||ls('kpl2_online');if(!CFG)return alert('config.json tidak ditemukan. Upload ke folder yang sama.');terapkan();await mulai()})();
