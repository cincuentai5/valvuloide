// Página «Practica» y casos de «Encuentra la falla»
(()=>{
  const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)],el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const lee=()=>{try{return JSON.parse(localStorage.getItem('valvuloide'))||{}}catch{return{}}},guarda=f=>{const d=lee();f(d);try{localStorage.setItem('valvuloide',JSON.stringify(d))}catch{}};
  const datos=$('#datos');if(datos)caso(JSON.parse(datos.textContent));else if($('.casos'))indice();
  function indice(){
    const pinta=()=>{
      const d=lee(),ex=d.ex||{},ca=d.casos||{},paso=e=>e&&e[0]/e[1]>=.66;
      const hecho=a=>a.dataset.tipo==='caso'?!!ca[a.dataset.id]:a.dataset.tipo==='tabla'?!!d.visto?.[a.dataset.id]:paso(ex[a.dataset.id]);
      $$('.casos a').forEach(a=>{$('.estado',a).textContent=ca[a.dataset.id]===2?'Resuelto a la primera':ca[a.dataset.id]?'Resuelto':'Sin resolver';a.classList.toggle('listo',!!ca[a.dataset.id])});
      $$('.ruta').forEach(r=>{const p=$$('li a',r),h=p.filter(hecho),s=p.find(a=>!hecho(a));p.forEach(a=>{const ok=hecho(a),e=a.dataset.tipo==='equipo'&&ex[a.dataset.id];a.classList.toggle('listo',ok);$('.estado',a).textContent=ok?(e?`${e[0]} de ${e[1]}`:'Listo'):e?`${e[0]} de ${e[1]}, repite`:a.dataset.tipo==='caso'?'Caso':a.dataset.tipo==='tabla'?'Consulta':'Examen'});
        $('.lleva',r).textContent=`${h.length} de ${p.length}`;$('.avance i',r).style.width=h.length/p.length*100+'%';const b=$('.sigue',r);b.href=(s||p[0]).href;b.textContent=!s?'Repasar la ruta':h.length?'Continuar':'Empezar';$('.que',r).textContent=s?'Sigue: '+$('b',s).textContent:'Ruta terminada'});
      const ne=Object.values(ex).filter(paso).length,nc=Object.keys(ca).length;$('#resumen').textContent=ne||nc?`Llevas ${ne} ${ne===1?'examen aprobado':'exámenes aprobados'} y ${nc} ${nc===1?'falla resuelta':'fallas resueltas'}.`:'Todavía no hay avance en este dispositivo.';$('#borra').hidden=!(ne||nc||Object.keys(ex).length);
    };pinta();addEventListener('pageshow',pinta);
    const b=$('#borra');let seguro=false;b.onclick=()=>{if(!seguro){seguro=true;b.textContent='Toca otra vez para borrar todo';setTimeout(()=>{seguro=false;b.textContent='Borrar mi avance'},4000);return}try{localStorage.removeItem('valvuloide')}catch{}seguro=false;b.textContent='Borrar mi avance';pinta()};
  }
  function caso(C){
    const marco=$('#modelo'),cuenta=$('#cuenta'),aviso=$('#aviso'),vistas=new Set();let D=null,resuelto=false,errores=0,solo=false;
    const botones=$$('#pistas button'),causas=$$('#causas button');
    const orden=[...causas].sort(()=>Math.random()-.5);orden.forEach(b=>b.parentNode.append(b));
    const marca=id=>{if(!D)return;solo=true;D.querySelector(`#list [data-p="${id}"]`)?.click();setTimeout(()=>solo=false,60)};
    function revisa(i,desde3d){const b=botones[i];if(!vistas.has(i)){vistas.add(i);b.setAttribute('aria-expanded','true');b.nextElementSibling.hidden=false}
      botones.forEach(x=>x.classList.toggle('viva',x===b));if(!desde3d)marca(C.rev[i][0]);else b.scrollIntoView({block:'nearest',behavior:'smooth'});
      cuenta.textContent=`${vistas.size} de ${botones.length} revisadas`;if(vistas.size>=2&&!resuelto){causas.forEach(c=>{if(!c.classList.contains('mala'))c.disabled=false});$('#falta').hidden=true}}
    botones.forEach((b,i)=>b.onclick=()=>revisa(i));
    causas.forEach(b=>b.onclick=()=>{if(resuelto)return;const c=C.causas[+b.dataset.i],r=b.nextElementSibling&&b.nextElementSibling.matches('p')?b.nextElementSibling:null;const p=r||el('p','porque');p.textContent=c[2];p.setAttribute('role','status');b.after(p);
      if(!c[1]){errores++;b.classList.add('mala');b.disabled=true;return}
      resuelto=true;b.classList.add('buena');causas.forEach(x=>x.disabled=true);guarda(d=>{const k=d.casos??={};k[C.id]=Math.max(k[C.id]||0,errores?1:2)});
      $('#fin').hidden=false;$('#logro').textContent=errores?`Resuelto con ${errores} ${errores===1?'intento fallido':'intentos fallidos'}`:'Resuelto a la primera';muestra();const h=$('#fin h2');h.focus({preventScroll:true});$('#fin').scrollIntoView({block:'nearest',behavior:'smooth'})});
    function muestra(){if(!D)return;D.querySelector(`[data-m="${C.modo}"]`)?.click();const s=D.querySelector('#sl');if(C.sl!=null&&s){s.value=C.sl;s.dispatchEvent(new (D.defaultView.Event)('input',{bubbles:true}))}aviso.textContent='Así se ve la falla por dentro'}
    async function conecta(){let d;for(let i=0;i<300;i++){try{d=marco.contentDocument;if(d?.querySelector('.vv-sin3d')){aviso.textContent='Puedes resolver el caso sin el 3D: revisa las piezas en la lista';return}if(d?.querySelector('#tags .tag')&&!d.querySelector('#load'))break}catch{}d=null;await new Promise(r=>setTimeout(r,150))}if(!d)return;
      D=d;D.querySelector('#stage').scrollIntoView=()=>{};aviso.textContent='Toca una pieza para revisarla';if(resuelto)muestra();
      new D.defaultView.MutationObserver(()=>{if(solo||resuelto)return;const id=D.querySelector('#tags .tag[aria-pressed=true]')?.dataset.p;if(!id)return;const i=C.rev.findIndex(r=>r[0]===id);if(i<0){aviso.textContent='Ahí no hay nada raro';botones.forEach(x=>x.classList.remove('viva'))}else{aviso.textContent='Toca una pieza para revisarla';revisa(i,true)}}).observe(D.querySelector('#tags'),{subtree:true,attributes:true,attributeFilter:['aria-pressed']})}
    conecta();
  }
})();
// «Acerca de»: dejar de contar las visitas de este dispositivo
(()=>{
  const b=document.getElementById('no-contar'),e=document.getElementById('no-contar-e');if(!b)return;
  const K='vv-no-contar',no=()=>{try{return localStorage.getItem(K)==='1'}catch{return false}};
  const pinta=()=>{b.textContent=no()?'Volver a contar mis visitas':'No contar mis visitas';e.textContent=no()?'En este dispositivo tus visitas ya no se cuentan.':'En este dispositivo tus visitas sí se cuentan.'};
  b.onclick=()=>{const antes=no();try{antes?localStorage.removeItem(K):localStorage.setItem(K,'1')}catch{}pinta();if(no()===antes)e.textContent='Tu navegador no permite guardar esta opción.'};pinta();
})();
