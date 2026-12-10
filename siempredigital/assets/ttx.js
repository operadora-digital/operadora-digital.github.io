(function(){
var s=document.querySelector('.ttx');if(!s)return;
var pages=[].slice.call(s.querySelectorAll('.ttx-p'));
var nums=pages.map(function(p){return +p.getAttribute('data-p');});
var inp=s.querySelector('#ttx-n');
function go(n){
 n=+n;var i=nums.indexOf(n);
 if(i<0){ // buscar la pagina base (131->130)
  var base=Math.floor(n/10)*10;i=nums.indexOf(base);
 }
 if(i<0){ i=0; if(inp){inp.value='';} }
 pages.forEach(function(p,j){p.hidden=(j!==i);});
 if(inp&&i>=0){inp.value=String(nums[i]);}
}
s.addEventListener('click',function(e){
 var b=e.target.closest('[data-go]');if(b){go(b.getAttribute('data-go'));return;}
 var a=e.target.closest('a[href^="#p"]');if(a){e.preventDefault();go(a.getAttribute('href').slice(2));}
});
if(inp){inp.addEventListener('input',function(){var v=inp.value.replace(/\D/g,'');inp.value=v;if(v.length===3)go(v);});}
window.ttxAdd=function(el){var sc=s.querySelector('.ttx-screen');sc.insertBefore(el,sc.querySelector('.ttx-bar'));pages.push(el);nums.push(+el.getAttribute('data-p'));el.hidden=true;};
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
