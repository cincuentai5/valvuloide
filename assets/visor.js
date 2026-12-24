// Visor de equipos: en pantallas anchas abre el modelo dentro de la página; en móvil los enlaces llevan a su página.
(()=>{
  const ancho=matchMedia('(min-width:1024px)'),visor=document.getElementById('visor'),marco=document.getElementById('marco');
  const nombre=document.getElementById('visor-nombre'),ir=document.getElementById('visor-ir');
  const items=[...document.querySelectorAll('.lista a')];
  let actual='';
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
    if(!a||!ancho.matches||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
    e.preventDefault();abrir(a.dataset.eq);
    const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
    (a.closest('.lista')?visor:document.getElementById('equipos')).scrollIntoView({behavior:quieto?'auto':'smooth',block:a.closest('.lista')?'nearest':'start'});
  });
  // El primer modelo se carga solo cuando el visor está por aparecer
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&ancho.matches){o.disconnect();if(!actual)abrir(items[0].dataset.eq)}},{rootMargin:'300px'}).observe(visor);
  marco.addEventListener('pointerenter',()=>document.querySelector('.custom-cursor').classList.remove('is-visible'));
})();
