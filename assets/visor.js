// Visor de equipos: en pantallas anchas abre el modelo dentro de la página; en móvil los enlaces llevan a su página.
(()=>{
  const ancho=matchMedia('(min-width:1024px)'),visor=document.getElementById('visor'),marco=document.getElementById('marco');
  const nombre=document.getElementById('visor-nombre'),ir=document.getElementById('visor-ir');
  const items=[...document.querySelectorAll('.lista a')];
  let actual='',fam='';
  // Filtro por familia: los botones salen de la propia lista
  const filas=[...document.querySelectorAll('.lista li')],caja=document.getElementById('familias'),lista=document.querySelector('.lista');
  const botones=[...new Set(filas.map(l=>l.dataset.fam)),'Todos'].map(f=>{const b=document.createElement('button');b.type='button';b.textContent=f;b.onclick=()=>{limpia();filtra(f)};caja.append(b);return b});
  function filtra(f){fam=f;botones.forEach(b=>b.setAttribute('aria-pressed',b.textContent===f));filas.forEach(l=>l.hidden=f!=='Todos'&&l.dataset.fam!==f);lista.classList.toggle('todos',f==='Todos')}
  filtra(filas[0].dataset.fam);
  // Buscador: nombre, otros nombres, piezas y frase; sin acentos y con un error de dedo permitido
  const campo=document.getElementById('buscar'),borrar=document.getElementById('borrar'),hallados=document.getElementById('hallados');
  const llano=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const VACIAS=new Set('de del la el los las un una para por con en y a que como'.split(' '));
  const raiz=q=>q.length>4?q.replace(/(es|s)$/,''):q;
  const casi=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);return x.slice(1)===y.slice(1)||x.slice(1)===y||x===y.slice(1)||(x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2))};
  const datos=filas.map((li,i)=>{const a=li.firstElementChild,n=a.querySelector('b').textContent,pz=li.dataset.piezas.split('|').filter(Boolean);return{li,i,b:a.querySelector('b'),n,campos:[[n+' '+a.dataset.eq,12],[li.dataset.otros,8],[pz.join(' '),4],[a.querySelector('span').textContent+' '+li.dataset.fam,2]].map(([t,k])=>[llano(t).split(' '),k,llano(t)]),pz:pz.map(t=>[t,llano(t).split(' ')]),otros:llano(li.dataset.otros)}});
  const vale=(d,q,flojo)=>{let m=0;for(const[ps,k]of d.campos)for(const t of ps){const s=t===q||raiz(t)===raiz(q)?1.5:q.length>1&&t.startsWith(raiz(q))?1:flojo&&q.length>4&&(casi(t,q)||casi(t.slice(0,q.length),q))?.5:0;if(s*k>m)m=s*k}return m};
  const busca=(ps,todo,flojo)=>datos.map(d=>{let s=0;for(const q of ps){const x=vale(d,q,flojo);if(!x)return null;s+=x}for(const[,k,t]of d.campos)if(ps.length>1&&(' '+t+' ').includes(' '+todo+' '))s+=k*2;return{d,s}}).filter(Boolean).sort((a,b)=>b.s-a.s||a.d.i-b.d.i);
  let antes='';
  function buscar(){
    const todo=llano(campo.value);let ps=todo.split(' ').filter(q=>q&&!VACIAS.has(q));borrar.hidden=!campo.value;
    if(!ps.length){if(antes){datos.forEach(d=>{lista.append(d.li);d.b.textContent=d.n});filtra(fam)}antes='';hallados.textContent='';lista.classList.remove('buscando');return}
    if(!ps.length||todo===antes)return;antes=todo;let r=busca(ps,todo);if(!r.length)r=busca(ps,todo,true);
    const si=new Map(r.map(({d,s})=>[d,s]));datos.forEach(d=>{d.li.hidden=!si.has(d);d.b.textContent=d.n});
    r.forEach(({d})=>{lista.append(d.li);const enNombre=ps.every(q=>d.campos[0][0].concat(d.campos[1][0]).some(t=>t.startsWith(raiz(q))));if(enNombre)return;const p=d.pz.find(([,w])=>ps.some(q=>w.some(t=>t.startsWith(raiz(q)))));if(p){const i=document.createElement('i');i.textContent='Pieza: '+p[0];d.b.append(i)}});
    botones.forEach(b=>b.setAttribute('aria-pressed','false'));lista.classList.add('buscando');lista.classList.remove('todos');
    hallados.textContent=r.length?r.length+(r.length===1?' resultado':' resultados'):'No encontré «'+campo.value.trim()+'». Prueba con otra palabra o con el nombre de una pieza.';
  }
  const limpia=()=>{campo.value='';buscar()};
  campo.addEventListener('input',buscar);borrar.onclick=()=>{limpia();campo.focus()};
  campo.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();limpia()}if(e.key==='Enter'){const a=!lista.classList.contains('buscando')?null:lista.querySelector('li:not([hidden]) a');if(a){campo.blur();a.click()}}});
  const enfoca=()=>{if(location.hash==='#buscar'){document.getElementById('equipos').scrollIntoView();campo.focus({preventScroll:true})}};addEventListener('hashchange',enfoca);if(document.readyState==='complete')enfoca();else addEventListener('load',enfoca);
  function abrir(id){
    const a=items.find(x=>x.dataset.eq===id);if(!a||id===actual)return;
    actual=id;items.forEach(x=>x===a?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'));
    const n=a.querySelector('b').firstChild.nodeValue;
    // replace() evita que cada cambio de equipo ensucie el botón Atrás
    marco.contentWindow.location.replace(new URL(a.getAttribute('href')+'?visor',location.href));
    marco.title='Modelo 3D interactivo: '+n;nombre.textContent=n;ir.href=a.getAttribute('href');
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-eq]');
    if(a&&!a.closest('.lista'))limpia();
    if(a&&!a.closest('.lista')&&fam!=='Todos')filtra(items.find(x=>x.dataset.eq===a.dataset.eq).parentNode.dataset.fam);
    if(!a||!ancho.matches||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
    e.preventDefault();abrir(a.dataset.eq);
    const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
    (a.closest('.lista')?visor:document.getElementById('equipos')).scrollIntoView({behavior:quieto?'auto':'smooth',block:a.closest('.lista')?'nearest':'start'});
  });
  // El primer modelo se carga solo cuando el visor está por aparecer
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&ancho.matches){o.disconnect();if(!actual)abrir(items[0].dataset.eq)}},{rootMargin:'300px'}).observe(visor);
})();
