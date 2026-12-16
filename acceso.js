const $  = (s, c=document) => c.querySelector(s);
const $$ = (s, c=document) => Array.from(c.querySelectorAll(s));

/* ================= PANTALLA DE ACCESO =================
   Demo: el inicio de sesión es simulado. Cualquier correo y contraseña entran. */
/* Horáculo · acceso (demo) */
(() => {
  const card=$('#card'), form=$('#form'), email=$('#email'), pw=$('#password');
  const err=$('#error'), submit=$('#submit'), toggle=$('#toggle'), forgot=$('#forgot');
  let modo='login', timer=null, timerEntrar=null, entrando=false, arrancado=false;

  const copy = {
    login:  { aria:'Iniciar sesión', eyebrow:'¡Qué gusto verte!', title:'Entra a Horáculo.', lede:'Tu tablero te espera tal como lo dejaste.', cta:'Iniciar sesión', busy:'Entrando…', q:'¿Primera vez aquí?', a:'Crea tu cuenta gratis', ph:'Tu contraseña', ac:'current-password' },
    signup: { aria:'Crear cuenta', eyebrow:'Gratis hasta 10 personas', title:'Crea tu cuenta.', lede:'Sin tarjeta. Invita a tu equipo cuando quieras.', cta:'Crear cuenta gratis', busy:'Creando tu cuenta…', q:'¿Ya tienes cuenta?', a:'Inicia sesión', ph:'La que quieras', ac:'new-password' }
  };

  function render(){
    const c = copy[modo];
    card.setAttribute('aria-label', c.aria);
    $('#eyebrow').textContent = c.eyebrow;
    $('#title').textContent = c.title;
    $('#lede').textContent = c.lede;
    submit.textContent = c.cta;
    $('#switch-q').textContent = c.q;
    $('#switch').textContent = c.a;
    pw.placeholder = c.ph;
    pw.autocomplete = c.ac;
    forgot.hidden = modo !== 'login';
  }
  function showError(msg){ err.textContent = msg; err.hidden = !msg; }
  const saludoHora = () => { const h = new Date().getHours(); return h<12 ? 'Buenos días' : h<19 ? 'Buenas tardes' : 'Buenas noches'; };

  function persona(correo){
    const cap = s => s ? s.charAt(0).toUpperCase()+s.slice(1).toLowerCase() : '';
    const partes = (correo.split('@')[0] || '').split(/[._\-+]/).filter(Boolean).map(cap);
    const nombre = partes[0] || 'Ana', apellido = partes[1] || 'Ruiz';
    return { nombre, completo:(nombre+' '+apellido).trim() };
  }

  function finish(){
    showError('');
    submit.disabled = true;
    submit.textContent = copy[modo].busy;
    timer = setTimeout(() => {
      const p = persona(email.value);
      $('#done-title').textContent = saludoHora()+', '+p.nombre+'.';
      $('#view-form').hidden = true;
      $('#view-done').hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => { $('#bar').style.width = '100%'; }));
      timerEntrar = setTimeout(() => entrarApp(p), 1500);
    }, 700);
  }

  function entrarApp(p){
    // En el repo cada rol es una carpeta: se entra por el Colaborador.
    location.href = 'colaborador/?u=' + encodeURIComponent(email.value);
  }

  function volverAlLogin(){
    clearTimeout(timer); clearTimeout(timerEntrar);
    pw.value = '';
    entrando = false;
    submit.disabled = false;
    $('#bar').style.width = '0';
    $('#view-done').hidden = true;
    $('#view-form').hidden = false;
    modo = 'login';
    render();
    window.scrollTo(0,0);
  }

  function intentarEntrar(){
    if(entrando) return;
    if(!/^[^\s@]+@[^\s@]+$/.test(email.value)) return showError('Escribe un correo con arroba, por ejemplo ana@empresa.mx. En esta demo cualquiera sirve.');
    if(!pw.value) return showError('Escribe cualquier contraseña para continuar.');
    entrando = true;
    finish();
  }

  submit.addEventListener('click', intentarEntrar);
  form.addEventListener('submit', e => { e.preventDefault(); intentarEntrar(); });
  [email, pw].forEach(i => {
    i.addEventListener('input', () => showError(''));
    i.addEventListener('keydown', e => { if(e.key==='Enter'){ e.preventDefault(); intentarEntrar(); } });
  });

  toggle.addEventListener('click', () => {
    const ver = pw.type === 'password';
    pw.type = ver ? 'text' : 'password';
    toggle.textContent = ver ? 'Ocultar' : 'Mostrar';
    toggle.setAttribute('aria-pressed', String(ver));
  });

  forgot.addEventListener('click', e => {
    e.preventDefault();
    showError(email.value.includes('@') ? 'Te enviamos un enlace a '+email.value+'.' : 'Escribe tu correo y te mandamos un enlace para cambiarla.');
  });

  $('#switch').addEventListener('click', e => {
    e.preventDefault();
    modo = modo === 'login' ? 'signup' : 'login';
    showError(''); render();
  });

  $$('[data-sso]').forEach(b => b.addEventListener('click', () => {
    if(entrando) return;
    if(!email.value) email.value = 'ana.ruiz@empresa.mx';
    entrando = true;
    finish();
  }));

  $('#reset').addEventListener('click', e => { e.preventDefault(); volverAlLogin(); });

  render();
})();
