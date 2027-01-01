(()=>{const h=document.documentElement,D=['neon','aurora','rapor'],ls=k=>{try{return localStorage.getItem(k)}catch(e){}};
window.pakaiTema=n=>{n=ls('kpl2_tema')||n;if(!D.includes(n))n='neon';h.dataset.tema=n;h.classList.toggle('terang',n==='rapor')};pakaiTema();
addEventListener('click',e=>{if(!e.target.closest('#tema'))return;e.stopPropagation();const n=D[(D.indexOf(h.dataset.tema)+1)%3];try{localStorage.setItem('kpl2_tema',n)}catch(x){}pakaiTema()},true)})();
for(let i=0;i<7;i++){const a=document.createElement('span');a.className='semut';a.style.animationDelay=-(i*1.3+(i%3)*.4)+'s';a.style.bottom=2+(i%3)*4+'px';a.innerHTML=`<i>🐜${i%3?'':'<sup>🍬</sup>'}</i>`;document.body.append(a)}
