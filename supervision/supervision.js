/* ================= ROL 3 · SUPERVISIÓN DE EQUIPOS ================= */
(() => {
  const { HOY, fechaLarga, horaDe, hhmm, hhmmss, dosDig, aviso, irA, registrarFormulario } = App;

  const INICIO_PISTA = 8, FIN_PISTA = 18;            // la pista va de 8:00 a 18:00
  const aMin = h => { const [a,b] = h.split(':').map(Number); return a*60+b; };
  const pct  = min => ((min - INICIO_PISTA*60) / ((FIN_PISTA-INICIO_PISTA)*60) * 100);

  const equipo = [
    { nombre:'Ana Ruiz',      color:'#D6409F', modo:'oficina', entrada:'09:02', salida:null },
    { nombre:'Paola Méndez',  color:'#6C3BDB', modo:'remoto',  entrada:'08:55', salida:null },
    { nombre:'Jorge Salinas', color:'#B06E00', modo:'retardo', entrada:'10:20', salida:null, nota:'Retardo de 1:20' },
    { nombre:'Sofía Ibarra',  color:'#2563EB', modo:'oficina', entrada:'09:00', salida:'17:58' },
    { nombre:'Marcos Lira',   color:'#2E8A5B', modo:'remoto',  entrada:'09:10', salida:null },
    { nombre:'Daniel Cruz',   color:'#5B5B66', modo:null, ausente:'De vacaciones hasta el 15' }
  ];

  const estado = {
    rango:'dia', periodo:'q1',
    autorizaciones:[
      { id:1, quien:'Ana Ruiz', tipo:'Vacaciones', detalle:'22 al 26 dic · 5 días · le quedan 8', acciones:['Rechazar','Autorizar'], resuelto:null },
      { id:2, quien:'Paola Méndez', tipo:'Permiso', detalle:'Lun 14, 9:00–11:00 · cita médica', acciones:['Rechazar','Autorizar'], resuelto:null },
      { id:3, quien:'Jorge Salinas', tipo:'Incidencia', detalle:'Olvidó registrar salida el miércoles', acciones:['Pedir ajuste','Autorizar'], resuelto:null }
    ],
    // reloj propio del supervisor
    modo:'oficina', fase:'fuera', inicio:null, trabajadoMs:0, pausaDesde:null, pausaMs:0,
    miSemanaBase: 31*3600000 + 20*60000
  };

  /* ---------- Mi equipo ---------- */
  const RANGOS = {
    dia:    { sub:'hoy', horas:'Horas de la semana', titulo:'Jornada de hoy' },
    semana: { sub:'esta semana', horas:'Horas de la semana', titulo:'Jornada de hoy' },
    mes:    { sub:'este mes', horas:'Horas del mes', titulo:'Jornada de hoy' }
  };

  function pintarEquipo(){
    const presentes = equipo.filter(p => !p.ausente).length;
    const retardos  = equipo.filter(p => p.modo === 'retardo').length;
    $('#sup-sub').textContent = fechaLarga(HOY)+' · '+equipo.length+' personas';
    $('#sup-presentes').textContent = presentes+' de '+equipo.length;
    $('#sup-presentesPie').textContent = equipo.length - presentes === 0
      ? 'Nadie ausente' : (equipo.length - presentes)+' ausente'+(equipo.length-presentes===1?'':'s');
    $('#sup-retardos').textContent = retardos;
    $('#sup-retardosPie').textContent = retardos ? equipo.filter(p=>p.modo==='retardo').map(p=>p.nombre.split(' ')[0]).join(', ') : 'Todos a tiempo';
    $('#sup-retardosPie').className = 'pie' + (retardos ? ' alerta' : ' sube');

    const h = { dia:'186 h', semana:'186 h', mes:'742 h' }[estado.rango];
    const de = { dia:'de 240', semana:'de 240', mes:'de 960' }[estado.rango];
    $('#sup-horasRotulo').textContent = RANGOS[estado.rango].horas;
    $('#sup-horas').innerHTML = h+' <small>'+de+'</small>';
    $('#sup-horasPie').textContent = estado.rango === 'mes' ? '77 % de lo planeado' : '78 % de lo planeado';
    $('#sup-tituloGantt').textContent = RANGOS[estado.rango].titulo;

    pintarGantt();
  }

  function pintarGantt(){
    const ahora = new Date();
    const minReal = ahora.getHours()*60 + ahora.getMinutes();
    // Fuera del horario laboral la jornada ya terminó: se dibuja completa.
    const dentro = minReal >= INICIO_PISTA*60 && minReal <= FIN_PISTA*60;
    const minAhora = dentro ? minReal : FIN_PISTA*60;
    $('#sup-gantt').innerHTML = equipo.map(p => {
      if(p.ausente){
        return '<div class="gantt-fila"><span class="quien"><i style="background:'+p.color+'"></i><span>'+p.nombre+'</span></span>'+
               '<span class="nota">'+p.ausente+'</span></div>';
      }
      const ini = aMin(p.entrada);
      const fin = p.salida ? aMin(p.salida) : minAhora;
      const izq = Math.max(0, pct(ini));
      const anc = Math.max(1.5, pct(Math.max(fin, ini + 15)) - pct(ini));
      return '<div class="gantt-fila"><span class="quien"><i style="background:'+p.color+'"></i><span>'+p.nombre+'</span></span>'+
             '<span class="pista"><i class="'+p.modo+'" style="left:'+izq.toFixed(2)+'%;width:'+anc.toFixed(2)+'%"></i></span></div>';
    }).join('');
  }

  $$('[data-rango]').forEach(b => b.addEventListener('click', () => {
    estado.rango = b.dataset.rango;
    $$('[data-rango]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    pintarEquipo();
  }));

  /* ---------- Autorizaciones ---------- */
  function pintarAuth(){
    const pend = estado.autorizaciones.filter(a => !a.resuelto);
    const badge = $('#supBadge');
    if(badge){ badge.textContent = pend.length; badge.hidden = pend.length === 0; }
    $('#sup-pendientesSub').textContent = pend.length
      ? pend.length+' solicitud'+(pend.length===1?'':'es')+' esperando tu decisión.'
      : 'No tienes nada pendiente por autorizar.';

    $('#sup-listaAuth').innerHTML = estado.autorizaciones.map(a => {
      const der = a.resuelto
        ? '<span class="resuelto '+(a.resuelto==='Autorizada'?'si':'no')+'">'+a.resuelto+'</span>'
        : '<span class="auth-botones">'+
            '<button type="button" class="btn-chico" data-auth="'+a.id+'|'+a.acciones[0]+'">'+a.acciones[0]+'</button>'+
            '<button type="button" class="btn-chico btn-si" data-auth="'+a.id+'|'+a.acciones[1]+'">'+a.acciones[1]+'</button>'+
          '</span>';
      return '<article class="tarjeta auth-item"><div><h3>'+a.quien+' · '+a.tipo+'</h3><p>'+a.detalle+'</p></div>'+der+'</article>';
    }).join('');
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-auth]');
    if(!b) return;
    const [id, accion] = b.dataset.auth.split('|');
    const a = estado.autorizaciones.find(x => x.id === Number(id));
    if(!a) return;
    a.resuelto = accion === 'Autorizar' ? 'Autorizada' : accion === 'Rechazar' ? 'Rechazada' : 'Ajuste pedido';
    pintarAuth(); pintarRep();
    aviso(a.quien + ' · ' + a.resuelto.toLowerCase());
  });

  /* ---------- Mi reloj del supervisor ---------- */
  const FASES = {
    fuera:      { texto:'Fuera de jornada', btn:'Registrar entrada',  clase:'btn-entrada' },
    trabajando: { texto:'En jornada',       btn:'Registrar salida',   clase:'btn-salida'  },
    pausa:      { texto:'En pausa',         btn:'Registrar salida',   clase:'btn-salida'  },
    terminada:  { texto:'Jornada cerrada',  btn:'Jornada registrada', clase:'btn-entrada' }
  };
  const msTrab = () => estado.fase==='trabajando' ? estado.trabajadoMs + (Date.now()-estado.inicio) : estado.trabajadoMs;

  function pintarReloj(){
    const f = FASES[estado.fase];
    $('#sup-tarjetaReloj').dataset.estado = estado.fase;
    $('#sup-estadoChip').textContent = f.texto + (estado.fase==='trabajando'||estado.fase==='pausa' ? ' · '+(estado.modo==='oficina'?'En oficina':'Remoto') : '');
    const p = $('#sup-btnPrincipal');
    p.textContent = f.btn; p.className = 'btn '+f.clase; p.disabled = estado.fase==='terminada';
    const pa = $('#sup-btnPausa');
    pa.hidden = estado.fase==='fuera' || estado.fase==='terminada';
    pa.textContent = estado.fase==='pausa' ? 'Reanudar jornada' : 'Tomar pausa';
    $$('[data-sup-modo]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.supModo===estado.modo));
      b.disabled = estado.fase!=='fuera';
    });
    $('#sup-contador').hidden = estado.fase==='fuera';
    $('#sup-trabajado').textContent = hhmmss(msTrab());
    $('#sup-nota').textContent = estado.fase==='terminada'
      ? 'Jornada cerrada y enviada al servidor · total '+hhmm(estado.trabajadoMs)+' h'
      : 'Hora verificada por el servidor · tu horario: 9:00–18:00';
    $('#sup-miSemana').textContent = hhmm(estado.miSemanaBase + msTrab())+' h de 40';
  }

  $('#sup-btnPrincipal').addEventListener('click', () => {
    if(estado.fase==='fuera'){
      estado.fase='trabajando'; estado.inicio=Date.now();
      aviso('Entrada registrada a las '+horaDe(new Date()));
    } else {
      if(estado.fase==='trabajando') estado.trabajadoMs += Date.now()-estado.inicio;
      if(estado.fase==='pausa') estado.pausaMs += Date.now()-estado.pausaDesde;
      estado.fase='terminada'; estado.inicio=null; estado.pausaDesde=null;
      aviso('Jornada cerrada · '+hhmm(estado.trabajadoMs)+' h trabajadas');
    }
    pintarReloj();
  });

  $('#sup-btnPausa').addEventListener('click', () => {
    if(estado.fase==='trabajando'){
      estado.trabajadoMs += Date.now()-estado.inicio; estado.inicio=null;
      estado.fase='pausa'; estado.pausaDesde=Date.now(); aviso('Pausa iniciada · el reloj se detuvo');
    } else if(estado.fase==='pausa'){
      estado.pausaMs += Date.now()-estado.pausaDesde; estado.pausaDesde=null;
      estado.fase='trabajando'; estado.inicio=Date.now(); aviso('Jornada reanudada');
    }
    pintarReloj();
  });

  $$('[data-sup-modo]').forEach(b => b.addEventListener('click', () => {
    if(estado.fase!=='fuera') return;
    estado.modo = b.dataset.supModo; pintarReloj();
  }));

  /* ---------- Reportes ---------- */
  const REPORTE = {
    q1:[['Ana Ruiz',10,'82:10',0,0,'Lista'],['Paola Méndez',10,'79:45',1,0,'Lista'],['Jorge Salinas',9,'71:20',2,1,'Revisar'],
        ['Sofía Ibarra',10,'80:05',0,0,'Lista'],['Marcos Lira',10,'78:30',0,0,'Lista'],['Daniel Cruz',6,'48:00',0,4,'Vacaciones']],
    q2:[['Ana Ruiz',6,'48:20',0,0,'En curso'],['Paola Méndez',6,'47:10',0,0,'En curso'],['Jorge Salinas',6,'46:55',1,0,'En curso'],
        ['Sofía Ibarra',6,'48:00',0,0,'En curso'],['Marcos Lira',5,'39:30',0,1,'En curso'],['Daniel Cruz',0,'0:00',0,6,'Vacaciones']]
  };

  function pintarRep(){
    const filas = REPORTE[estado.periodo];
    const jornadas = filas.reduce((a,f) => a+f[1], 0);
    const horas = filas.reduce((a,f) => a + Number(f[2].split(':')[0]) + Number(f[2].split(':')[1])/60, 0);
    const pend = estado.autorizaciones.filter(a => !a.resuelto).length;
    $('#sup-repJornadas').textContent = jornadas;
    $('#sup-repHoras').textContent = Math.round(horas)+' h';
    $('#sup-repHorasPie').textContent = estado.periodo==='q1' ? 'Periodo cerrado el 15' : 'Periodo en curso';
    $('#sup-repPend').textContent = pend;
    $('#sup-repPendPie').textContent = pend ? 'Resuélvelas antes del cierre' : 'Nada pendiente';
    $('#sup-repPendPie').className = 'pie' + (pend ? ' alerta' : ' sube');
    $('#sup-tbodyRep').innerHTML = filas.map(f =>
      '<tr><td><b>'+f[0]+'</b></td><td class="num">'+f[1]+'</td><td class="num">'+f[2]+'</td>'+
      '<td class="num">'+f[3]+'</td><td class="num">'+f[4]+'</td>'+
      '<td><span class="pill" data-e="'+(f[5]==='Lista'?'autorizado':f[5]==='Revisar'?'rechazado':'pendiente')+'">'+f[5]+'</span></td></tr>').join('');
  }

  $$('[data-periodo]').forEach(b => b.addEventListener('click', () => {
    estado.periodo = b.dataset.periodo;
    $$('[data-periodo]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    pintarRep();
  }));

  $('#sup-btnListo').addEventListener('click', () => {
    const pend = estado.autorizaciones.filter(a => !a.resuelto).length;
    if(pend){ aviso('Te faltan '+pend+' autorización'+(pend===1?'':'es')+' por resolver'); irA('autorizaciones'); return; }
    aviso('Periodo marcado como revisado · Administración puede cerrar');
  });

  document.addEventListener('click', e => {
    const x = e.target.closest('[data-exportar]');
    if(x) aviso('Exportación simulada · equipo-diseno.'+x.dataset.exportar);
  });

  /* ---------- registro ---------- */
  let reloj = null;
  App.registrar('supervision', {
    alEntrar(){
      $('#sup-fecha').textContent = fechaLarga(HOY);
      pintarEquipo(); pintarAuth(); pintarReloj(); pintarRep();
      if(!reloj) reloj = setInterval(() => {
        const a = new Date();
        $('#sup-horaHM').textContent = dosDig(a.getHours())+':'+dosDig(a.getMinutes());
        $('#sup-horaS').textContent  = dosDig(a.getSeconds());
        if(estado.fase!=='fuera') $('#sup-trabajado').textContent = hhmmss(msTrab());
        $('#sup-miSemana').textContent = hhmm(estado.miSemanaBase + msTrab())+' h de 40';
        pintarGantt();
      }, 1000);
    }
  });
})();
