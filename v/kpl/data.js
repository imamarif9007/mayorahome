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
async function muatData(){
  const x=INFO.periode[q('periode').value];if(!x)return q('status').textContent='Belum ada data.';
  q('status').textContent='Memuat data '+BULAN[x.p-1]+' '+x.t+'…';q('periode').disabled=true;
  const{data,error}=await sb.rpc('kpl_data',{p_dari:x.dari,p_sampai:x.sampai});
  q('periode').disabled=false;
  if(error)return q('status').textContent=error.message;
  wk=0;S={on:susun(data),aktif:'on'};pasang();q('status').textContent='';
  if(INFO.skh){q('skh').style.display='none';q('mh').style.gridColumn='1 / -1'}
}
async function mulai(){
  q('masuk').hidden=true;q('aplikasi').hidden=false;q('status').textContent='Memuat…';
  const{data,error}=await sb.rpc('kpl_info');if(error)return q('status').textContent=error.message;
  INFO=data;if(data.skh)q('judul').textContent='Monitoring Productivity '+data.skh;
  q('periode').innerHTML='';data.periode.forEach((x,i)=>q('periode').append(new Option(BULAN[x.p-1]+' '+x.t,i)));
  muatData();
}
q('masuk').onsubmit=async e=>{e.preventDefault();let u=q('user').value.trim();
  if(!u.includes('@'))u=u.replace(/\D/g,'').replace(/^0/,'62').replace(/^8/,'628')+'@mh.mayorahome.web.id';
  const{error}=await sb.auth.signInWithPassword({email:u,password:q('pw').value});
  if(error)return q('gagal').textContent='Login gagal.';mulai()};
q('periode').onchange=muatData;
q('keluar').onclick=async()=>{await sb.auth.signOut();location.reload()};
sb.auth.getSession().then(r=>{if(r.data.session)mulai()});
