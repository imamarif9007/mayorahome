const $=id=>document.getElementById(id),MENU={},S={data:null,menu:'produktivitas',ekspor:null};
const sb=supabase.createClient(CFG.url,CFG.key,{auth:{storageKey:'mh-kpl'}});
const say=t=>$('pesan').textContent=t,angka=v=>v==null?'-':Number(v).toLocaleString('id',{maximumFractionDigits:2});
function el(t,x,c){const n=document.createElement(t);if(x!==undefined)n.textContent=x;if(c)n.className=c;return n}
// kolom: [judul, fungsi nilai]
function tabel(kolom,baris,total,kelas){
  const t=el('table'),h=t.createTHead().insertRow();kolom.forEach(k=>h.append(el('th',k[0])));
  const isi=r=>kolom.map(k=>k[1](r)),fmt=v=>typeof v==='number'?angka(v):v??'-',b=t.createTBody();
  baris.forEach(r=>{const tr=b.insertRow();if(kelas)tr.className=kelas(r);isi(r).forEach(v=>tr.insertCell().append(v instanceof Node?v:fmt(v)))});
  if(total){const tr=t.createTFoot().insertRow();isi(total).forEach(v=>tr.insertCell().append(fmt(v)))}
  S.ekspor=[kolom.map(k=>k[0]),...baris.map(r=>isi(r).map(v=>v instanceof Node?v.textContent:v??''))];
  const d=el('div',undefined,'tabel');d.append(t);return d;
}
function jumlah(a,nama){const t={nama};a.forEach(r=>Object.keys(r).forEach(k=>{if(typeof r[k]==='number')t[k]=(t[k]||0)+r[k]}));if(a.length&&t.ipt)t.ipt/=a.length;return t}
function buka(m){S.menu=m;S.ekspor=null;$('isi').textContent='';say('');$('nav').classList.remove('buka');
  document.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===m));$('judul').textContent=MENU[m].judul;if(S.data)MENU[m].tampil($('isi'))}
async function muat(){say('Memuat…');
  const{data,error}=await sb.rpc('kpl',{p_dari:$('dari').value||null,p_sampai:$('sampai').value||null});
  if(error)return say(error.message);S.data=data;$('dari').value=data.dari||'';$('sampai').value=data.sampai||'';buka(S.menu);
  if(!data.baris.length)say('Belum ada data pada tanggal ini.');}
function masuk(){$('masuk').hidden=true;$('app').hidden=false;muat()}
$('masuk').onsubmit=async e=>{e.preventDefault();let u=$('user').value.trim();
  if(!u.includes('@')){u=u.replace(/\D/g,'').replace(/^0/,'62').replace(/^8/,'628');u+='@mh.mayorahome.web.id'}
  const{error}=await sb.auth.signInWithPassword({email:u,password:$('pw').value});
  if(error)return $('gagal').textContent='Login gagal.';masuk()};
addEventListener('load',async()=>{
  document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>buka(b.dataset.m));
  $('burger').onclick=()=>$('nav').classList.toggle('buka');$('muat').onclick=muat;
  $('keluar').onclick=async()=>{await sb.auth.signOut();location.reload()};
  $('ekspor').onclick=()=>{if(!S.ekspor)return;const csv=S.ekspor.map(r=>r.map(v=>`"${String(v).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')}"`).join(';')).join('\r\n');
    const a=el('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv'}));a.download=`kpl-${S.menu}.csv`;a.click()};
  if((await sb.auth.getSession()).data.session)masuk()});
