// Examen dentro de cada página de equipo. Usa las piezas de la propia página; el avance se guarda solo en este dispositivo.
(()=>{
  const H=document.documentElement,$=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
  if(H.classList.contains('visor'))return;
  const eq=location.pathname.split('/').filter(Boolean).pop(),lee=()=>{try{return JSON.parse(localStorage.getItem('valvuloide'))||{}}catch{return{}}};
  const guarda=f=>{const d=lee();f(d);try{localStorage.setItem('valvuloide',JSON.stringify(d))}catch{}};
  guarda(d=>{(d.visto??={})[eq]=1});
  const extra=$('#vv-ex');if(!extra)return;
  const P=JSON.parse(extra.textContent),panel=$('.panel'),stage=$('#stage');
  const azar=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const caja=el('section','vv-ex');caja.setAttribute('aria-label','Examen');let piezas=[],tags=[],con3d=false,q=null,n=0,bien=0,fallas=[],lista=[],previo=null;
  const tag=id=>tags.find(t=>t.dataset.p===id),letra=t=>t.lastChild.nodeValue;
  const mide=()=>window.vvMedir?.(),limpia=()=>{$('.modes button')?.click()},marca=id=>$(`#list [data-p="${CSS.escape(id)}"]`)?.click();
  const corta=t=>{const f=t.match(/[^.]+\.(?=\s|$)/g)||[t];let s=f[0].trim();if(s.length<32&&f[1])s+=' '+f[1].trim();return s};
  const elegida=()=>$('#tags .tag[aria-pressed=true]')?.dataset.p;
  new MutationObserver(()=>{
    if(!q||q.hecha||!con3d)return;const id=elegida();
    if(q.tipo==='funcion'){if(id!==q.p.id)marca(q.p.id);return}
    if(q.tipo!=='toca'||!id)return;
    const p=piezas.find(x=>x.id===id);
    // Dos nombres pueden ser zonas del mismo cuerpo: la primera vez se da otra oportunidad
    if(id!==q.p.id&&p.c===q.p.c&&!q.cerca){q.cerca=true;$('.pista',caja).textContent='Cerca. Es del mismo color, pero no es esa zona. Toca la letra exacta.';limpia();return}
    responde(id===q.p.id,id===q.p.id?'':`Tocaste: ${p.n}.`);
  }).observe($('#tags'),{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  function arma(){
    const r=azar(piezas),vis=con3d?r.filter(p=>!tag(p.id).classList.contains('off')):[],toca=vis.slice(0,3).map(p=>({tipo:'toca',p})),otras=r.filter(p=>!toca.some(t=>t.p===p)),f=[...otras,...toca.map(t=>t.p)].slice(0,5-toca.length).map(p=>({tipo:con3d?'funcion':'nombre',p}));
    lista=[];while(toca.length||f.length){if(toca.length)lista.push(toca.shift());if(f.length)lista.push(f.shift())}lista.push({tipo:'trabajo'});
  }
  function pregunta(){
    q=lista[n];q.hecha=false;caja.replaceChildren();H.dataset.ex=q.tipo;if(con3d){limpia();tags.forEach(t=>t.lastChild.nodeValue=t.dataset.letra);mide()}
    caja.append(el('p','cuenta',`Pregunta ${n+1} de ${lista.length}`));const b=el('div','avance');b.append(el('i'));b.firstChild.style.width=n/lista.length*100+'%';caja.append(b);
    const h=el('h2');h.tabIndex=-1;caja.append(h);let ops=null;
    if(q.tipo==='toca'){h.textContent='Toca: '+q.p.n;caja.append(el('p','pista','Toca su letra o la pieza en el modelo. Puedes girarlo.'))}
    else if(q.tipo==='trabajo'){h.textContent=P.q;ops=P.o.map((t,i)=>[t,i===0])}
    else{h.textContent=q.tipo==='funcion'?'¿Qué hace la pieza iluminada?':`¿Qué es: ${q.p.n}?`;const d=corta(q.p.t);ops=[[d,true],...azar(piezas.filter(p=>p!==q.p&&corta(p.t)!==d)).slice(0,2).map(p=>[corta(p.t),false])];if(q.tipo==='funcion')marca(q.p.id)}
    if(ops){const u=el('div','ops');azar(ops).forEach(([t,ok])=>{const o=el('button','',t);o.type='button';o.dataset.ok=ok?1:0;o.onclick=()=>{if(q.hecha)return;o.classList.add('mia');responde(ok)};u.append(o)});caja.append(u)}
    pie([['Salir',salir,'suave']]);if(n){h.focus({preventScroll:true});if(innerWidth<900)arriba()}
  }
  function pie(bs){$('.pie-ex',caja)?.remove();const d=el('div','pie-ex');bs.forEach(([t,f,c])=>{const b=typeof f==='string'?el('a',c,t):el('button',c,t);if(typeof f==='string')b.href=f;else{b.type='button';b.onclick=f}d.append(b)});caja.append(d);return d}
  function responde(ok,nota=''){
    q.hecha=true;if(ok)bien++;else fallas.push(q);
    $$('.ops button',caja).forEach(o=>{o.disabled=true;if(o.dataset.ok==='1')o.classList.add('buena');else if(o.classList.contains('mia'))o.classList.add('mala')});$('.pista',caja)?.remove();
    const r=el('div','res '+(ok?'si':'no'));r.setAttribute('role','status');r.append(el('b','',ok?'Correcto':'No es esa'),el('p','',q.tipo==='trabajo'?P.r:(nota?nota+' ':'')+(q.tipo==='toca'?(ok?'':`La iluminada es ${q.p.n}. `)+q.p.t:q.p.n+': '+q.p.t)));caja.append(r);
    if(con3d&&q.p){tag(q.p.id).lastChild.nodeValue=q.p.n;mide();if(elegida()!==q.p.id)marca(q.p.id)}
    const d=pie([[n+1<lista.length?'Siguiente':'Ver resultado',()=>{n++;n<lista.length?pregunta():fin()},'fuerte'],['Salir',salir,'suave']]);d.firstChild.focus({preventScroll:true});d.scrollIntoView({block:'nearest'});
  }
  function fin(){
    q=null;H.dataset.ex='fin';const t=lista.length,ok=bien/t>=.66;guarda(d=>{const e=d.ex??={};if(!e[eq]||bien/t>e[eq][0]/e[eq][1])e[eq]=[bien,t]});
    caja.replaceChildren(el('p','cuenta','Resultado'));const h=el('h2','nota-ex',`${bien} de ${t}`);h.tabIndex=-1;caja.append(h,el('p','',bien===t?'Lo dominas por completo.':ok?'Aprobado. Solo te falta repasar esto:':'Dale otra vuelta al modelo y repite. Repasa esto:'));
    if(fallas.length){const u=el('ul','repaso');fallas.forEach(f=>{const l=el('li');l.append(el('b','',f.p?f.p.n:P.q),el('span','',f.p?corta(f.p.t):P.o[0]+'.'));u.append(l)});caja.append(u)}
    if(con3d){nombres();limpia()}pie([[ok?'Ver mi avance':'Repetir',ok?'../practica/':inicia,'fuerte'],[ok?'Repetir':'Volver al modelo',ok?inicia:salir,'suave']]);h.focus({preventScroll:true});botones();
  }
  const nombres=()=>{tags.forEach(t=>t.lastChild.nodeValue=piezas.find(p=>p.id===t.dataset.p).n);mide()};
  function salir(){q=null;if(con3d)nombres();caja.remove();H.classList.remove('examen');delete H.dataset.ex;if(previo)stage.scrollIntoView=previo;previo=null;limpia();$('.vv-examen')?.focus({preventScroll:true})}
  const arriba=()=>scrollTo({top:Math.max(0,$('.app').getBoundingClientRect().top+scrollY-(innerWidth<900?0:60)),behavior:'auto'});
  async function inicia(){
    n=bien=0;fallas=[];H.classList.add('examen');H.dataset.ex='carga';if(!previo){previo=stage.scrollIntoView;stage.scrollIntoView=()=>{}}
    caja.replaceChildren(el('p','cuenta','Preparando el examen…'));panel.append(caja);arriba();
    for(let i=0;i<200&&$('#load')&&$('#load progress');i++)await new Promise(r=>setTimeout(r,100));
    if(!H.classList.contains('examen'))return;
    piezas=$$('#list [data-p]').map(b=>({id:b.dataset.p,n:$('b',b).textContent,t:$('span',b).textContent,c:$('i',b).style.getPropertyValue('--c').trim()}));
    tags=$$('#tags .tag[id^="t-"]');con3d=!$('#load')&&tags.length===piezas.length&&tags.length>0;
    if(con3d){azar(tags).forEach((t,i)=>{t.dataset.letra=String.fromCharCode(65+i)});limpia();$('#home')?.click();await new Promise(r=>setTimeout(r,700));if(!H.classList.contains('examen'))return}
    arma();pregunta();
  }
  function botones(){const m=lee().ex?.[eq];$$('[data-mejor]').forEach(e=>e.textContent=m?`Tu mejor resultado: ${m[0]} de ${m[1]}`:'Seis preguntas, unos dos minutos.')}
  botones();$$('.vv-examen').forEach(b=>b.addEventListener('click',inicia));if(/[?&]examen/.test(location.search))inicia();
})();
