/* ================= ROL 4 · COLABORADOR ================= */
(() => {
  const { HOY, MESES, DIAS, capital, dosDig, horaDe, fechaCorta, fechaLarga, esFinde,
          aISO, deISO, hhmm, hhmmss, diasHabiles, lunesDe, aviso, irA, registrarFormulario } = App;
  const JORNADA_SEMANAL = 40;
  const hoyISO = aISO(HOY);

  const base = () => ({
    modo:'oficina', estado:'fuera', inicioJornada:null, trabajadoMs:0,
    pausaDesde:null, pausaMs:0, eventos:[], diasVacaciones:8, filtro:'todas',
    solicitudes:[
      { id:1, tipo:'vacaciones', titulo:'Vacaciones', detalle:'22 – 25 dic · 4 días hábiles', dias:4, estado:'pendiente', con:'Luis Mendoza', fecha:'Enviada el 2 dic' },
      { id:2, tipo:'permiso', titulo:'Permiso por horas', detalle:'28 nov · 09:00 a 12:00', dias:0, estado:'autorizado', con:'Luis Mendoza', fecha:'Autorizada el 26 nov' },
      { id:3, tipo:'incidencia', titulo:'Olvidé registrar salida', detalle:'19 nov · salida ajustada a 18:10', dias:0, estado:'autorizado', con:'Luis Mendoza', fecha:'Resuelta el 20 nov' }
    ]
  });
  let state = base(), proximoId = 4, reloj = null;

  /* ---------- historial de ejemplo ---------- */
  const historial = (() => {
    const filas=[], cur=new Date(HOY); cur.setDate(cur.getDate()-1);
    const muestra=[['09:02','18:06','0:45','oficina'],['08:58','18:12','1:00','oficina'],['09:10','17:55','0:40','remoto'],
                   ['09:00','18:03','0:50','oficina'],['08:55','18:00','0:45','remoto'],['09:05','18:20','1:00','oficina'],
                   ['09:01','17:58','0:45','oficina'],['09:12','18:08','0:55','remoto'],['08:57','18:02','0:45','oficina'],
                   ['09:03','18:05','0:50','oficina']];
    let i=0;
    while(filas.length<10){
      if(!esFinde(cur)){
        const m=muestra[i++ % muestra.length];
        const e=m[0].split(':').map(Number), s=m[1].split(':').map(Number), p=m[2].split(':').map(Number);
        const brutoMin=(s[0]*60+s[1])-(e[0]*60+e[1]);
        filas.push({ fecha:new Date(cur), entrada:m[0], salida:m[1], pausas:m[2], modo:m[3], totalMs:(brutoMin-(p[0]*60+p[1]))*60000 });
      }
      cur.setDate(cur.getDate()-1);
    }
    return filas;
  })();

  /* ---------- reloj ---------- */
  const msTrabajados = () => state.estado==='trabajando' ? state.trabajadoMs + (Date.now()-state.inicioJornada) : state.trabajadoMs;

  const ESTADOS = {
    fuera:      { texto:'Fuera de jornada', principal:'Registrar entrada',  clase:'btn-entrada' },
    trabajando: { texto:'En jornada',       principal:'Registrar salida',   clase:'btn-salida'  },
    pausa:      { texto:'En pausa',         principal:'Registrar salida',   clase:'btn-salida'  },
    terminada:  { texto:'Jornada cerrada',  principal:'Jornada registrada', clase:'btn-entrada' }
  };

  function tick(){
    const ahora = new Date();
    $('#horaHM').textContent = dosDig(ahora.getHours())+':'+dosDig(ahora.getMinutes());
    $('#horaS').textContent  = dosDig(ahora.getSeconds());
    if(state.estado!=='fuera') $('#trabajado').textContent = hhmmss(msTrabajados());
    pintarSemana();
    if(state.estado==='trabajando') pintarHistorial();
  }

  function pintarReloj(){
    const cfg = ESTADOS[state.estado];
    $('#tarjetaReloj').dataset.estado = state.estado;
    $('#estadoChip').textContent = cfg.texto + (state.estado==='trabajando'||state.estado==='pausa' ? ' · '+(state.modo==='oficina'?'En oficina':'Remoto') : '');

    const principal = $('#btnPrincipal');
    principal.textContent = cfg.principal;
    principal.className = 'btn '+cfg.clase;
    principal.disabled = state.estado==='terminada';

    const pausa = $('#btnPausa');
    pausa.hidden = (state.estado==='fuera' || state.estado==='terminada');
    pausa.textContent = state.estado==='pausa' ? 'Reanudar jornada' : 'Tomar pausa';

    $$('.seg button[data-modo]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.modo===state.modo));
      b.disabled = state.estado!=='fuera';
    });

    $('#contador').hidden = state.estado==='fuera';
    $('#trabajado').textContent = hhmmss(msTrabajados());
    $('#notaReloj').textContent = state.estado==='terminada'
      ? 'Jornada cerrada y enviada al servidor · total '+hhmm(state.trabajadoMs)+' h'
      : 'Hora verificada por el servidor · tu horario: 9:00–18:00';

    pintarTimeline();
  }

  const registrarEvento = (tipo, etiqueta, nota) => state.eventos.push({ tipo, etiqueta, nota, hora:new Date() });

  function pintarTimeline(){
    $('#timeline').innerHTML = state.eventos.length
      ? state.eventos.map(ev => '<div class="ev" data-tipo="'+ev.tipo+'"><i></i><span><b>'+ev.etiqueta+'</b>'+(ev.nota?'<small>'+ev.nota+'</small>':'')+'</span><time class="num">'+horaDe(ev.hora)+'</time></div>').join('')
      : '<p style="margin:0;font-size:12.5px;color:var(--gris)">Aún no registras nada hoy. Tu primer registro aparece aquí.</p>';
  }

  $('#btnPrincipal').addEventListener('click', () => {
    if(state.estado==='fuera'){
      state.estado='trabajando'; state.inicioJornada=Date.now();
      registrarEvento('entrada','Entrada registrada', (state.modo==='oficina'?'En oficina':'Remoto')+' · hora del servidor');
      aviso('Entrada registrada a las '+horaDe(new Date()));
    } else if(state.estado==='trabajando' || state.estado==='pausa'){
      if(state.estado==='trabajando') state.trabajadoMs += Date.now()-state.inicioJornada;
      if(state.estado==='pausa') state.pausaMs += Date.now()-state.pausaDesde;
      state.estado='terminada'; state.inicioJornada=null; state.pausaDesde=null;
      registrarEvento('salida','Salida registrada','Total del día: '+hhmm(state.trabajadoMs)+' h');
      aviso('Jornada cerrada · '+hhmm(state.trabajadoMs)+' h trabajadas');
    }
    pintarReloj(); pintarSemana(); pintarHistorial();
  });

  $('#btnPausa').addEventListener('click', () => {
    if(state.estado==='trabajando'){
      state.trabajadoMs += Date.now()-state.inicioJornada; state.inicioJornada=null;
      state.estado='pausa'; state.pausaDesde=Date.now();
      registrarEvento('pausa','Pausa iniciada','El reloj se detiene');
      aviso('Pausa iniciada · el reloj se detuvo');
    } else if(state.estado==='pausa'){
      state.pausaMs += Date.now()-state.pausaDesde; state.pausaDesde=null;
      state.estado='trabajando'; state.inicioJornada=Date.now();
      registrarEvento('entrada','Jornada reanudada','Pausa acumulada: '+hhmm(state.pausaMs)+' h');
      aviso('Jornada reanudada');
    }
    pintarReloj(); pintarHistorial();
  });

  $$('.seg button[data-modo]').forEach(b => b.addEventListener('click', () => {
    if(state.estado!=='fuera') return;
    state.modo = b.dataset.modo; pintarReloj();
  }));

  /* ---------- semana e historial ---------- */
  const msSemanaPrevios = () => historial.filter(f => f.fecha >= lunesDe(HOY)).reduce((a,f) => a+f.totalMs, 0);

  function pintarSemana(){
    const total = msSemanaPrevios() + msTrabajados();
    $('#semanaTexto').textContent = hhmm(total)+' h de '+JORNADA_SEMANAL;
    $('#semanaBarra').style.width = Math.min(100, total/3600000/JORNADA_SEMANAL*100).toFixed(1)+'%';
    $('#hTotal').textContent = hhmm(total)+' h';
  }

  function pintarHistorial(){
    const filas = [];
    if(state.estado!=='fuera' && state.eventos.length){
      const abierta = state.estado!=='terminada';
      filas.push('<tr data-hoy="1"><td><b>Hoy</b> · '+fechaCorta(HOY)+'</td>'+
        '<td><span class="tag" data-m="'+state.modo+'">'+(state.modo==='oficina'?'En oficina':'Remoto')+'</span></td>'+
        '<td class="num">'+horaDe(state.eventos[0].hora)+'</td>'+
        '<td class="num">'+(abierta?'—':horaDe(state.eventos[state.eventos.length-1].hora))+'</td>'+
        '<td class="num">'+hhmm(state.pausaMs + (state.estado==='pausa'?Date.now()-state.pausaDesde:0))+'</td>'+
        '<td class="num"><b>'+hhmm(msTrabajados())+'</b>'+(abierta?' · en curso':'')+'</td></tr>');
    }
    historial.forEach(f => {
      const d = f.fecha;
      filas.push('<tr><td>'+capital(DIAS[d.getDay()])+' · '+fechaCorta(d)+'</td>'+
        '<td><span class="tag" data-m="'+f.modo+'">'+(f.modo==='oficina'?'En oficina':'Remoto')+'</span></td>'+
        '<td class="num">'+f.entrada+'</td><td class="num">'+f.salida+'</td><td class="num">'+f.pausas+'</td>'+
        '<td class="num"><b>'+hhmm(f.totalMs)+'</b></td></tr>');
    });
    $('#tbodyHistorial').innerHTML = filas.join('');
    $('#hPromedio').textContent = hhmm(historial.reduce((a,f)=>a+f.totalMs,0)/historial.length);
    $('#hRemoto').textContent = historial.filter(f=>f.modo==='remoto').length;
  }

  /* ---------- solicitudes ---------- */
  const ETIQUETA = { pendiente:'Con Luis', autorizado:'Autorizado', rechazado:'No autorizado', cancelado:'Cancelada' };

  function pintarSolicitudes(){
    const pendientes = state.solicitudes.filter(s=>s.estado==='pendiente');
    const badge = $('#navBadge');
    if(badge){ badge.textContent = pendientes.length; badge.hidden = pendientes.length===0; }

    const enTramite = pendientes.filter(s=>s.tipo==='vacaciones').reduce((a,s)=>a+s.dias,0);
    const quedan = 'Te quedan '+(state.diasVacaciones-enTramite)+' días';
    $('#saldoTotal').textContent   = state.diasVacaciones;
    $('#saldoTramite').textContent = enTramite;
    $('#saldoLibre').textContent   = state.diasVacaciones - enTramite;
    $('#saldoLinea').textContent = quedan;
    $('#saldoMenu').textContent  = quedan;

    const mini = state.solicitudes.slice(0,2);
    $('#miniSolicitudes').innerHTML = mini.length
      ? mini.map(s=>'<div class="fila"><span>'+s.titulo+'</span><span class="pill" data-e="'+s.estado+'">'+ETIQUETA[s.estado]+'</span></div>').join('')
      : '<p class="vacio">No tienes solicitudes abiertas.</p>';

    const visibles = state.solicitudes.filter(s =>
      state.filtro==='todas' ? true :
      state.filtro==='pendiente' ? s.estado==='pendiente' : s.estado!=='pendiente');

    $('#listaSolicitudes').innerHTML = visibles.length ? visibles.map(s =>
      '<article class="tarjeta sol" data-id="'+s.id+'">'+
        '<div><h3>'+s.titulo+'</h3><p>'+s.detalle+'<br>'+s.fecha+' · '+(s.estado==='pendiente'?'La tiene '+s.con:'Revisó '+s.con)+'</p></div>'+
        '<div class="der"><span class="pill" data-e="'+s.estado+'">'+ETIQUETA[s.estado]+'</span>'+
        (s.estado==='pendiente' ? '<button type="button" class="link" data-cancelar="'+s.id+'">Cancelar</button>' : '')+
        '</div></article>').join('')
      : '<div class="tarjeta vacio-caja">No hay solicitudes con este filtro.</div>';
  }

  $$('.filtros button[data-filtro]').forEach(b => b.addEventListener('click', () => {
    state.filtro = b.dataset.filtro;
    $$('.filtros button[data-filtro]').forEach(x => x.setAttribute('aria-pressed', String(x===b)));
    pintarSolicitudes();
  }));

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-cancelar]');
    if(btn){
      btn.parentElement.innerHTML = '<span class="confirm">¿Cancelarla? <button type="button" data-si="'+btn.dataset.cancelar+'">Sí</button><button type="button" class="no" data-no="1">No</button></span>';
      return;
    }
    const si = e.target.closest('[data-si]');
    if(si){
      const s = state.solicitudes.find(x=>x.id===Number(si.dataset.si));
      if(s){ s.estado='cancelado'; s.fecha='Cancelada el '+fechaCorta(new Date()); }
      pintarSolicitudes(); aviso('Solicitud cancelada');
      return;
    }
    if(e.target.closest('[data-no]')) pintarSolicitudes();
  });

  /* ---------- formularios ---------- */
  function nuevaSolicitud(nueva){
    state.solicitudes.unshift(Object.assign({ id:proximoId++, estado:'pendiente', con:'Luis Mendoza',
      fecha:'Enviada hoy, '+horaDe(new Date()) }, nueva));
    pintarSolicitudes();
    aviso(nueva.titulo+' enviada · la tiene Luis Mendoza');
    irA('solicitudes');
  }

  registrarFormulario('vacaciones', {
    titulo:'Pedir vacaciones', sub:'Tu supervisor Luis Mendoza la recibe al enviarla.', cta:'Enviar solicitud',
    campos:()=>'<div class="dos">'+
      '<div class="campo"><label for="f_desde">Desde</label><input type="date" id="f_desde" name="desde" min="'+hoyISO+'" value="'+hoyISO+'"></div>'+
      '<div class="campo"><label for="f_hasta">Hasta</label><input type="date" id="f_hasta" name="hasta" min="'+hoyISO+'" value="'+hoyISO+'"></div></div>'+
      '<div class="campo"><label for="f_nota">Nota para tu supervisor (opcional)</label><textarea id="f_nota" name="nota" placeholder="Ej. Viaje familiar, dejo pendientes cubiertos con Marta."></textarea></div>'+
      '<p class="aviso" id="f_calculo">Selecciona las fechas para ver cuántos días hábiles usas.</p>',
    init(){
      const recalcular = () => {
        const d=$('#f_desde').value, h=$('#f_hasta').value, caja=$('#f_calculo');
        if(!d||!h||deISO(h)<deISO(d)){ caja.innerHTML='Selecciona las fechas para ver cuántos días hábiles usas.'; return; }
        const n = diasHabiles(deISO(d), deISO(h)), libres = Number($('#saldoLibre').textContent);
        caja.innerHTML = '<b>'+n+' día'+(n===1?'':'s')+' hábil'+(n===1?'':'es')+'</b> · te quedarían '+(libres-n)+' de '+libres+' disponibles.';
      };
      $('#f_desde').addEventListener('change', e => { $('#f_hasta').min = e.target.value; if($('#f_hasta').value < e.target.value) $('#f_hasta').value = e.target.value; recalcular(); });
      $('#f_hasta').addEventListener('change', recalcular);
      recalcular();
    },
    validar(d){
      if(!d.desde || !d.hasta) return 'Elige la fecha de inicio y la de fin.';
      if(deISO(d.hasta) < deISO(d.desde)) return 'La fecha final no puede ser antes de la inicial.';
      const n = diasHabiles(deISO(d.desde), deISO(d.hasta)), libres = Number($('#saldoLibre').textContent);
      if(n===0) return 'El rango que elegiste no tiene días hábiles.';
      if(n>libres) return 'Pides '+n+' días y sólo tienes '+libres+' disponibles. Ajusta las fechas o habla con tu supervisor.';
      return null;
    },
    aceptar(d){
      const desde=deISO(d.desde), hasta=deISO(d.hasta), n=diasHabiles(desde,hasta);
      nuevaSolicitud({ tipo:'vacaciones', titulo:'Vacaciones', dias:n,
        detalle: fechaCorta(desde)+' – '+fechaCorta(hasta)+' · '+n+' día'+(n===1?'':'s')+' hábil'+(n===1?'':'es')+(d.nota?' · '+d.nota:'') });
    }
  });

  registrarFormulario('permiso', {
    titulo:'Pedir permiso', sub:'Por horas o por día completo. Lo autoriza Luis Mendoza.', cta:'Enviar solicitud',
    campos:()=>'<fieldset class="campo"><legend>Tipo de permiso</legend><div class="radios">'+
      '<label><input type="radio" name="tipo" value="horas" checked>Por horas</label>'+
      '<label><input type="radio" name="tipo" value="dia">Día completo</label></div></fieldset>'+
      '<div class="campo"><label for="f_fecha">Fecha</label><input type="date" id="f_fecha" name="fecha" min="'+hoyISO+'" value="'+hoyISO+'"></div>'+
      '<div class="dos" id="f_horas"><div class="campo"><label for="f_de">De</label><input type="time" id="f_de" name="de" value="09:00"></div>'+
      '<div class="campo"><label for="f_a">A</label><input type="time" id="f_a" name="a" value="12:00"></div></div>'+
      '<div class="campo"><label for="f_motivo">Motivo</label><textarea id="f_motivo" name="motivo" placeholder="Ej. Cita médica, trámite escolar."></textarea></div>',
    init(){
      const radios = $$('input[name="tipo"]');
      const sincronizar = () => {
        radios.forEach(r => r.closest('label').classList.toggle('on', r.checked));
        $('#f_horas').hidden = $('input[name="tipo"]:checked').value==='dia';
      };
      radios.forEach(r => r.addEventListener('change', sincronizar));
      sincronizar();
    },
    validar(d){
      if(!d.fecha) return 'Elige la fecha del permiso.';
      if(!d.motivo || d.motivo.trim().length<4) return 'Escribe el motivo del permiso.';
      if(d.tipo==='horas'){
        if(!d.de || !d.a) return 'Indica la hora de inicio y la de fin.';
        if(d.a <= d.de) return 'La hora final debe ser posterior a la inicial.';
      }
      return null;
    },
    aceptar(d){
      const f = deISO(d.fecha);
      nuevaSolicitud({ tipo:'permiso', titulo: d.tipo==='dia'?'Permiso de día completo':'Permiso por horas', dias:0,
        detalle: fechaCorta(f)+(d.tipo==='horas' ? ' · '+d.de+' a '+d.a : ' · todo el día')+' · '+d.motivo.trim() });
    }
  });

  registrarFormulario('incidencia', {
    titulo:'Reportar incidencia', sub:'', cta:'Enviar reporte',
    campos:()=>'<div class="campo"><label for="f_tipo">¿Qué pasó?</label><select id="f_tipo" name="tipo">'+
      '<option value="Olvidé registrar entrada">Olvidé registrar entrada</option>'+
      '<option value="Olvidé registrar salida">Olvidé registrar salida</option>'+
      '<option value="Falla del sistema">El sistema no me dejó registrar</option>'+
      '<option value="Retardo justificado">Retardo justificado</option>'+
      '<option value="Otro">Otro</option></select></div>'+
      '<div class="dos"><div class="campo"><label for="f_fecha">Día</label><input type="date" id="f_fecha" name="fecha" max="'+hoyISO+'" value="'+hoyISO+'"></div>'+
      '<div class="campo"><label for="f_hora">Hora correcta (opcional)</label><input type="time" id="f_hora" name="hora"></div></div>'+
      '<div class="campo"><label for="f_desc">Cuéntalo en una línea</label><textarea id="f_desc" name="desc" placeholder="Ej. Salí a las 18:10 pero el lector no marcó."></textarea></div>'+
      '<p class="aviso">Esto <b>no corrige el registro por sí solo</b>: tu supervisor revisa y aplica el ajuste.</p>',
    validar(d){
      if(!d.fecha) return 'Elige el día de la incidencia.';
      if(!d.desc || d.desc.trim().length<6) return 'Describe brevemente qué pasó.';
      return null;
    },
    aceptar(d){
      const f = deISO(d.fecha);
      nuevaSolicitud({ tipo:'incidencia', titulo:d.tipo, dias:0,
        detalle: fechaCorta(f)+(d.hora?' · hora correcta '+d.hora:'')+' · '+d.desc.trim() });
    }
  });

  /* ---------- menú Nueva solicitud ---------- */
  App.menu($('#btnNueva'), $('#menuNueva'));
  document.addEventListener('click', e => {
    if(e.target.closest('[data-modal]') && !$('#menuNueva').hidden){
      $('#menuNueva').hidden = true;
      $('#btnNueva').setAttribute('aria-expanded','false');
    }
  });

  /* ---------- registro ---------- */
  App.registrar('colaborador', {
    alEntrar(){
      $('#fechaHoy').textContent = fechaLarga(HOY);
      $('#saludoReloj').textContent = '¡Qué gusto verte, '+App.ROLES.colaborador.nombre.split(' ')[0]+'!';
      pintarReloj(); pintarSolicitudes(); pintarSemana(); pintarHistorial(); tick();
      if(!reloj) reloj = setInterval(tick, 1000);
    }
  });
})();
