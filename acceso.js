// Horáculo · Acceso (demo: el inicio de sesión es simulado)
(() => {
  const $ = id => document.getElementById(id);
  const card = $('card'), form = $('form'), email = $('email'), pw = $('password');
  const err = $('error'), submit = $('submit'), toggle = $('toggle'), forgot = $('forgot');
  let mode = new URLSearchParams(location.search).get('modo') === 'registro' ? 'signup' : 'login';
  let timer, timerIr;

  const copy = {
    login:  { aria: 'Iniciar sesión', eyebrow: '¡Qué gusto verte!', title: 'Entra a Horáculo.', lede: 'Tu tablero te espera tal como lo dejaste.', cta: 'Iniciar sesión', busy: 'Entrando…', q: '¿Primera vez aquí?', a: 'Crea tu cuenta gratis', ph: 'Tu contraseña', ac: 'current-password' },
    signup: { aria: 'Crear cuenta', eyebrow: 'Gratis hasta 10 personas', title: 'Crea tu cuenta.', lede: 'Sin tarjeta. Invita a tu equipo cuando quieras.', cta: 'Crear cuenta gratis', busy: 'Creando tu cuenta…', q: '¿Ya tienes cuenta?', a: 'Inicia sesión', ph: 'La que quieras', ac: 'new-password' }
  };

  function render() {
    const c = copy[mode];
    card.setAttribute('aria-label', c.aria);
    $('eyebrow').textContent = c.eyebrow;
    $('title').textContent = c.title;
    $('lede').textContent = c.lede;
    submit.textContent = c.cta;
    $('switch-q').textContent = c.q;
    $('switch').textContent = c.a;
    pw.placeholder = c.ph;
    pw.autocomplete = c.ac;
    forgot.hidden = mode !== 'login';
  }

  function showError(msg) { err.textContent = msg; err.hidden = !msg; }

  function greeting() {
    const h = new Date().getHours();
    return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
  }

  function finish() {
    showError('');
    submit.disabled = true;
    submit.textContent = copy[mode].busy;
    timer = setTimeout(() => {
      const raw = (email.value.split('@')[0] || '').split(/[._-]/)[0];
      const name = raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : '';
      $('done-title').textContent = name ? `${greeting()}, ${name}.` : `${greeting()}.`;
      $('view-form').hidden = true;
      $('view-done').hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => { $('bar').style.width = '100%'; }));
      // CAMBIO: al llenarse la barra, entra al tablero del rol Colaborador.
      // El correo viaja en ?u= sólo para saludar por nombre; no es autenticación.
      timerIr = setTimeout(() => {
        location.href = 'colaborador.html?u=' + encodeURIComponent(email.value);
      }, 1600);
    }, 900);
  }

  // CAMBIO: el botón no depende del evento submit del formulario.
  // Dentro de un iframe en sandbox sin allow-forms (previews, artifacts, algunos
  // embeds) ese evento nunca se dispara y el botón se queda muerto.
  let entrando = false;
  function intentar() {
    if (entrando) return;
    // CAMBIO: demo abierta. Cualquier correo con arroba y cualquier contraseña entran.
    if (!/^[^\s@]+@[^\s@]+$/.test(email.value)) return showError('Escribe un correo con arroba, por ejemplo ana@empresa.mx.');
    if (!pw.value) return showError('Escribe cualquier contraseña para continuar.');
    entrando = true;
    finish();
  }

  submit.type = 'button';
  submit.addEventListener('click', intentar);
  form.addEventListener('submit', e => { e.preventDefault(); intentar(); });

  [email, pw].forEach(i => {
    i.addEventListener('input', () => showError(''));
    i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); intentar(); } });
  });

  toggle.addEventListener('click', () => {
    const show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    toggle.textContent = show ? 'Ocultar' : 'Mostrar';
    toggle.setAttribute('aria-pressed', String(show));
  });

  forgot.addEventListener('click', e => {
    e.preventDefault();
    showError(email.value.includes('@') ? `Te enviamos un enlace a ${email.value}.` : 'Escribe tu correo y te mandamos un enlace para cambiarla.');
  });

  $('switch').addEventListener('click', e => {
    e.preventDefault();
    mode = mode === 'login' ? 'signup' : 'login';
    showError('');
    render();
  });

  document.querySelectorAll('[data-sso]').forEach(b => b.addEventListener('click', () => {
    if (entrando) return;
    if (!email.value) email.value = 'ana.ruiz@empresa.mx';
    entrando = true;
    finish();
  }));

  $('reset').addEventListener('click', e => {
    e.preventDefault();
    clearTimeout(timer); clearTimeout(timerIr);
    entrando = false;
    pw.value = '';
    submit.disabled = false;
    $('bar').style.width = '0';
    $('view-done').hidden = true;
    $('view-form').hidden = false;
    render();
  });

  render();
})();
