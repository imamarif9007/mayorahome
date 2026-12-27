MENU.produktivitas={judul:'Productivity',tampil(w){
  const b=S.data.baris,n=k=>r=>r[k]??0;
  w.append(tabel([['MH',r=>r.nama],['SKH',r=>r.skh??''],['CB aktif',n('cb')],['Target KPL',n('target_kpl')],
    ['Call KPL',n('call_kpl')],['Call Non',n('call_non')],['Call scan',n('call_scan')],['EC KPL',n('ec_kpl')],['EC Non',n('ec_non')],['Total EC',n('total_ec')],
    ['% EC KPL',r=>r.target_kpl?Math.round(r.ec_kpl/r.target_kpl*100)+'%':'-'],['IPT',r=>r.ipt??0],['Omset',n('agenin')],['NOC',n('noc')],['Hari',n('hari')]],b,jumlah(b,'TOTAL')));
}};
