// Sumber data: Supabase. Tampilan dan hitungan tetap memakai kpl.js asli.
const sb=supabase.createClient(CFG.url,CFG.key,{auth:{storageKey:'mh-kpl'}});
const obj=(k,v)=>Object.fromEntries(k.map((x,i)=>[x,v[i]??'']));
function susun(d){
  const H={},bulan={};
  for(const[jenis,tg,...v]of d.EPR){const r=obj(KOL.P,v);if(jenis==='MTD'){(bulan[tg]||=[]).push(r)}else(H[tg]||=[]).push(r)}
  const akhir=Object.keys(bulan).sort().at(-1);
  return{at:new Date().toISOString(),L:d.L.map(v=>obj(KOL.L,v)),E:d.E.map(v=>obj(KOL.E,v)),P:akhir?bulan[akhir]:[],H,
    MX:d.MX.map(([key,id,tg,p,pn,sb_,v])=>({key:key||'',id:id||'',d:tg,p,pn:pn||p,sb:sb_||'',v:+v||0}))};
}
const q=id=>document.getElementById(id),BULAN='Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
let INFO;
const gaya=document.createElement('style');
gaya.textContent='#muatan{position:fixed;inset:0;z-index:9999;background:#0f172a;color:#f1f5f9;display:grid;place-content:center;gap:10px;text-align:center}#muatan .rel{width:min(70vw,320px);height:10px;border-radius:5px;background:#334155;position:relative;margin-top:26px}#muatan .isi{height:100%;border-radius:5px;background:#0284c7;width:0;transition:width .3s}#muatan .semut{position:absolute;bottom:8px;left:0;font-size:26px;transition:left .3s;animation:jalan .25s infinite alternate}@keyframes jalan{from{transform:scaleX(-1) translateY(0)}to{transform:scaleX(-1) translateY(-3px)}}';
document.head.append(gaya);
let layar,timer,persen=0;
function maju(v){persen=v;layar.querySelector('.isi').style.width=v+'%';layar.querySelector('.semut').style.left='calc('+v+'% - 13px)';layar.querySelector('b').textContent=Math.round(v)+'%'}
function muatan(teks){
  if(!layar){layar=document.createElement('div');layar.id='muatan';layar.innerHTML='<div class="rel"><span class="semut">🐜</span><div class="isi"></div></div><b></b><small></small>';document.body.append(layar)}
  layar.hidden=false;layar.querySelector('small').textContent=teks;maju(5);clearInterval(timer);timer=setInterval(()=>maju(persen+(92-persen)*.06),300);
}
function selesai(){clearInterval(timer);maju(100);setTimeout(()=>layar.hidden=true,300)}
// Simpanan di HP agar buka berikutnya cepat
function gudang(aksi,kunci,nilai){return new Promise(ok=>{try{const r=indexedDB.open('mh-kpl',1);r.onupgradeneeded=()=>r.result.createObjectStore('d');r.onerror=()=>ok();
  r.onsuccess=()=>{const s=r.result.transaction('d','readwrite').objectStore('d'),p=aksi==='get'?s.get(kunci):aksi==='put'?s.put(nilai,kunci):s.clear();p.onsuccess=()=>ok(p.result);p.onerror=()=>ok()}}catch(e){ok()}})}
async function muatData(paksa){
  const x=INFO.periode[q('periode').value];if(!x)return q('status').textContent='Belum ada data.';
  muatan('Memuat data '+BULAN[x.p-1]+' '+x.t);
  const sesi=(await sb.auth.getSession()).data.session,kunci=(sesi?.user?.id||'')+':'+x.t+'-'+x.p;
  const simpan=paksa===true?null:await gudang('get',kunci);
  let data=simpan&&simpan.versi===INFO.versi?simpan.data:null;
  if(!data){const r=await sb.rpc('kpl_data',{p_dari:x.dari,p_sampai:x.sampai});
    if(r.error){selesai();return q('status').textContent=r.error.message}
    data=r.data;await gudang('put',kunci,{versi:INFO.versi,data})}
  const set=(await sb.rpc('ambil_setelan')).data;
  if(set){Object.assign(fokus,set.fokus);if(set.extra)extra=set.extra;if(set.batas)Object.assign(BT,set.batas);if(set.produk!=null)fp=set.produk}
  await new Promise(r=>setTimeout(r,50));
  try{wk=0;S={on:susun(data),aktif:'on'};pasang();q('status').textContent='';
    if(INFO.skh){q('skh').style.display='none';q('mh').style.gridColumn='1 / -1'}}
  finally{selesai()}
}
async function mulai(){
  q('masuk').hidden=true;q('aplikasi').hidden=false;muatan('Menghubungkan');
  const{data,error}=await sb.rpc('kpl_info');if(error){selesai();return q('status').textContent=error.message}
  INFO=data;if(data.skh)q('judul').textContent='Monitoring Productivity '+data.skh;
  q('periode').innerHTML='';data.periode.forEach((x,i)=>q('periode').append(new Option(BULAN[x.p-1]+' '+x.t,i)));
  muatData();
}
q('masuk').onsubmit=async e=>{e.preventDefault();let u=q('user').value.trim();
  if(!u.includes('@'))u=u.replace(/\D/g,'').replace(/^0/,'62').replace(/^8/,'628')+'@mh.mayorahome.web.id';
  const{error}=await sb.auth.signInWithPassword({email:u,password:q('pw').value});
  if(error)return q('gagal').textContent='Login gagal.';mulai()};
q('periode').onchange=()=>muatData();
const segar=document.createElement('button');segar.type='button';segar.textContent='↻';segar.title='Ambil ulang data';segar.onclick=()=>muatData(true);q('periode').after(segar);
q('keluar').onclick=async()=>{await gudang('clear');await sb.auth.signOut();location.reload()};
sb.auth.getSession().then(r=>{if(r.data.session)mulai()});

// Tombol pengatur MH Fokus (dulu ada di dalam Area SS)
const atur=document.createElement('button');atur.type='button';atur.textContent='⚙️ Fokus';atur.onclick=()=>q('atur').click();q('periode').before(atur);

// Setelah tombol Simpan di Admin Fokus, kirim juga ke Supabase
q('simpan').addEventListener('click',async()=>{const{error}=await sb.rpc('simpan_setelan',{p:{fokus,extra,batas:BT,produk:fp}});
  q('status').textContent=error?'Fokus gagal disimpan online: '+error.message:'Fokus tersimpan online.'});
