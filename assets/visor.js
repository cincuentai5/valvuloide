// Visor de equipos: en pantallas anchas abre el modelo dentro de la página; en móvil los enlaces llevan a su página.
(()=>{
  const ancho=matchMedia('(min-width:1024px)'),visor=document.getElementById('visor'),marco=document.getElementById('marco');
  const nombre=document.getElementById('visor-nombre'),ir=document.getElementById('visor-ir');
  const items=[...document.querySelectorAll('.lista a')];
  let actual='',fam='';
  // Filtro por familia: los botones salen de la propia lista
  const filas=[...document.querySelectorAll('.lista li')],caja=document.getElementById('familias'),lista=document.querySelector('.lista');
  const botones=[...new Set(filas.map(l=>l.dataset.fam)),'Todos'].map(f=>{const b=document.createElement('button');b.type='button';b.textContent=f;b.onclick=()=>filtra(f);caja.append(b);return b});
  function filtra(f){fam=f;botones.forEach(b=>b.setAttribute('aria-pressed',b.textContent===f));filas.forEach(l=>l.hidden=f!=='Todos'&&l.dataset.fam!==f);lista.classList.toggle('todos',f==='Todos')}
  filtra(filas[0].dataset.fam);
  function abrir(id){
    const a=items.find(x=>x.dataset.eq===id);if(!a||id===actual)return;
    actual=id;items.forEach(x=>x===a?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'));
    const n=a.querySelector('b').textContent;
    // replace() evita que cada cambio de equipo ensucie el botón Atrás
    marco.contentWindow.location.replace(new URL(a.getAttribute('href')+'?visor',location.href));
    marco.title='Modelo 3D interactivo: '+n;nombre.textContent=n;ir.href=a.getAttribute('href');
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-eq]');
    if(a&&!a.closest('.lista')&&fam!=='Todos')filtra(items.find(x=>x.dataset.eq===a.dataset.eq).parentNode.dataset.fam);
    if(!a||!ancho.matches||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
    e.preventDefault();abrir(a.dataset.eq);
    const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
    (a.closest('.lista')?visor:document.getElementById('equipos')).scrollIntoView({behavior:quieto?'auto':'smooth',block:a.closest('.lista')?'nearest':'start'});
  });
  // El primer modelo se carga solo cuando el visor está por aparecer
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&ancho.matches){o.disconnect();if(!actual)abrir(items[0].dataset.eq)}},{rootMargin:'300px'}).observe(visor);
})();
