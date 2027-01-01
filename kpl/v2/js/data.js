const BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
async function daftarOnline(){const c=['data.gz.enc'],end=new Date();for(const d=new Date(2026,9,1);d<=new Date(end.getFullYear(),end.getMonth()+1,1);d.setMonth(d.getMonth()+1))c.push(`data-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}.gz.enc`);
 let f=(await Promise.all(c.map(async n=>{try{return(await fetch(n,{method:'HEAD',cache:'no-store'})).ok?n:null}catch(e){}}))).filter(Boolean);
 if(location.hostname.endsWith('.github.io'))try{const u=location.hostname.split('.')[0],p=location.pathname.split('/').slice(1,-1),repo=p.shift()||location.hostname,j=await(await fetch(`https://api.github.com/repos/${u}/${repo}/contents/${p.join('/')}`)).json();f=[...new Set([...f,...j.map(x=>x.name).filter(n=>/\.gz\.enc(\.txt)?$/.test(n))])]}catch(e){}
 return f.sort().reverse()}
const label=n=>{const m=n.match(/(\d{4})-(\d\d)/);return m?BLN[m[2]-1]+' '+m[1]:'Data utama'};
const pesan=e=>e.name==='OperationError'?'Password salah atau file rusak.':'Gagal: '+e.message;
// EPR per periode dijumlah; CB ambil yang terbaru, IPT ditimbang TOTAL EC
function sumP(parts){const m={};parts.forEach(({P})=>P.forEach(r=>{const o=m[r['MUH NAME']];if(!o)return m[r['MUH NAME']]={...r};
 const a=+o['TOTAL EC']||0,b=+r['TOTAL EC']||0,ipt=a+b?((+o.IPT||0)*a+(+r.IPT||0)*b)/(a+b):0;
 ['TARGET KPL','REAL KPL','REAL NON KPL','CALL SCAN','EC KPL','EC NON KPL','TOTAL EC','OA ALL','TOTAL NOC','HKA'].forEach(k=>o[k]=(+o[k]||0)+(+r[k]||0));o['TOTAL CB ACTIVE']=r['TOTAL CB ACTIVE'];o.IPT=ipt}));return Object.values(m)}
async function muatOnline(nama,pw){let L=[],E=[],H={},MX=[];const parts=[];if(nama.includes('*'))nama=await daftarOnline();
 for(const n of [...nama].sort()){const r=await fetch(n,{cache:'no-store'});if(!r.ok)throw Error('unduhan '+n+' gagal');const u=new Uint8Array(await r.arrayBuffer());
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(16,28)},await kunci(pw,u.slice(0,16)),u.slice(28)),d=dariPaket(JSON.parse(new TextDecoder().decode(await salur(new Uint8Array(raw),DecompressionStream))));
  const tl=new Set(d.L.map(x=>iso(x['DATE FAKTUR']))),tm=new Set(d.MX.map(x=>x.bjn+'|'+x.d));
  L=L.filter(x=>!tl.has(iso(x['DATE FAKTUR']))).concat(d.L);MX=MX.filter(x=>!tm.has(x.bjn+'|'+x.d)).concat(d.MX);E=d.E;Object.assign(H,d.H);
  parts.push({b:(n.match(/\d{4}-\d\d/)||[''])[0],P:d.P})}
 return{L,E,H,MX,parts,P:sumP(parts)}}
if(typeof dariPaket==='undefined')window.dariPaket=d=>({L:urai(d.L,KOL.L),E:urai(d.E,KOL.E),P:urai(d.P,KOL.P),H:Object.fromEntries(Object.entries(d.H).map(([k,v])=>[k,urai(v,KOL.P)])),MX:d.MX});
