/* Si algo truena, que se vea en pantalla en vez de quedarse en blanco. */
window.addEventListener('error', e => {
  let caja = document.getElementById('fallo');
  if(!caja){
    caja = document.createElement('div');
    caja.id = 'fallo';
    caja.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;padding:12px 16px;background:#D6409F;color:#fff;font:600 12.5px Montserrat,system-ui,sans-serif;line-height:1.45';
    document.body.appendChild(caja);
  }
  caja.textContent = 'Error en la página: ' + (e.message || e.error) + ' — ' + (e.filename||'') + ':' + (e.lineno||'');
});

const $  = (s, c=document) => c.querySelector(s);
const $$ = (s, c=document) => Array.from(c.querySelectorAll(s));

/* ================= NÚCLEO COMPARTIDO =================
   Navegación entre vistas, motor de modales, avisos y cambio de rol.
   Cada rol se registra en App.roles y aporta sus propias vistas y formularios. */
const App = (() => {
  const HOY = new Date();
  const MESES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  const MESES_LARGOS = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const DIAS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

  const ROLES = {
    billing: {
      prefijo:'bil', carpeta:'billing', nombre:'Ricardo Fuentes', rol:'Billing', color:'var(--violeta)',
      resumen:'Paga el servicio y decide quién lo administra',
      inicio:'plan',
      nav:[{id:'plan', t:'Plan y pagos'},{id:'facturas', t:'Facturas'},{id:'admins', t:'Administradores'}]
    },
    administracion: {
      prefijo:'adm', carpeta:'administracion', nombre:'Mariana Ortiz', rol:'Administración', color:'var(--verde)',
      resumen:'Configura la app y ve el panorama de toda la empresa',
      inicio:'panorama',
      nav:[{id:'panorama', t:'Panorama'},{id:'personas', t:'Personas'},{id:'equipos', t:'Equipos y supervisores'},
           {id:'politicas', t:'Horarios y políticas'},{id:'solicitudes', t:'Solicitudes', badge:'admBadge'},
           {id:'reportes', t:'Reportes'},{id:'cierre', t:'Cierre de quincena'}]
    },
    supervision: {
      prefijo:'sup', carpeta:'supervision', nombre:'Luis Herrera', rol:'Supervisión', color:'#2563EB',
      resumen:'Ve a su equipo y autoriza solicitudes directamente',
      inicio:'equipo',
      nav:[{id:'equipo', t:'Mi equipo'},{id:'autorizaciones', t:'Autorizaciones', badge:'supBadge'},
           {id:'reloj', t:'Mi reloj'},{id:'reportes', t:'Reportes'}]
    },
    colaborador: {
      prefijo:'col', carpeta:'colaborador', nombre:'Ana Ruiz', rol:'Colaborador', color:'var(--rosa)',
      resumen:'Registra entrada y salida, pide permisos y vacaciones',
      inicio:'reloj',
      nav:[{id:'reloj', t:'Mi reloj'},{id:'solicitudes', t:'Mis solicitudes', badge:'navBadge'},{id:'historial', t:'Mi historial'}]
    }
  };
  const ORDEN = ['billing','administracion','supervision','colaborador'];

  let rolActivo = null;
  function cerrarMenuRoles(){
    const m = $('#menuRoles');
    if(m && !m.hidden){ m.hidden = true; $('#btnRol').setAttribute('aria-expanded','false'); }
  }
  const modulos = {};              // rol -> {alEntrar, alCambiarVista}
  const formularios = {};          // clave -> definición de modal

  /* ---------- utilidades de fecha ---------- */
  const dosDig = n => String(n).padStart(2,'0');
  const capital = s => s ? s.charAt(0).toUpperCase()+s.slice(1).toLowerCase() : '';
  const horaDe = d => dosDig(d.getHours())+':'+dosDig(d.getMinutes());
  const fechaCorta = d => d.getDate()+' '+MESES[d.getMonth()];
  const fechaLarga = d => capital(DIAS[d.getDay()])+' '+d.getDate()+' de '+MESES_LARGOS[d.getMonth()]+', '+d.getFullYear();
  const esFinde = d => d.getDay()===0 || d.getDay()===6;
  const aISO = d => d.getFullYear()+'-'+dosDig(d.getMonth()+1)+'-'+dosDig(d.getDate());
  const deISO = s => { const [a,m,d] = s.split('-').map(Number); return new Date(a, m-1, d); };
  const hhmm = ms => { const t=Math.max(0,Math.floor(ms/60000)); return Math.floor(t/60)+':'+dosDig(t%60); };
  const hhmmss = ms => { const t=Math.max(0,Math.floor(ms/1000)); return Math.floor(t/3600)+':'+dosDig(Math.floor(t%3600/60))+':'+dosDig(t%60); };
  function diasHabiles(desde, hasta){
    let n=0, cur=new Date(desde);
    while(cur<=hasta){ if(!esFinde(cur)) n++; cur.setDate(cur.getDate()+1); }
    return n;
  }
  function lunesDe(d){ const x=new Date(d); x.setDate(x.getDate()-((x.getDay()+6)%7)); x.setHours(0,0,0,0); return x; }

  /* ---------- avisos ---------- */
  let tToast = null;
  function aviso(texto){
    $('#toastTexto').textContent = texto;
    $('#toast').classList.add('on');
    clearTimeout(tToast);
    tToast = setTimeout(()=> $('#toast').classList.remove('on'), 3600);
  }

  /* ---------- menús desplegables ---------- */
  function menu(btn, caja){
    function abrir(v){
      caja.hidden = !v;
      btn.setAttribute('aria-expanded', String(v));
      if(v){ const p = caja.querySelector('button'); if(p) try{ p.focus(); }catch(_){} }
    }
    btn.addEventListener('click', e => { e.stopPropagation(); abrir(caja.hidden); });
    document.addEventListener('click', e => { if(!caja.hidden && !caja.parentElement.contains(e.target)) abrir(false); });
    document.addEventListener('keydown', e => {
      if(e.key==='Escape' && !caja.hidden){ abrir(false); btn.focus(); return; }
      if(!caja.hidden && (e.key==='ArrowDown' || e.key==='ArrowUp')){
        const items = Array.from(caja.querySelectorAll('button'));
        const i = items.indexOf(document.activeElement);
        e.preventDefault();
        items[(i + (e.key==='ArrowDown'?1:items.length-1) + items.length) % items.length].focus();
      }
    });
    return abrir;
  }

  /* ---------- motor de modales ---------- */
  let formActivo = null, ultimoFoco = null;
  const backdrop = () => $('#backdrop');

  function registrarFormulario(clave, def){ formularios[clave] = def; }

  function abrirModal(clave){
    const cfg = formularios[clave];
    if(!cfg) return;
    formActivo = clave; ultimoFoco = document.activeElement;
    $('#modalTitulo').textContent = cfg.titulo;
    $('#modalSub').textContent = cfg.sub || '';
    $('#modalSub').hidden = !cfg.sub;
    $('#btnEnviar').textContent = cfg.cta || 'Enviar';
    $('#modalCampos').innerHTML = cfg.campos();
    $('#modalError').hidden = true;
    backdrop().hidden = false;
    if(cfg.init) cfg.init();
    const primero = $('#modalCampos input, #modalCampos select, #modalCampos textarea');
    if(primero) try{ primero.focus(); }catch(_){}
  }

  function cerrarModal(){
    backdrop().hidden = true; formActivo = null;
    const vivo = ultimoFoco && document.contains(ultimoFoco) && ultimoFoco.offsetParent !== null;
    const destino = vivo ? ultimoFoco : $('.nav button[aria-current="page"]');
    if(destino) try{ destino.focus(); }catch(_){}
  }

  function enviarModal(){
    const cfg = formularios[formActivo];
    if(!cfg) return;
    const datos = Object.fromEntries(new FormData($('#formModal')).entries());
    const error = cfg.validar ? cfg.validar(datos) : null;
    const caja = $('#modalError');
    if(error){ caja.textContent = error; caja.hidden = false; return; }
    cerrarModal();
    cfg.aceptar(datos);
  }

  /* ---------- navegación entre vistas ---------- */
  function irA(vista){
    const r = ROLES[rolActivo];
    const caja = $('[data-rol="'+rolActivo+'"]');
    if(!caja) return;
    $$('.view', caja).forEach(v => v.hidden = (v.id !== r.prefijo+'-view-'+vista));
    $$('.nav button[data-goto]').forEach(b => b.dataset.goto===vista ? b.setAttribute('aria-current','page') : b.removeAttribute('aria-current'));
    r.vista = vista;
    const m = modulos[rolActivo];
    if(m && m.alCambiarVista) m.alCambiarVista(vista);
    window.scrollTo({top:0, behavior:'smooth'});
  }

  /* ---------- barra lateral ---------- */
  function pintarNav(){
    const r = ROLES[rolActivo];
    $('.nav').innerHTML = r.nav.map(n =>
      '<button type="button" data-goto="'+n.id+'">'+n.t+
      (n.badge ? ' <span class="badge" id="'+n.badge+'" hidden>0</span>' : '')+'</button>').join('');
    $('#userNombre').textContent = r.nombre;
    $('#userRol').textContent = r.rol;
    $('#btnRol').style.background = r.color;
    $('#side-rol').textContent = r.rol;
  }

  function pintarMenuRoles(){
    $('#menuRoles').innerHTML = ORDEN.map(k => {
      const r = ROLES[k];
      return '<button type="button" role="menuitem" data-rol-ir="'+k+'"'+(k===rolActivo?' aria-current="true"':'')+'>'+
        '<span class="rp"><i style="background:'+r.color+'"></i>'+r.nombre+'</span>'+
        '<small>'+r.rol+' · '+r.resumen+'</small></button>';
    }).join('') + '<span class="menu-sep"></span>'+
      '<button type="button" role="menuitem" data-salir="1" class="menu-salir">Cerrar sesión</button>';
  }

  /* ---------- cambio de rol ---------- */
  function cambiarRol(clave){
    if(!ROLES[clave]) return;
    // En el repo de GitHub cada rol es una página: ahí se navega en vez de cambiar en sitio.
    if(window.ROL_UNICO && clave !== window.ROL_UNICO){
      location.href = '../'+ROLES[clave].carpeta+'/';
      return;
    }
    if(clave === rolActivo) return;
    rolActivo = clave;
    $$('[data-rol]').forEach(c => c.hidden = (c.dataset.rol !== clave));
    pintarNav(); pintarMenuRoles();
    const m = modulos[clave];
    if(m && m.alEntrar) m.alEntrar();
    irA(ROLES[clave].inicio);
    aviso('Ahora ves Horáculo como ' + ROLES[clave].rol);
  }

  /* ---------- arranque ---------- */
  function iniciar(rolInicial){
    rolActivo = rolInicial;
    $$('[data-rol]').forEach(c => c.hidden = (c.dataset.rol !== rolInicial));
    pintarNav(); pintarMenuRoles();
    menu($('#btnRol'), $('#menuRoles'));

    document.addEventListener('click', e => {
      const ir = e.target.closest('[data-rol-ir]');
      if(ir){ cerrarMenuRoles(); cambiarRol(ir.dataset.rolIr); return; }
      const nav = e.target.closest('[data-goto]');
      if(nav){ irA(nav.dataset.goto); return; }
      const mod = e.target.closest('[data-modal]');
      if(mod){ abrirModal(mod.dataset.modal); return; }
    });

    $('#btnCerrar').addEventListener('click', cerrarModal);
    $('#btnCancelar').addEventListener('click', cerrarModal);
    $('#btnEnviar').addEventListener('click', enviarModal);
    $('#formModal').addEventListener('submit', e => { e.preventDefault(); enviarModal(); });
    $('#formModal').addEventListener('keydown', e => {
      if(e.key==='Enter' && e.target.tagName!=='TEXTAREA'){ e.preventDefault(); enviarModal(); }
    });
    backdrop().addEventListener('mousedown', e => { if(e.target===backdrop()) cerrarModal(); });
    document.addEventListener('keydown', e => { if(e.key==='Escape' && !backdrop().hidden) cerrarModal(); });

    const m = modulos[rolInicial];
    if(m && m.alEntrar) m.alEntrar();
    irA(ROLES[rolInicial].inicio);
  }

  return {
    HOY, MESES, MESES_LARGOS, DIAS, ROLES, ORDEN,
    dosDig, capital, horaDe, fechaCorta, fechaLarga, esFinde, aISO, deISO, hhmm, hhmmss, diasHabiles, lunesDe,
    aviso, menu, registrarFormulario, abrirModal, cerrarModal, irA, cambiarRol, iniciar,
    registrar(clave, mod){ modulos[clave] = mod; },
    get rol(){ return rolActivo; }
  };
})();
