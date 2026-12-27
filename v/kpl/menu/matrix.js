MENU.matrix={judul:'Matrix vs Agenin',tampil(w){
  const b=S.data.baris,persen=r=>r.matrix?Math.round((r.agenin||0)/r.matrix*1000)/10:null;
  w.append(tabel([['MH',r=>r.nama],['SKH',r=>r.skh??''],['Matrix',r=>Math.round(r.matrix||0)],['Agenin',r=>Math.round(r.agenin||0)],
    ['Selisih',r=>Math.round((r.agenin||0)-(r.matrix||0))],['Input %',persen]],b,jumlah(b,'TOTAL'),r=>{const p=persen(r);return p==null?'':p>=98&&p<=102?'ok':'no'}));
}};
