// «Reportar un error»: arma el mensaje y abre el correo de la persona. No envía nada por su cuenta.
(()=>{
  const yo=document.currentScript,bs=document.querySelectorAll('.vv-reportar');if(!bs.length)return;let d;
  const correo=()=>{try{return atob(yo.dataset.c||'').split('').reverse().join('')}catch{return''}};
  function arma(){
    d=document.createElement('dialog');d.className='vv-dlg';d.setAttribute('aria-labelledby','vv-dt');
    d.innerHTML=`<form novalidate><h2 id="vv-dt">Reportar un error</h2><p class="pag"></p>
<label for="vv-tipo">¿Qué encontraste?</label><select id="vv-tipo"><option>Un dato incorrecto</option><option>Una pieza mal dibujada o mal nombrada</option><option>Una respuesta equivocada en el examen o caso</option><option>Algo no funciona</option><option>Otra cosa</option></select>
<label for="vv-que">¿Qué dice y qué debería decir?</label><textarea id="vv-que" rows="5" maxlength="1200" aria-describedby="vv-mal"></textarea><p id="vv-mal" class="mal" role="alert"></p>
<label for="vv-fuente">¿En qué te basas? <span>Opcional: norma, manual o experiencia</span></label><input id="vv-fuente" maxlength="200" autocomplete="off">
<p class="ojo">Se abre tu correo con el mensaje listo para enviar. No incluyas datos confidenciales de tu planta.</p>
<div class="bot"><button type="submit" class="fuerte">Abrir mi correo</button><button type="button" class="copia">Copiar reporte</button><button type="button" class="cierra">Cancelar</button></div><p class="listo" role="status"></p></form>`;
    document.body.append(d);const $=q=>d.querySelector(q),t=$('#vv-que');$('.pag').textContent=document.title.replace(' | Valvuloide','');
    const texto=()=>`Página: ${document.title.replace(' | Valvuloide','')}\n${location.origin+location.pathname}\n\nQué encontré: ${$('#vv-tipo').value}\n\n${t.value.trim()}${$('#vv-fuente').value.trim()?'\n\nMe baso en: '+$('#vv-fuente').value.trim():''}`;
    const falta=()=>{const f=!t.value.trim();$('.mal').textContent=f?'Escribe qué encontraste para poder corregirlo.':'';t.toggleAttribute('aria-invalid',f);if(f)t.focus();return f};
    t.oninput=()=>{if(t.value.trim()){$('.mal').textContent='';t.removeAttribute('aria-invalid')}};
    $('form').onsubmit=e=>{e.preventDefault();if(falta())return;const c=correo();if(!c){$('.listo').textContent='Vista previa: falta poner el correo del sitio.';return}
      location.href=`mailto:${c}?subject=${encodeURIComponent('Error en '+document.title.replace(' | Valvuloide',''))}&body=${encodeURIComponent(texto().replace(/\n/g,'\r\n'))}`;$('.listo').textContent=`Si no se abrió tu correo, copia el reporte y mándalo a ${c}.`};
    $('.copia').onclick=async()=>{if(falta())return;const c=correo();try{await navigator.clipboard.writeText(texto());$('.listo').textContent='Copiado.'+(c?` Mándalo a ${c}.`:'')}catch{$('.listo').textContent='No se pudo copiar. Usa «Abrir mi correo».'}};
    $('.cierra').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d&&!t.value.trim())d.close()});
  }
  const abre=()=>{if(!d)arma();d.querySelector('.listo').textContent='';d.showModal()};bs.forEach(b=>b.addEventListener('click',abre));if(location.hash==='#reportar'&&bs.length===1)abre();
})();
