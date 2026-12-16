/* ================= ROL 1 · ADMINISTRACIÓN DE BILLING ================= */
(() => {
  const { HOY, MESES_LARGOS, fechaLarga, aviso, irA, registrarFormulario } = App;

  const estado = {
    lugares:{ usados:24, total:30 },
    metodo:{ marca:'VISA', fin:'4821' },
    facturas:(() => {
      const f = [], base = new Date(HOY.getFullYear(), HOY.getMonth(), 1);
      for(let i=0, n=6; i<6; i++, n--){
        const d = new Date(base); d.setMonth(d.getMonth()-i);
        f.push({ folio:'HOR-'+App.dosDig(d.getMonth()+1)+App.dosDig(n), periodo:MESES_LARGOS[d.getMonth()],
                 anio:d.getFullYear(), monto:2160, estado: i===0 ? 'Timbrada' : 'Pagada' });
      }
      return f;
    })(),
    admins:[
      { id:1, nombre:'Mariana Ortiz', area:'Recursos Humanos', desde:'Desde marzo', color:'#2E8A5B' },
      { id:2, nombre:'Jorge Salinas', area:'Operaciones', desde:'Desde agosto', color:'#D6409F' }
    ]
  };
  let proximoId = 3;
  const pesos = n => '$'+n.toLocaleString('es-MX');

  /* ---------- pintado ---------- */
  function pintarPlan(){
    const { usados, total } = estado.lugares;
    $('#bil-lugares').textContent = usados+' de '+total;
    $('#bil-barraLugares').style.width = (usados/total*100).toFixed(1)+'%';
    $('#bil-fecha').textContent = fechaLarga(HOY);
    $$('.cargo .metodo').forEach(e => {
      e.innerHTML = '<span class="tarjeta-marca" aria-hidden="true">'+estado.metodo.marca+'</span>terminación '+estado.metodo.fin;
    });
  }

  function pintarFacturas(){
    $('#bil-miniFacturas').innerHTML = estado.facturas.slice(0,2).map(f =>
      '<div class="fila"><span>'+App.capital(f.periodo)+' · '+f.folio+'</span><span class="num" style="font-weight:600">'+pesos(f.monto)+'</span></div>').join('');

    $('#bil-tbodyFacturas').innerHTML = estado.facturas.map(f =>
      '<tr><td><b>'+f.folio+'</b></td>'+
      '<td>'+App.capital(f.periodo)+' '+f.anio+'</td>'+
      '<td class="num">'+pesos(f.monto)+'</td>'+
      '<td><span class="pill" data-e="'+(f.estado==='Pagada'?'autorizado':'pendiente')+'">'+f.estado+'</span></td>'+
      '<td><span class="descarga"><button type="button" data-baja="'+f.folio+'|PDF">PDF</button><em>·</em>'+
      '<button type="button" data-baja="'+f.folio+'|XML">XML</button></span></td></tr>').join('');
  }

  function pintarAdmins(){
    const n = estado.admins.length;
    $('#bil-conteoAdmins').textContent = n === 1 ? '1 persona administra la aplicación' : n+' personas administran la aplicación';
    $('#bil-listaAdmins').innerHTML = n ? estado.admins.map(a =>
      '<div class="fila-p" data-admin="'+a.id+'">'+
        '<span class="quien"><span class="punto" style="background:'+a.color+'"></span><span><b>'+a.nombre+'</b></span></span>'+
        '<span class="sec">'+a.area+'</span>'+
        '<span class="der"><span class="sec">'+a.desde+'</span> <button type="button" class="link" data-quitar="'+a.id+'">Quitar</button></span>'+
      '</div>').join('')
      : '<p class="sec" style="margin:8px 0 0">Nadie administra la app todavía. Delega en alguien para que pueda configurarla.</p>';
  }

  /* ---------- acciones ---------- */
  document.addEventListener('click', e => {
    const baja = e.target.closest('[data-baja]');
    if(baja){
      const [folio, tipo] = baja.dataset.baja.split('|');
      aviso('Descarga simulada · '+folio+'.'+tipo.toLowerCase());
      return;
    }
    const quitar = e.target.closest('[data-quitar]');
    if(quitar){
      quitar.parentElement.innerHTML = '<span class="confirm">¿Quitarle el acceso? <button type="button" data-quitar-si="'+quitar.dataset.quitar+'">Sí</button><button type="button" class="no" data-quitar-no="1">No</button></span>';
      return;
    }
    const si = e.target.closest('[data-quitar-si]');
    if(si){
      const a = estado.admins.find(x => x.id === Number(si.dataset.quitarSi));
      estado.admins = estado.admins.filter(x => x.id !== Number(si.dataset.quitarSi));
      pintarAdmins();
      if(a) aviso(a.nombre+' ya no administra la aplicación');
      return;
    }
    if(e.target.closest('[data-quitar-no]')) pintarAdmins();
  });

  /* ---------- formularios ---------- */
  registrarFormulario('delegar', {
    titulo:'Delegar a alguien', sub:'Podrá configurar la app, pero no verá el plan ni las facturas.', cta:'Delegar',
    campos:()=>'<div class="campo"><label for="f_nombre">Nombre completo</label><input type="text" id="f_nombre" name="nombre" placeholder="Ej. Paola Méndez"></div>'+
      '<div class="campo"><label for="f_correo">Correo de trabajo</label><input type="email" id="f_correo" name="correo" placeholder="nombre@empresa.mx"></div>'+
      '<div class="campo"><label for="f_area">Área</label><input type="text" id="f_area" name="area" placeholder="Ej. Recursos Humanos"></div>'+
      '<p class="aviso">Le llega una invitación por correo. Hasta que la acepte, <b>no tiene acceso</b>.</p>',
    validar(d){
      if(!d.nombre || d.nombre.trim().length < 3) return 'Escribe el nombre completo de la persona.';
      if(!/^[^\s@]+@[^\s@]+$/.test(d.correo||'')) return 'Escribe un correo con arroba, por ejemplo paola@empresa.mx.';
      if(!d.area || d.area.trim().length < 2) return 'Indica a qué área pertenece.';
      if(estado.admins.some(a => a.nombre.toLowerCase() === d.nombre.trim().toLowerCase())) return 'Esa persona ya administra la aplicación.';
      return null;
    },
    aceptar(d){
      const paleta = ['#6C3BDB','#2E8A5B','#D6409F','#2563EB','#B06E00'];
      estado.admins.push({ id:proximoId++, nombre:d.nombre.trim(), area:d.area.trim(),
        desde:'Invitación enviada hoy', color:paleta[estado.admins.length % paleta.length] });
      pintarAdmins(); irA('admins');
      aviso('Invitación enviada a '+d.correo);
    }
  });

  registrarFormulario('metodo', {
    titulo:'Cambiar método de pago', sub:'El cargo del 1 de enero se hará con el método que dejes aquí.', cta:'Guardar método',
    campos:()=>'<div class="campo"><label for="f_num">Número de tarjeta</label><input type="text" id="f_num" name="num" inputmode="numeric" autocomplete="off" placeholder="4242 4242 4242 4242" maxlength="19"></div>'+
      '<div class="dos"><div class="campo"><label for="f_venc">Vencimiento</label><input type="text" id="f_venc" name="venc" inputmode="numeric" autocomplete="off" placeholder="MM/AA" maxlength="5"></div>'+
      '<div class="campo"><label for="f_titular">Titular</label><input type="text" id="f_titular" name="titular" autocomplete="off" placeholder="Como aparece en la tarjeta"></div></div>'+
      '<p class="aviso">Prototipo sin pasarela de pago: <b>nada de lo que escribas se envía ni se guarda</b>. Sólo cambia la terminación que se muestra en pantalla.</p>',
    init(){
      const num = $('#f_num');
      num.addEventListener('input', () => {
        const d = num.value.replace(/\D/g,'').slice(0,16);
        num.value = d.replace(/(.{4})/g,'$1 ').trim();
      });
      const v = $('#f_venc');
      v.addEventListener('input', () => {
        const d = v.value.replace(/\D/g,'').slice(0,4);
        v.value = d.length > 2 ? d.slice(0,2)+'/'+d.slice(2) : d;
      });
    },
    validar(d){
      const num = (d.num||'').replace(/\s/g,'');
      if(num.length < 15) return 'El número de tarjeta está incompleto.';
      if(!/^\d{2}\/\d{2}$/.test(d.venc||'')) return 'Escribe el vencimiento como MM/AA.';
      if(!d.titular || d.titular.trim().length < 3) return 'Escribe el nombre del titular.';
      return null;
    },
    aceptar(d){
      const num = d.num.replace(/\s/g,'');
      estado.metodo = { marca: num.startsWith('4') ? 'VISA' : 'TARJETA', fin: num.slice(-4) };
      pintarPlan();
      aviso('Método actualizado · terminación '+estado.metodo.fin);
    }
  });

  /* ---------- registro en el núcleo ---------- */
  App.registrar('billing', {
    alEntrar(){ pintarPlan(); pintarFacturas(); pintarAdmins(); }
  });
})();
