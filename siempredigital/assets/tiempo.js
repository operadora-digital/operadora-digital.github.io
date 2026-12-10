(function(){
  var sel=document.getElementById('zona-sel');
  if(!sel||!window.fetch)return;
  var res=document.getElementById('zona-res'),dias=document.getElementById('zona-dias'),
      nota=document.getElementById('zona-nota'),links=document.getElementById('zona-links');
  var grupos=[],tiempo=null,CLAVE='sd-zona';
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function leer(){try{return localStorage.getItem(CLAVE)||'';}catch(e){return '';}}
  function guardar(v){try{localStorage.setItem(CLAVE,v);}catch(e){}}
  var DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  function etiqueta(f,i){if(i===0)return 'Hoy';if(i===1)return 'Mañana';var d=new Date(f+'T12:00:00');if(isNaN(d))return f;var n=DIAS[d.getDay()];return n.charAt(0).toUpperCase()+n.slice(1);}
  function pintar(cod,mun){
    dias.textContent='';links.textContent='';nota.textContent='';
    if(!cod){res.hidden=true;return;}
    res.hidden=false;
    var g=null;grupos.forEach(function(x){x.capitales.forEach(function(c){if(c.c===cod)g=x;});});
    var d=tiempo&&tiempo.capitales&&tiempo.capitales[cod],prop=false;
    if(mun&&mun.d&&mun.d.dias&&mun.d.dias.length){d=mun.d;prop=true;}
    if(d&&d.dias&&d.dias.length){
      d.dias.slice(0,3).forEach(function(x,i){
        var b=el('div','dia');b.appendChild(el('b',null,etiqueta(x.fecha,i)));
        b.appendChild(el('span','t',(x.tmin!=null?x.tmin:'–')+'° / '+(x.tmax!=null?x.tmax:'–')+'°'));
        if(x.cielo)b.appendChild(el('small',null,x.cielo));
        if(x.lluvia!=null)b.appendChild(el('small',null,'Lluvia: '+x.lluvia+' %'));
        dias.appendChild(b);});
      var fa=prop?d.act:tiempo.actualizado,pre=prop?'Predicción para '+mun.n+'. ':(mun?'Todavía no tenemos la predicción de '+mun.n+': te mostramos la de '+capNombre(cod)+', la capital de la provincia. ':'');
      nota.textContent=pre+(fa?'Datos de AEMET actualizados el '+fa.slice(0,10).split('-').reverse().join('/')+'.':'');
    }else{
      dias.appendChild(el('div','tiempo-vacio','Todavía no tenemos cargados los datos del tiempo. Mientras tanto, mira la predicción oficial en aemet.es.'));
    }
    if(g&&g.tv){var a=el('a',null,'Noticias de tu comunidad: '+g.tv[0]);a.href=g.tv[1];a.rel='noopener';links.appendChild(a);}
  }

  function capNombre(cod){var n='';grupos.forEach(function(g){g.capitales.forEach(function(c){if(c.c===cod)n=c.n;});});return n;}
  var smun=document.getElementById('zona-mun'),lmun=document.getElementById('zona-mun-l'),CM='sd-mun',cacheM={},cacheT={};
  function cargaJ(u,c){return c[u]?Promise.resolve(c[u]):fetch(u).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){c[u]=d;return d;});}
  function municipiosDe(cod,sel){
    var p=cod.slice(0,2);
    if(!smun)return;
    smun.hidden=lmun.hidden=true;smun.length=1;
    if(!cod)return;
    cargaJ('assets/municipios/'+p+'.json',cacheM).then(function(l){
      l.forEach(function(r){var o=document.createElement('option');o.value=r[0];o.textContent=r[1];smun.appendChild(o);});
      smun.hidden=lmun.hidden=false;
      if(sel&&smun.querySelector('option[value="'+sel+'"]')){smun.value=sel;pintaMun(cod,sel);}
    }).catch(function(){});
  }
  function pintaMun(cod,mc){
    if(!mc){pintar(cod);return;}
    var n=smun.options[smun.selectedIndex].textContent,p=mc.slice(0,2);
    cargaJ('assets/tiempo-mun/'+p+'.json',cacheT).catch(function(){return {};}).then(function(t){
      pintar(cod,{n:n,d:t&&t[mc]});
    });
  }
  function pad(t,n){t=String(t);if(t.length>n)t=t.slice(0,n-1)+'…';while(t.length<n)t+=' ';return t;}
  function linea(c,txt){var a=document.createElement('span');a.className='l '+c;a.textContent=txt;return a;}
  function paginasTeletexto(){
    if(!window.ttxAdd)return;
    var fecha='';
    if(tiempo&&tiempo.actualizado){var d=new Date(tiempo.actualizado);if(!isNaN(d))fecha=d.toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});}
    var ix=document.createElement('div');ix.className='ttx-p';ix.setAttribute('data-p','200');ix.setAttribute('data-t','EL TIEMPO');ix.setAttribute('data-th','g');
    ix.appendChild(linea('y','Elige tu comunidad:'));
    grupos.forEach(function(g,i){var l=document.createElement('a');l.className='l w';l.href='#p'+(201+i);var nm=g.ccaa;var num=String(201+i);l.textContent=nm+new Array(Math.max(2,40-nm.length-3)).join('.')+num;ix.appendChild(l);});
    ix.appendChild(linea('c','Fuente: AEMET'));
    window.ttxAdd(ix);
    grupos.forEach(function(g,i){
      var pg=document.createElement('div');pg.className='ttx-p';pg.setAttribute('data-p',String(201+i));pg.setAttribute('data-t','TIEMPO '+g.ccaa);pg.setAttribute('data-th','g');
      g.capitales.forEach(function(c){
        var d=tiempo&&tiempo.capitales&&tiempo.capitales[c.c],x=d&&d.dias&&d.dias[0];
        if(x){pg.appendChild(linea('y',pad(c.n,28)+' '+(x.tmin!=null?x.tmin:'–')+'°/'+(x.tmax!=null?x.tmax:'–')+'°'));pg.appendChild(linea('w','  '+pad(x.cielo||'',30)));}
        else{pg.appendChild(linea('y',pad(c.n,22)));pg.appendChild(linea('w','  Sin datos'));}
      });
      pg.appendChild(linea('c','Fuente: AEMET'+(fecha?' · '+fecha:'')));
      var back=document.createElement('a');back.className='l w';back.href='#p200';back.textContent='Volver a comunidades'+new Array(18).join('.')+'200';pg.appendChild(back);
      window.ttxAdd(pg);
    });
  }
  Promise.all([fetch('assets/capitales.json').then(function(r){return r.json();}),
               fetch('assets/tiempo.json').then(function(r){return r.json();}).catch(function(){return null;})])
  .then(function(r){
    grupos=r[0];tiempo=r[1];paginasTeletexto();
    grupos.forEach(function(g){var o=document.createElement('optgroup');o.label=g.ccaa;
      g.capitales.forEach(function(c){var op=document.createElement('option');op.value=c.c;op.textContent=c.n;o.appendChild(op);});
      sel.appendChild(o);});
    var q=(location.search.match(/[?&]zona=(\d{5})/)||[])[1],ini=q||leer();
    if(ini&&sel.querySelector('option[value="'+ini+'"]')){sel.value=ini;pintar(ini);var gm='';try{gm=localStorage.getItem(CM)||'';}catch(e){}municipiosDe(ini,gm&&gm.slice(0,2)===ini.slice(0,2)?gm:'');}
  }).catch(function(){});
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-ttx]');if(a&&window.ttxGo)window.ttxGo(a.getAttribute('data-ttx'));});
  sel.addEventListener('change',function(){guardar(sel.value);try{localStorage.removeItem(CM);}catch(e){}pintar(sel.value);municipiosDe(sel.value,'');});
  if(smun)smun.addEventListener('change',function(){try{localStorage.setItem(CM,smun.value);}catch(e){}pintaMun(sel.value,smun.value);});
})();
