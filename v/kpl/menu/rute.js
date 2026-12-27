MENU.rute={judul:'Rute MH',tampil(w){
  const mh=el('select'),hari=el('select'),hasil=el('div'),alat=el('div',undefined,'alat');
  S.data.baris.forEach(r=>mh.append(new Option(r.nama,r.muh_id)));
  ['SENIN','SELASA','RABU','KAMIS','JUMAT','SABTU'].forEach(h=>hari.append(new Option(h)));
  const muatRute=async()=>{if(!mh.value)return;say('Memuat rute…');
    const{data,error}=await sb.rpc('kpl_rute',{p_muh:mh.value,p_hari:hari.value,p_dari:S.data.dari,p_sampai:S.data.sampai});
    if(error)return say(error.message);hasil.textContent='';
    say(`${data.length} outlet, ${data.filter(o=>o.belanja).length} belanja pada rentang tanggal.`);
    hasil.append(tabel([['Outlet',r=>r.nama],['Desa',r=>r.desa??''],['Pola',r=>r.cycle??''],['Belanja',r=>r.belanja],['Terakhir',r=>r.terakhir??'-'],
      ['Peta',r=>{if(!r.lat||!r.lon)return'-';const a=el('a','Buka');a.href=`https://maps.google.com/?q=${+r.lat},${+r.lon}`;a.target='_blank';a.rel='noopener';return a}]],data,null,r=>r.belanja?'ok':'no'))};
  mh.onchange=hari.onchange=muatRute;alat.append(mh,hari);w.append(alat,hasil);muatRute();
}};
