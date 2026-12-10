(function(){
var s=document.querySelector('.ttx');if(!s)return;
var pages=[].slice.call(s.querySelectorAll('.ttx-p'));
var nums=pages.map(function(p){return +p.getAttribute('data-p');});
var inp=s.querySelector('#ttx-n');var screen=s.querySelector('.ttx-screen');
var DIAS=['dom','lun','mar','mié','jue','vie','sáb'],MESES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function pad2(x){return (x<10?'0':'')+x;}
function hdTexto(n){var d=new Date();var t='P'+n+' SIEMPRE DIGITAL';var f=DIAS[d.getDay()]+' '+d.getDate()+' '+MESES[d.getMonth()]+' '+pad2(d.getHours())+':'+pad2(d.getMinutes());while(t.length+f.length<40)t+=' ';return t+f;}
function deco(p){
 if(p.getAttribute('data-d'))return;p.setAttribute('data-d','1');
 var n=p.getAttribute('data-p'),t=p.getAttribute('data-t')||'',th=p.getAttribute('data-th')||'m';
 var h=document.createElement('span');h.className='l ttx-hd';h.textContent=hdTexto(n);
 var bd=document.createElement('span');bd.className='l ttx-band th-'+th;var tt=' '+t.toUpperCase();bd.textContent=tt;
 p.insertBefore(bd,p.firstChild);p.insertBefore(h,p.firstChild);
}
function fit(){
 var pr=document.createElement('span');pr.style.cssText='position:absolute;visibility:hidden;white-space:pre;font-size:100px;';pr.textContent=new Array(41).join('M');
 screen.appendChild(pr);var w=pr.getBoundingClientRect().width;screen.removeChild(pr);
 var avail=screen.clientWidth-6;if(w>0&&avail>0)screen.style.fontSize=(100*avail/w)+'px';
}
pages.forEach(deco);fit();window.addEventListener('resize',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
function go(n){
 n=+n;var i=nums.indexOf(n);
 if(i<0){ // buscar la pagina base (131->130)
  var base=Math.floor(n/10)*10;i=nums.indexOf(base);
 }
 if(i<0){ i=0; if(inp){inp.value='';} }
 pages.forEach(function(p,j){p.hidden=(j!==i);});var hh=pages[i].querySelector('.ttx-hd');if(hh)hh.textContent=hdTexto(nums[i]);
 if(inp&&i>=0){inp.value=String(nums[i]);}
}
s.addEventListener('click',function(e){
 var b=e.target.closest('[data-go]');if(b){go(b.getAttribute('data-go'));return;}
 var a=e.target.closest('a[href^="#p"]');if(a){e.preventDefault();go(a.getAttribute('href').slice(2));}
});
if(inp){inp.addEventListener('input',function(){var v=inp.value.replace(/\D/g,'');inp.value=v;if(v.length===3)go(v);});}
window.ttxAdd=function(el){var sc=s.querySelector('.ttx-screen');sc.insertBefore(el,sc.querySelector('.ttx-bar'));pages.push(el);nums.push(+el.getAttribute('data-p'));el.hidden=true;deco(el);};
window.ttxGo=go;
go(100);
})();
(function(){
var v=document.getElementById('clip'),b=document.getElementById('clip-btn');if(!v||!b)return;
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function set(){b.textContent=v.paused?'Reproducir':'Pausar';}
b.addEventListener('click',function(){if(v.paused){v.play();}else{v.pause();}set();});
if(reduce){v.pause();}else{var p=v.play();if(p&&p.catch){p.catch(function(){});}}
v.addEventListener('play',set);v.addEventListener('pause',set);set();
})();
