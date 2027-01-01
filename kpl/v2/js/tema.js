(()=>{const h=document.documentElement,D=['neon','aurora','rapor'],ls=k=>{try{return localStorage.getItem(k)}catch(e){}};
window.pakaiTema=n=>{n=ls('kpl2_tema')||n;if(!D.includes(n))n='neon';h.dataset.tema=n;h.classList.toggle('terang',n==='rapor')};pakaiTema();
addEventListener('click',e=>{if(!e.target.closest('#tema'))return;e.stopPropagation();const n=D[(D.indexOf(h.dataset.tema)+1)%3];try{localStorage.setItem('kpl2_tema',n)}catch(x){}pakaiTema()},true)})();
