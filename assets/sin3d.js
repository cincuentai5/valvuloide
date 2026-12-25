// Aviso cuando el navegador no puede dibujar en 3D: dice cómo recuperarlo.
(()=>{
  const hay=()=>{try{const c=document.createElement('canvas'),g=c.getContext('webgl2')||c.getContext('webgl');if(!g)return false;g.getExtension('WEBGL_lose_context')?.loseContext();return true}catch{return false}};
  // Llena la caja con el aviso. «extra» es una frase final, por ejemplo dónde está la explicación escrita
  function aviso(caja,extra='',abierta=false){
    const ua=navigator.userAgent,movil=/Android|iPhone|iPad|Mobile/i.test(ua),chrome=/Chrome\//.test(ua)&&!movil,falta=hay();
    const [t,...p]=falta?abierta?['El 3D se detuvo','La tarjeta gráfica dejó de responder un momento. Vuelve a cargar la página.']:['No se pudo cargar el modelo 3D','Revisa tu conexión a internet y vuelve a intentarlo.']
      :['Tu navegador tiene apagado el 3D',
        chrome?'Suele pasar después de una falla gráfica. Guarda lo que tengas abierto, escribe <kbd>chrome://restart</kbd> en la barra de direcciones y presiona Enter.':'Suele pasar después de una falla gráfica. Cierra el navegador por completo y ábrelo otra vez.',
        `Si sigue igual, reinicia ${movil?'el teléfono':'la computadora'} o prueba con otro navegador.`];
    const d=document.createElement('div');d.className='vv-sin3d';d.setAttribute('role','status');
    d.innerHTML=`<b>${t}</b>${p.map(x=>`<p>${x}</p>`).join('')}${extra?`<p class="extra">${extra}</p>`:''}<button type="button">Volver a intentar</button>`;
    d.querySelector('button').onclick=()=>location.reload();
    for(const e of ['pointerdown','keydown','wheel'])d.addEventListener(e,x=>x.stopPropagation());
    caja.replaceChildren(d);return d;
  }
  window.vvSin3D=aviso;window.vvHay3D=hay;
  // El 3D también puede apagarse con la página abierta. Se espera un momento por si el navegador lo recupera solo
  let reloj,tapa;
  addEventListener('webglcontextlost',e=>{const lienzo=e.target;if(!lienzo.isConnected)return;clearTimeout(reloj);reloj=setTimeout(()=>{
    const s=document.getElementById('stage');
    if(s){tapa=document.createElement('div');tapa.className='vv-tapa';s.append(tapa);aviso(tapa,'',true)}
    else if(window.sin3D)sin3D();
  },4000)},true);
  addEventListener('webglcontextrestored',()=>{clearTimeout(reloj);tapa?.remove();tapa=null},true);
})();
