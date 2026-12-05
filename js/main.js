/* Limit Modular — animaciones de entrada y luz "liquid glass" sobre la chapa */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.rv,#heroImg').forEach(el=>io.observe(el));

/* Luz liquid glass sobre la chapa de contenedor:
   - con mouse: sigue el cursor con inercia
   - sin mouse (o quieto): la luz baja por la sección a medida que se hace scroll */
(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const lens=document.getElementById('lens'), secs=[...document.querySelectorAll('.cx')];
  let px=-999, py=-999, lastMove=0, x=innerWidth/2, y=innerHeight/2, active=null, wasDown=false;
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){px=e.clientX;py=e.clientY;lastMove=performance.now()}},{passive:true});
  addEventListener('pointerdown',()=>{lens.classList.add('big');wasDown=true});
  addEventListener('pointerup',()=>{lens.classList.remove('big')});
  document.addEventListener('mouseleave',()=>{lastMove=0});

  const hit=(cx,cy)=>secs.find(s=>{const r=s.getBoundingClientRect();return cx>=r.left&&cx<=r.right&&cy>=r.top&&cy<=r.bottom});
  function frame(t){
    const usingMouse=performance.now()-lastMove<2500;
    let tx,ty,sec;
    if(usingMouse){ tx=px; ty=py; sec=hit(px,py); }
    else{
      /* modo scroll: la luz desciende por la sección negra más visible */
      sec=secs.map(s=>[s,s.getBoundingClientRect()]).filter(([,r])=>r.bottom>innerHeight*.2&&r.top<innerHeight*.8)
              .sort((a,b)=>Math.abs((a[1].top+a[1].bottom)/2-innerHeight/2)-Math.abs((b[1].top+b[1].bottom)/2-innerHeight/2))[0]?.[0];
      if(sec){const r=sec.getBoundingClientRect();
        const p=Math.min(1,Math.max(0,(innerHeight*.5-r.top)/r.height));
        tx=r.left+r.width*(.5+.28*Math.sin(t/1400));
        ty=r.top+r.height*(.08+.84*p);}
    }
    if(tx!==undefined){x+=(tx-x)*.12;y+=(ty-y)*.12;}
    lens.style.transform=`translate3d(${x}px,${y}px,0)`;
    lens.classList.toggle('on',!!sec);
    secs.forEach(s=>{
      const r=s.getBoundingClientRect();
      if(r.bottom<0||r.top>innerHeight) return;
      s.style.setProperty('--mx',(x-r.left)+'px');
      s.style.setProperty('--my',(s===sec?(y-r.top):-600)+'px');
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* ---------- Formulario de cotización ----------
   Sin servidor: arma el mensaje y abre el correo o WhatsApp del cliente.
   Para recibirlo directo en una bandeja, conectar un servicio (Formspree, Netlify Forms, etc.). */
(()=>{
  const form=document.getElementById('quote'); if(!form) return;
  const MAIL='limitmodular@gmail.com', WA='56932164951', msg=document.getElementById('formMsg');
  const val=id=>document.getElementById(id).value.trim();
  const radio=n=>form.querySelector(`input[name="${n}"]:checked`)?.value||'';
  let via='mail';
  form.querySelectorAll('button[data-via]').forEach(b=>b.addEventListener('click',()=>{via=b.dataset.via}));
  form.addEventListener('submit',e=>{
    e.preventDefault();
    let bad=null;
    form.querySelectorAll('[required]').forEach(el=>{
      const ok=el.type==='email'?/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim()):!!el.value.trim();
      el.closest('.field').classList.toggle('err',!ok);
      if(!ok&&!bad) bad=el;
    });
    if(bad){bad.focus();msg.hidden=false;msg.className='legal bad';msg.textContent='Revise los campos marcados en rojo.';return;}
    const lines=[
      'Solicitud de cotización — sitio web Limit Modular','',
      'Nombre: '+val('n'), val('e')&&('Empresa: '+val('e')),
      'Correo: '+val('m'), val('t')&&('Teléfono: '+val('t')),
      'Tipo de proyecto: '+radio('tp'), 'Modalidad: '+radio('md'),
      'Solución: '+val('s'), 'Comuna o destino: '+val('c'),
      val('q')&&('Medidas o cantidad: '+val('q')),
      val('x')&&('','Detalle: '+val('x'))
    ].filter(l=>l!==''&&l!==false).join('\n');
    const url=via==='wa'
      ?`https://wa.me/${WA}?text=${encodeURIComponent(lines)}`
      :`mailto:${MAIL}?subject=${encodeURIComponent('Cotización: '+val('s')+' — '+val('n'))}&body=${encodeURIComponent(lines)}`;
    window.open(url,via==='wa'?'_blank':'_self');
    msg.hidden=false;msg.className='legal ok';
    msg.textContent=via==='wa'?'Se abrió WhatsApp con su solicitud. Solo falta presionar enviar.':'Se abrió su correo con la solicitud. Solo falta presionar enviar.';
  });
})();
