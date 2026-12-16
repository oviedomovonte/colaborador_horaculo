/* ================= ROL 2 · ADMINISTRACIÓN DE LA APLICACIÓN ================= */
(() => {
  const { HOY, aviso, irA, registrarFormulario, capital, fechaCorta } = App;

  const EQUIPOS = [
    { nombre:'Diseño',  jefe:'Luis Herrera',  color:'#2563EB', personas:6, asistencia:98, pendientes:0 },
    { nombre:'Ventas',  jefe:'Daniel Cruz',   color:'#D6409F', personas:9, asistencia:86, pendientes:2 },
    { nombre:'Soporte', jefe:'Paola Méndez',  color:'#2E8A5B', personas:9, asistencia:95, pendientes:0 }
  ];

  const NOMBRES = ['Ana Ruiz','Paola Méndez','Jorge Salinas','Sofía Ibarra','Marcos Lira','Daniel Cruz','Luis Herrera',
    'Elena Vargas','Rubén Tapia','Natalia Sosa','Iván Cortés','Camila Rojas','Héctor Pineda','Valeria Luna','Oscar Medina',
    'Fernanda Ríos','Tomás Aguilar','Lucía Bernal','Emilio Fuentes','Renata Cano','Diego Patiño','Mariana Gil','Andrés Solís','Paulina Ávila'];
  const HORARIOS = [
    { nombre:'General', detalle:'Lunes a viernes · 9:00–18:00', equipos:'Diseño, Ventas' },
    { nombre:'Soporte temprano', detalle:'Lunes a viernes · 7:00–16:00', equipos:'Soporte' },
    { nombre:'Media jornada', detalle:'Lunes a viernes · 9:00–13:00', equipos:'Sin asignar' }
  ];
  const POLITICAS = [
    { nombre:'Vacaciones', detalle:'12 días el primer año, +2 por año hasta el quinto' },
    { nombre:'Tolerancia de retardo', detalle:'10 minutos · después cuenta como retardo' },
    { nombre:'Permisos por horas', detalle:'Hasta 4 h al mes sin descuento' },
    { nombre:'Cierre de quincena', detalle:'Los días 15 y último de cada mes' }
  ];

  const personas = NOMBRES.map((n, i) => {
    const eq = i < 6 ? 'Diseño' : i < 15 ? 'Ventas' : 'Soporte';
    return { nombre:n, equipo:eq, horario: eq==='Soporte' ? 'Soporte temprano' : 'General',
      modalidad: i % 3 === 0 ? 'Remoto' : 'Oficina',
      estado: i === 5 ? 'Vacaciones' : i === 11 ? 'Permiso' : 'Activa' };
  });

  const estado = {
    rango:'semana', filtro:'Todos', busca:'', cerrada:false,
    solicitudes:[
      { id:1, quien:'Luis Herrera', tipo:'Vacaciones · supervisor', detalle:'4 al 8 ene · 5 días · su propio equipo queda sin supervisión', resuelto:null },
      { id:2, quien:'Jorge Salinas', tipo:'Ajuste de registro', detalle:'Pedido por Luis Herrera · salida del miércoles a las 18:10', resuelto:null }
    ]
  };

  const DATOS = {
    dia:    { sub:'Hoy · 24 personas', asistencia:'96%', delta:'+1 pt vs. ayer', horas:'182 h', deHoras:'de 192 h', retardos:1, retardoNota:'1 en Ventas', ausencias:3, ausenciaNota:'2 vacaciones · 1 permiso' },
    semana: { sub:'Semana del 7 al 11 de diciembre · 24 personas', asistencia:'94%', delta:'+2 pts vs. anterior', horas:'912 h', deHoras:'de 960 h', retardos:7, retardoNota:'3 en Ventas', ausencias:4, ausenciaNota:'2 vacaciones · 2 permisos' },
    mes:    { sub:'Diciembre · 24 personas', asistencia:'93%', delta:'−1 pt vs. noviembre', horas:'3,480 h', deHoras:'de 3,840 h', retardos:26, retardoNota:'11 en Ventas', ausencias:18, ausenciaNota:'11 vacaciones · 7 permisos' }
  };
  const BARRAS = {
    dia:    [['Hoy',96,4]],
    semana: [['Lun',96,4],['Mar',94,6],['Mié',88,12],['Jue',95,5],['Hoy',92,8]],
    mes:    [['Sem 1',95,5],['Sem 2',92,8],['Sem 3',94,6],['Sem 4',90,10]]
  };

  /* ---------- Panorama ---------- */
  function pintarPanorama(){
    const d = DATOS[estado.rango];
    $('#adm-sub').textContent = d.sub;
    $('#adm-tiles').innerHTML =
      tile('Asistencia', d.asistencia, '', d.delta, d.delta.startsWith('+') ? 'sube' : 'alerta') +
      tile('Horas trabajadas', d.horas, d.deHoras, '', '') +
      tile('Retardos', d.retardos, '', d.retardoNota, d.retardos ? 'alerta' : 'sube') +
      tile('Ausencias', d.ausencias, '', d.ausenciaNota, '');

    const barras = BARRAS[estado.rango];
    $('#adm-barras').innerHTML = barras.map((b, i) =>
      '<div class="gcol"'+(i===barras.length-1?' data-hoy="1"':'')+'>'+
        '<span class="gpila"><i class="tarde" style="height:'+b[2]+'%"></i><i class="puntual" style="height:'+b[1]+'%"></i></span>'+
        '<span class="dia">'+b[0]+'</span></div>').join('');

    const oficina = 14, remoto = 7, ausentes = 3, total = oficina + remoto + ausentes;
    const circ = 2 * Math.PI * 15.9;
    const arco = (valor, desfase) => {
      const l = valor / total * circ;
      return { 'stroke-dasharray': l.toFixed(2)+' '+(circ-l).toFixed(2), 'stroke-dashoffset': (-desfase/total*circ).toFixed(2) };
    };
    const a1 = arco(oficina, 0), a2 = arco(remoto, oficina);
    Object.entries(a1).forEach(([k,v]) => $('#adm-arcoOficina').setAttribute(k, v));
    Object.entries(a2).forEach(([k,v]) => $('#adm-arcoRemoto').setAttribute(k, v));
    $('#adm-donaCentro').textContent = oficina + remoto;
    $('#adm-donaLista').innerHTML =
      '<span><i style="background:var(--violeta)"></i>'+oficina+' en oficina</span>'+
      '<span><i style="background:var(--lavanda)"></i>'+remoto+' en remoto</span>'+
      '<span><i style="background:var(--linea)"></i>'+ausentes+' ausentes</span>';

    $('#adm-tbodyEquipos').innerHTML = EQUIPOS.map(e =>
      '<tr><td><b>'+e.nombre+'</b></td><td>'+e.jefe+'</td><td class="num">'+e.personas+'</td>'+
      '<td class="num">'+e.asistencia+'%</td>'+
      '<td><span class="pill" data-e="'+(e.pendientes?'pendiente':'autorizado')+'">'+
      (e.pendientes ? e.pendientes+' solicitud'+(e.pendientes===1?'':'es') : 'Al día')+'</span></td></tr>').join('');
  }

  const tile = (rotulo, cifra, sufijo, pie, clase) =>
    '<div class="tarjeta tile"><span class="rotulo">'+rotulo+'</span>'+
    '<b class="cifra num">'+cifra+(sufijo?' <small>'+sufijo+'</small>':'')+'</b>'+
    (pie ? '<span class="pie '+clase+'">'+pie+'</span>' : '')+'</div>';

  $$('[data-adm-rango]').forEach(b => b.addEventListener('click', () => {
    estado.rango = b.dataset.admRango;
    $$('[data-adm-rango]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    pintarPanorama();
  }));

  /* ---------- Personas ---------- */
  function pintarPersonas(){
    const equipos = ['Todos', ...EQUIPOS.map(e => e.nombre)];
    $('#adm-filtrosEquipo').innerHTML = equipos.map(e =>
      '<button type="button" data-adm-eq="'+e+'" aria-pressed="'+(e===estado.filtro)+'">'+e+'</button>').join('');

    const vis = personas.filter(p =>
      (estado.filtro === 'Todos' || p.equipo === estado.filtro) &&
      p.nombre.toLowerCase().includes(estado.busca.toLowerCase()));

    $('#adm-conteoPersonas').textContent = personas.length+' personas activas · '+EQUIPOS.length+' equipos';
    $('#adm-tbodyPersonas').innerHTML = vis.length ? vis.map(p =>
      '<tr><td><b>'+p.nombre+'</b></td><td>'+p.equipo+'</td><td>'+p.horario+'</td>'+
      '<td><span class="tag" data-m="'+(p.modalidad==='Remoto'?'remoto':'oficina')+'">'+p.modalidad+'</span></td>'+
      '<td><span class="pill" data-e="'+(p.estado==='Activa'?'autorizado':'pendiente')+'">'+p.estado+'</span></td></tr>').join('')
      : '<tr><td colspan="5" style="color:var(--gris)">Nadie coincide con esa búsqueda.</td></tr>';
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-adm-eq]');
    if(b){ estado.filtro = b.dataset.admEq; pintarPersonas(); }
  });
  $('#adm-buscar').addEventListener('input', e => { estado.busca = e.target.value; pintarPersonas(); });

  /* ---------- Equipos ---------- */
  function pintarEquipos(){
    $('#adm-listaEquipos').innerHTML = EQUIPOS.map(e =>
      '<article class="tarjeta adm-equipo">'+
        '<div class="top"><div><h2>'+e.nombre+'</h2>'+
          '<span class="jefe"><i style="background:'+e.color+'"></i>'+e.jefe+'</span></div>'+
          '<span class="pill" data-e="'+(e.pendientes?'pendiente':'autorizado')+'">'+(e.pendientes?e.pendientes+' pend.':'Al día')+'</span></div>'+
        '<div class="datos">'+
          '<span>Personas<b class="num">'+e.personas+'</b></span>'+
        '</div></article>').join('');
  }

  /* ---------- Horarios y políticas ---------- */
  function pintarPoliticas(){
    $('#adm-listaHorarios').innerHTML = HORARIOS.map(h =>
      '<div class="fila-p"><span class="quien"><span><b>'+h.nombre+'</b></span></span>'+
      '<span class="sec">'+h.detalle+'</span><span class="sec">'+h.equipos+'</span></div>').join('');
    $('#adm-listaPoliticas').innerHTML = POLITICAS.map(p =>
      '<div class="fila-p"><span class="quien"><span><b>'+p.nombre+'</b></span></span>'+
      '<span class="sec">'+p.detalle+'</span></div>').join('');
  }

  /* ---------- Solicitudes escaladas ---------- */
  function pintarSolicitudes(){
    const pend = estado.solicitudes.filter(s => !s.resuelto);
    const badge = $('#admBadge');
    if(badge){ badge.textContent = pend.length; badge.hidden = pend.length === 0; }
    $('#adm-solSub').textContent = pend.length
      ? pend.length+' caso'+(pend.length===1?'':'s')+' que supervisión no puede resolver.'
      : 'No hay casos escalados.';
    $('#adm-listaSol').innerHTML = estado.solicitudes.map(s => {
      const der = s.resuelto
        ? '<span class="resuelto '+(s.resuelto==='Autorizada'?'si':'no')+'">'+s.resuelto+'</span>'
        : '<span class="auth-botones">'+
            '<button type="button" class="btn-chico" data-adm-sol="'+s.id+'|no">Rechazar</button>'+
            '<button type="button" class="btn-chico btn-si" data-adm-sol="'+s.id+'|si">Autorizar</button></span>';
      return '<article class="tarjeta auth-item"><div><h3>'+s.quien+' · '+s.tipo+'</h3><p>'+s.detalle+'</p></div>'+der+'</article>';
    }).join('');
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-adm-sol]');
    if(!b) return;
    const [id, acc] = b.dataset.admSol.split('|');
    const s = estado.solicitudes.find(x => x.id === Number(id));
    if(!s) return;
    s.resuelto = acc === 'si' ? 'Autorizada' : 'Rechazada';
    pintarSolicitudes(); pintarCierre();
    aviso(s.quien+' · '+s.resuelto.toLowerCase());
  });

  /* ---------- Reportes ---------- */
  function pintarReportes(){
    $('#adm-tilesRep').innerHTML =
      tile('Personas', 24, '', '3 equipos', '') +
      tile('Jornadas del periodo', 248, '', '1 al 15 de diciembre', '') +
      tile('Horas acumuladas', '1,964 h', 'de 2,112', '93 % de lo planeado', '');
    $('#adm-tbodyRep').innerHTML = [
      ['Diseño', 6, 61, '486:30', 2, 1],
      ['Ventas', 9, 94, '741:15', 11, 5],
      ['Soporte', 9, 93, '736:40', 3, 2]
    ].map(f => '<tr><td><b>'+f[0]+'</b></td><td class="num">'+f[1]+'</td><td class="num">'+f[2]+'</td>'+
      '<td class="num">'+f[3]+'</td><td class="num">'+f[4]+'</td><td class="num">'+f[5]+'</td></tr>').join('');
  }

  /* ---------- Cierre de quincena ---------- */
  function pintarCierre(){
    const pendSol = estado.solicitudes.filter(s => !s.resuelto).length;
    const items = [
      { ok: pendSol === 0, t:'Solicitudes escaladas resueltas', s: pendSol ? pendSol+' pendiente'+(pendSol===1?'':'s')+' en esta cuenta' : 'Nada pendiente', ir:'solicitudes' },
      { ok: true, t:'Equipos revisados por supervisión', s:'Diseño, Ventas y Soporte marcados como revisados' },
      { ok: true, t:'Registros sin huecos', s:'248 jornadas completas · 0 sin salida' },
      { ok: true, t:'Horarios y políticas vigentes', s:'Sin cambios desde el 1 de diciembre' }
    ];
    $('#adm-listaCierre').innerHTML = items.map(i =>
      '<div class="chk"><span class="marca '+(i.ok?'ok':'falta')+'">'+(i.ok?'✓':'!')+'</span>'+
      '<span><b>'+i.t+'</b><small>'+i.s+'</small></span>'+
      (i.ok || !i.ir ? '<span></span>' : '<button type="button" class="link" data-goto="'+i.ir+'">Resolver</button>')+'</div>').join('');

    const listo = items.every(i => i.ok);
    $('#adm-cierreEstado').textContent = estado.cerrada ? 'Quincena cerrada' : listo ? 'Listo para cerrar' : 'Falta resolver pendientes';
    $('#adm-cierrePie').textContent = estado.cerrada
      ? 'Cerrada hoy · el archivo para nómina quedó disponible.'
      : listo ? 'Se generará el archivo de 24 personas para nómina.'
      : 'Resuelve los pendientes de arriba para poder cerrar.';
    const btn = $('#adm-btnCerrar');
    btn.disabled = estado.cerrada;
    btn.textContent = estado.cerrada ? 'Quincena cerrada' : 'Cerrar quincena';
  }

  $('#adm-btnCerrar').addEventListener('click', () => {
    const pendSol = estado.solicitudes.filter(s => !s.resuelto).length;
    if(pendSol){ aviso('Te faltan '+pendSol+' solicitud'+(pendSol===1?'':'es')+' por resolver'); irA('solicitudes'); return; }
    estado.cerrada = true; pintarCierre();
    aviso('Quincena cerrada · archivo para nómina generado');
  });

  document.addEventListener('click', e => {
    const x = e.target.closest('[data-exportar]');
    if(x && App.rol === 'administracion') aviso('Exportación simulada · horaculo-quincena.'+x.dataset.exportar);
  });

  /* ---------- Formularios ---------- */
  registrarFormulario('persona', {
    titulo:'Agregar persona', sub:'Le llega una invitación para activar su cuenta.', cta:'Agregar',
    campos:()=>'<div class="campo"><label for="f_nombre">Nombre completo</label><input type="text" id="f_nombre" name="nombre" placeholder="Ej. Renata Cano"></div>'+
      '<div class="dos"><div class="campo"><label for="f_equipo">Equipo</label><select id="f_equipo" name="equipo">'+
      EQUIPOS.map(e => '<option>'+e.nombre+'</option>').join('')+'</select></div>'+
      '<div class="campo"><label for="f_horario">Horario</label><select id="f_horario" name="horario">'+
      HORARIOS.map(h => '<option>'+h.nombre+'</option>').join('')+'</select></div></div>'+
      '<fieldset class="campo"><legend>Modalidad habitual</legend><div class="radios">'+
      '<label><input type="radio" name="modalidad" value="Oficina" checked>Oficina</label>'+
      '<label><input type="radio" name="modalidad" value="Remoto">Remoto</label></div></fieldset>',
    init(){
      const radios = $$('input[name="modalidad"]');
      const sinc = () => radios.forEach(r => r.closest('label').classList.toggle('on', r.checked));
      radios.forEach(r => r.addEventListener('change', sinc)); sinc();
    },
    validar(d){
      if(!d.nombre || d.nombre.trim().length < 3) return 'Escribe el nombre completo.';
      if(personas.some(p => p.nombre.toLowerCase() === d.nombre.trim().toLowerCase())) return 'Esa persona ya está dada de alta.';
      return null;
    },
    aceptar(d){
      personas.unshift({ nombre:d.nombre.trim(), equipo:d.equipo, horario:d.horario, modalidad:d.modalidad, estado:'Invitada' });
      const eq = EQUIPOS.find(e => e.nombre === d.equipo); if(eq) eq.personas++;
      estado.filtro = 'Todos'; estado.busca = ''; $('#adm-buscar').value = '';
      pintarPersonas(); pintarEquipos(); irA('personas');
      aviso(d.nombre.trim()+' agregada a '+d.equipo);
    }
  });

  registrarFormulario('equipo', {
    titulo:'Crear equipo', sub:'Define quién lo supervisa; podrás mover personas después.', cta:'Crear equipo',
    campos:()=>'<div class="campo"><label for="f_eq">Nombre del equipo</label><input type="text" id="f_eq" name="eq" placeholder="Ej. Marketing"></div>'+
      '<div class="campo"><label for="f_jefe">Quién lo supervisa</label><select id="f_jefe" name="jefe">'+
      personas.slice(0,12).map(p => '<option>'+p.nombre+'</option>').join('')+'</select></div>'+
      '<p class="aviso">Quien supervisa <b>ve sólo a su equipo</b> y autoriza sus solicitudes.</p>',
    validar(d){
      if(!d.eq || d.eq.trim().length < 2) return 'Escribe el nombre del equipo.';
      if(EQUIPOS.some(e => e.nombre.toLowerCase() === d.eq.trim().toLowerCase())) return 'Ya existe un equipo con ese nombre.';
      return null;
    },
    aceptar(d){
      const paleta = ['#6C3BDB','#B06E00','#2E8A5B','#2563EB','#D6409F'];
      EQUIPOS.push({ nombre:d.eq.trim(), jefe:d.jefe, color:paleta[EQUIPOS.length % paleta.length], personas:0, asistencia:100, pendientes:0 });
      pintarEquipos(); pintarPersonas(); pintarPanorama(); irA('equipos');
      aviso('Equipo '+d.eq.trim()+' creado · lo supervisa '+d.jefe);
    }
  });

  registrarFormulario('horario', {
    titulo:'Nuevo horario', sub:'Después lo asignas a un equipo o a personas sueltas.', cta:'Guardar horario',
    campos:()=>'<div class="campo"><label for="f_hn">Nombre</label><input type="text" id="f_hn" name="hn" placeholder="Ej. Turno vespertino"></div>'+
      '<div class="dos"><div class="campo"><label for="f_de">Entrada</label><input type="time" id="f_de" name="de" value="09:00"></div>'+
      '<div class="campo"><label for="f_a">Salida</label><input type="time" id="f_a" name="a" value="18:00"></div></div>'+
      '<p class="aviso">La <b>tolerancia de retardo</b> es la misma para todos los horarios: 10 minutos.</p>',
    validar(d){
      if(!d.hn || d.hn.trim().length < 2) return 'Ponle nombre al horario.';
      if(!d.de || !d.a) return 'Indica la hora de entrada y la de salida.';
      if(d.a <= d.de) return 'La salida debe ser posterior a la entrada.';
      return null;
    },
    aceptar(d){
      HORARIOS.push({ nombre:d.hn.trim(), detalle:'Lunes a viernes · '+d.de+'–'+d.a, equipos:'Sin asignar' });
      pintarPoliticas(); irA('politicas');
      aviso('Horario '+d.hn.trim()+' creado');
    }
  });

  /* ---------- registro ---------- */
  App.registrar('administracion', {
    alEntrar(){
      pintarPanorama(); pintarPersonas(); pintarEquipos();
      pintarPoliticas(); pintarSolicitudes(); pintarReportes(); pintarCierre();
    }
  });
})();
