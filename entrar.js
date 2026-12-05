// Tela de entrada do app: login (CPF + senha) e cadastro.
// ⚠️ As contas ficam salvas só NESTE APARELHO (localStorage), como demonstração.
//    Para uso real, o cadastro e o login precisam ir para um servidor (banco de dados + senha protegida lá).
(function () {
  'use strict';

  const CONTAS_KEY = 'psfp-contas-v1';   // contas criadas neste aparelho
  const SESSAO_KEY = 'psfp-sessao-v1';   // quem está conectado (lida pelo app.html)
  const WHATSAPP = '5521900000000';      // mesmo número do CONFIG.whatsapp no app.js

  // ⚠️ MODO TESTE: botões "Entrar com conta de teste" / "Preencher com dados de teste"
  //    e o CPF 000.000.000-00. Mude para false antes de publicar o app.
  const DEMO_MODE = true;
  const DEMO = { nome: 'Paciente Teste', cpf: '00000000000', email: 'teste@policlinica.com', senha: '12345678' };

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const store = {
    get(k, def) { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem armazenamento */ } },
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const vibrate = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* ignore */ } };

  async function hash(texto, sal) {
    const t = sal + ':' + texto;
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    return btoa(unescape(encodeURIComponent(t))); // http sem HTTPS em alguns aparelhos não tem crypto.subtle
  }

  /* ---------- Aviso rápido ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ---------- Olho (mostrar senha) ---------- */
  const EYE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.4 3.3M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M3 3l18 18M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  $$('.eye').forEach((btn) => {
    btn.innerHTML = EYE;
    btn.onclick = () => {
      const inp = btn.parentElement.querySelector('input');
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      btn.innerHTML = show ? EYE_OFF : EYE;
      btn.setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha');
    };
  });

  /* ---------- Login <-> Cadastro ---------- */
  function showTab(name) {
    $$('#auth form').forEach((f) => f.classList.toggle('active', f.id === name));
    hideAlert();
  }
  $$('[data-go]').forEach((a) => a.onclick = (e) => {
    e.preventDefault(); showTab(a.dataset.go);
    $('.card').scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- Alertas ---------- */
  const ICON_ERR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>';
  const ICON_OK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  function showAlert(msg, type = 'error') {
    const a = $('#alert');
    a.innerHTML = (type === 'error' ? ICON_ERR : ICON_OK) + '<span></span>';
    a.querySelector('span').textContent = msg;
    a.className = `alert show ${type}`;
    a.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (type === 'error') vibrate(60);
  }
  function hideAlert() { $('#alert').className = 'alert'; }

  // e-mail sem cadastro -> aviso com botão "Fazer cadastro"
  function showNoAccount(email) {
    const a = $('#alert');
    a.className = 'alert show warn';
    a.innerHTML = `
      <div class="warn-ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg></div>
      <div class="warn-body">
        <b>Atenção!</b>
        <span>Você não tem cadastro com o e-mail <strong></strong>.</span>
        <button type="button" class="warn-btn">Fazer cadastro</button>
      </div>`;
    a.querySelector('strong').textContent = email;
    a.querySelector('.warn-btn').onclick = () => {
      $('#login').reset();
      showTab('cadastro');
      $('#email').value = email;          // já leva o e-mail preenchido
      $('.card').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => $('#nome').focus(), 400);
    };
    a.scrollIntoView({ behavior: 'smooth', block: 'center' });
    vibrate([40, 60, 40]);
  }

  /* ---------- Máscaras ---------- */
  const onlyDigits = (v) => v.replace(/\D/g, '');
  function fmtCPF(v) {
    v = onlyDigits(v).slice(0, 11);
    return v.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }
  function fmtTel(v) {
    v = onlyDigits(v).slice(0, 11);
    if (v.length > 10) return v.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
    if (v.length > 6) return v.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
    if (v.length > 2) return v.replace(/(\d{2})(\d{0,5})/, '($1) $2');
    return v.length ? '(' + v : v;
  }
  $('#cpf').addEventListener('input', (e) => { e.target.value = fmtCPF(e.target.value); });
  $('#telefone').addEventListener('input', (e) => { e.target.value = fmtTel(e.target.value); });
  $('#nascimento').addEventListener('input', (e) => {
    e.target.value = onlyDigits(e.target.value).slice(0, 8).replace(/(\d{2})(\d)/, '$1/$2').replace(/(\d{2})(\d)/, '$1/$2');
  });

  /* ---------- Validações ---------- */
  function validCPF(cpf) {
    cpf = onlyDigits(cpf);
    if (DEMO_MODE && cpf === DEMO.cpf) return true;
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
    for (let t = 9; t < 11; t++) {
      let s = 0;
      for (let i = 0; i < t; i++) s += +cpf[i] * (t + 1 - i);
      if ((s * 10) % 11 % 10 !== +cpf[t]) return false;
    }
    return true;
  }
  function genCPF() { // CPF válido aleatório (só para os dados de teste)
    const n = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
    const dv = (arr, w) => arr.reduce((t, d, i) => t + d * (w - i), 0) * 10 % 11 % 10;
    n.push(dv(n, 10)); n.push(dv(n, 11));
    return n.join('');
  }
  function parseDate(br) {
    const m = br.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!m) return null;
    const d = new Date(+m[3], +m[2] - 1, +m[1]);
    if (d.getDate() !== +m[1] || d.getMonth() !== +m[2] - 1) return null;
    return d;
  }
  const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

  function setError(input, msg) {
    const field = input.closest('.field');
    field.querySelector('.error-msg').textContent = msg || '';
    const box = input.closest('.input');
    if (box) box.classList.toggle('invalid', !!msg);
    return !msg;
  }
  $$('.input input').forEach((i) => i.addEventListener('input', () => setError(i, '')));
  $('#termos').addEventListener('change', (e) => setError(e.target, ''));

  /* ---------- Força da senha ---------- */
  $('#senha').addEventListener('input', (e) => {
    const v = e.target.value;
    let score = 0;
    if (v.length >= 8) score++;
    if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
    if (/\d/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    if (v && !score) score = 1;
    const colors = ['', '#d64545', '#e0a030', '#25a04a', '#16692f'];
    const labels = ['', 'Fraca', 'Média', 'Boa', 'Forte'];
    $$('#strength span').forEach((s, i) => { s.style.background = i < score ? colors[score] : ''; });
    $('#strengthLabel').textContent = v ? `Força da senha: ${labels[score]}` : '';
  });

  /* ---------- Conferência das senhas ---------- */
  const matchMsg = $('#matchMsg');
  function revealPasswords() {
    ['#senha', '#confirma'].forEach((sel) => {
      const inp = $(sel);
      inp.type = 'text';
      const eye = inp.parentElement.querySelector('.eye');
      eye.innerHTML = EYE_OFF;
      eye.setAttribute('aria-label', 'Ocultar senha');
    });
  }
  // force = true -> mostra o erro mesmo se a pessoa ainda estiver digitando
  function checkMatch(force) {
    const s = $('#senha').value, c = $('#confirma').value;
    const box = $('#confirma').closest('.input');
    box.classList.remove('valid');
    if (!c) { matchMsg.textContent = ''; matchMsg.className = 'match-msg'; return false; }
    if (s === c) {
      box.classList.remove('invalid'); box.classList.add('valid');
      matchMsg.className = 'match-msg ok';
      matchMsg.textContent = '✓ As senhas conferem';
      return true;
    }
    // enquanto o que foi digitado ainda bate com o começo da senha, não reclama
    if (!force && s.startsWith(c)) { matchMsg.textContent = ''; matchMsg.className = 'match-msg'; box.classList.remove('invalid'); return false; }

    const wasError = matchMsg.classList.contains('err');
    box.classList.add('invalid');
    if (!wasError) {
      matchMsg.className = 'match-msg err';
      matchMsg.innerHTML = '<span>As senhas estão diferentes. Confira as duas senhas.</span>' +
        '<button type="button" class="see-pass">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>' +
        'Ver senhas</button>';
      const btn = matchMsg.querySelector('.see-pass');
      btn.addEventListener('pointerdown', (e) => e.preventDefault()); // não tira o foco
      btn.onclick = revealPasswords;
    }
    if (!wasError || force) {
      box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
      vibrate(60);
    }
    return false;
  }
  $('#confirma').addEventListener('input', () => checkMatch(false));
  $('#senha').addEventListener('input', () => { if ($('#confirma').value) checkMatch(false); });
  $('#confirma').addEventListener('blur', () => { if (!matchMsg.classList.contains('err')) checkMatch(true); });

  async function withLoading(form, fn) {
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true; btn.classList.add('loading');
    try { await fn(); } finally { btn.disabled = false; btn.classList.remove('loading'); }
  }

  /* ---------- Entrar no app ---------- */
  // Guarda quem entrou; o app.html copia esses dados para o perfil (nome, CPF, nascimento, celular, e-mail).
  function entrarNoApp(conta) {
    const [d, m, a] = conta.nascimento.split('/');
    store.set(SESSAO_KEY, {
      nome: conta.nome, cpf: fmtCPF(conta.cpf), nasc: `${a}-${m}-${d}`,
      tel: fmtTel(conta.telefone), email: conta.email, aplicar: true,
    });
    try { sessionStorage.setItem('psfp-pula-abertura', '1'); } catch { /* ignore */ } // a abertura já passou aqui
    location.replace('app.html');
  }

  /* ---------- Cadastro ---------- */
  $('#cadastro').addEventListener('submit', (e) => {
    e.preventDefault();
    hideAlert();
    if (document.activeElement) document.activeElement.blur(); // fecha o teclado do celular
    const f = {
      nome: $('#nome'), cpf: $('#cpf'), nascimento: $('#nascimento'), telefone: $('#telefone'),
      email: $('#email'), senha: $('#senha'), confirma: $('#confirma'), termos: $('#termos'),
    };
    const nasc = parseDate(f.nascimento.value);
    let ok = true;
    ok &= setError(f.nome, f.nome.value.trim().split(/\s+/).length < 2 ? 'Informe nome e sobrenome.' : '');
    ok &= setError(f.cpf, !validCPF(f.cpf.value) ? 'CPF inválido.' : '');
    ok &= setError(f.nascimento, !nasc || nasc > new Date() || nasc.getFullYear() < 1900 ? 'Data inválida (use DD/MM/AAAA).' : '');
    ok &= setError(f.telefone, onlyDigits(f.telefone.value).length < 10 ? 'Celular inválido.' : '');
    ok &= setError(f.email, !validEmail(f.email.value.trim()) ? 'E-mail inválido.' : '');
    ok &= setError(f.senha, f.senha.value.length < 8 ? 'A senha deve ter pelo menos 8 caracteres.' : '');
    if (!f.confirma.value) ok &= setError(f.confirma, 'Repita a senha.');
    else { setError(f.confirma, ''); ok &= checkMatch(true); }
    ok &= setError(f.termos, !f.termos.checked ? 'É necessário aceitar os termos.' : '');
    if (!ok) {
      vibrate(60);
      const erro = document.querySelector('#cadastro .error-msg:not(:empty), #cadastro .match-msg.err');
      if (erro) erro.closest('.field').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    withLoading($('#cadastro'), async () => {
      await wait(500);
      const contas = store.get(CONTAS_KEY, []);
      const email = f.email.value.trim().toLowerCase();
      const cpf = onlyDigits(f.cpf.value);
      if (contas.some((u) => u.cpf === cpf)) return showAlert('Já existe uma conta com este CPF. Toque em "Voltar" para entrar.');
      if (contas.some((u) => u.email === email)) return showAlert('Já existe uma conta com este e-mail.');

      const conta = {
        nome: f.nome.value.trim().replace(/\s+/g, ' '), cpf, email,
        nascimento: f.nascimento.value, telefone: onlyDigits(f.telefone.value),
        senha: await hash(f.senha.value, cpf), criadoEm: new Date().toISOString(),
      };
      contas.push(conta);
      store.set(CONTAS_KEY, contas);

      await playDoneVideo();   // vídeo "cadastro feito" e já entra no app
      entrarNoApp(conta);
    });
  });

  /* ---------- Login ---------- */
  $('#login').addEventListener('submit', (e) => {
    e.preventDefault();
    hideAlert();
    if (document.activeElement) document.activeElement.blur();
    const user = $('#loginUser'), pass = $('#loginPass');
    const email = user.value.trim().toLowerCase();
    let ok = true;
    ok &= setError(user, !validEmail(email) ? 'Informe um e-mail válido.' : '');
    ok &= setError(pass, !pass.value ? 'Informe sua senha.' : '');
    if (!ok) return vibrate(60);

    withLoading($('#login'), async () => {
      await wait(500);
      const conta = store.get(CONTAS_KEY, []).find((u) => u.email === email);
      if (!conta) return showNoAccount(email);
      if (conta.senha !== await hash(pass.value, conta.cpf)) {
        setError(pass, 'Senha incorreta. Tente novamente ou toque em "Esqueci a senha".');
        return vibrate(60);
      }
      entrarNoApp(conta);
    });
  });

  /* ---------- Esqueci a senha ---------- */
  $('#forgot').onclick = (e) => {
    e.preventDefault();
    if (!$('#loginUser').value.trim()) {
      setError($('#loginUser'), 'Digite seu e-mail acima para recuperar a senha.');
      return $('#loginUser').focus();
    }
    showAlert('Se houver uma conta com esse e-mail, enviaremos as instruções para recuperar a senha.', 'success');
  };

  /* ---------- Ajuda (WhatsApp) ---------- */
  $('#helpBtn').onclick = () => {
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Olá! Preciso de ajuda com o aplicativo da Policlínica.')}`, '_blank');
  };

  /* ---------- Fundo verde interativo ---------- */
  (function heroFx() {
    const hero = $('#hero'), fx = $('#fx'), stage = $('#stage');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) {
      for (let i = 0; i < 9; i++) { // cruzinhas subindo
        const p = document.createElement('span');
        p.className = 'plus'; p.textContent = '+';
        p.style.left = (5 + Math.random() * 90) + '%';
        p.style.fontSize = (12 + Math.random() * 16) + 'px';
        p.style.animationDuration = (7 + Math.random() * 7) + 's';
        p.style.animationDelay = (-Math.random() * 12) + 's';
        fx.appendChild(p);
      }
    }
    const move = (x, y) => {
      x = Math.max(-1, Math.min(1, x)); y = Math.max(-1, Math.min(1, y));
      [fx, stage].forEach((el) => { el.style.setProperty('--mx', x.toFixed(2)); el.style.setProperty('--my', y.toFixed(2)); });
    };
    const onda = (box, cls, e) => {
      const r = box.getBoundingClientRect();
      const w = document.createElement('span');
      w.className = cls;
      w.style.left = (e.clientX - r.left) + 'px';
      w.style.top = (e.clientY - r.top) + 'px';
      box.appendChild(w);
      w.addEventListener('animationend', () => w.remove());
    };
    stage.addEventListener('pointerdown', (e) => {
      if (reduce) return;
      onda(stage, 'stage-wave', e);
      stage.classList.remove('boop'); void stage.offsetWidth; stage.classList.add('boop');
    });
    hero.addEventListener('pointerdown', (e) => {
      if (reduce || e.target.closest('button')) return;
      onda(hero, 'ripple', e);
    });
    window.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      move(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
    }, { passive: true });
    window.addEventListener('deviceorientation', (e) => { // inclinação do celular
      if (e.gamma == null) return;
      move(e.gamma / 30, (e.beta - 45) / 30);
    }, { passive: true });
  })();

  /* ---------- MODO TESTE ---------- */
  if (DEMO_MODE) {
    $('#demoBtn').hidden = false;
    $('#demoFill').hidden = false;
    $('#demoBtn').onclick = async () => {
      const contas = store.get(CONTAS_KEY, []);
      if (!contas.some((u) => u.cpf === DEMO.cpf)) {
        contas.push({ nome: DEMO.nome, cpf: DEMO.cpf, email: DEMO.email, nascimento: '01/01/1990', telefone: '21999999999',
          senha: await hash(DEMO.senha, DEMO.cpf), criadoEm: new Date().toISOString() });
        store.set(CONTAS_KEY, contas);
      }
      $('#loginUser').value = DEMO.email;
      $('#loginPass').value = DEMO.senha;
      $('#login').requestSubmit();
    };
    $('#demoFill').onclick = () => {
      const n = Math.floor(Math.random() * 900) + 100;
      $('#nome').value = 'Paciente Teste ' + n;
      $('#cpf').value = fmtCPF(genCPF());
      $('#nascimento').value = '15/08/1990';
      $('#telefone').value = fmtTel('219' + String(Math.floor(Math.random() * 1e8)).padStart(8, '0'));
      $('#email').value = `teste${n}@policlinica.com`;
      $('#senha').value = $('#confirma').value = 'Teste@123';
      $('#senha').dispatchEvent(new Event('input'));
      checkMatch(true);
      $('#termos').checked = true;
      $$('#cadastro .input input').forEach((i) => setError(i, ''));
      setError($('#termos'), '');
      toast('Dados de teste preenchidos. Toque em "Criar minha conta".');
    };
  }

  /* ---------- Vídeo de "cadastro feito" ---------- */
  // Toca o vídeo inteiro (≈3s) e resolve quando termina. Tocar na tela pula.
  function playDoneVideo() {
    return new Promise((resolve) => {
      const el = $('#doneSplash'), video = $('#doneVideo'), app = $('.app');
      let done = false;
      const finish = () => {
        if (done) return; done = true;
        clearTimeout(timer);
        el.classList.add('hide');
        app.classList.remove('splashing');
        setTimeout(() => video.pause(), 500);
        resolve();
      };
      const timer = setTimeout(finish, 4500); // segurança: nunca trava a tela
      video.onended = finish;
      video.onerror = finish;
      el.onclick = finish;
      app.scrollTop = 0; window.scrollTo(0, 0);
      app.classList.add('splashing');
      el.classList.remove('hide');
      try { video.currentTime = 0; } catch { /* ignore */ }
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    });
  }

  /* ---------- Abertura: vídeo de 2 segundos (toda vez que o app abre) ---------- */
  (function abertura() {
    const el = $('#splash'), video = $('#splashVideo'), app = $('.app');
    let seen = false;   // só pula quando vem de dentro do app (ex.: depois de "Sair")
    try { seen = sessionStorage.getItem('psfp-pula-abertura') === '1'; sessionStorage.removeItem('psfp-pula-abertura'); } catch { /* ignore */ }
    if (seen) { video.removeAttribute('src'); video.load(); el.remove(); return; }
    app.classList.add('splashing');
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      el.classList.add('hide');
      app.classList.remove('splashing');
      setTimeout(() => { video.pause(); el.remove(); }, 600);
    };
    // conta os 2 s a partir de quando o vídeo começa de fato. Na casca Android, espera ela terminar
    // de carregar (chama reiniciarAbertura) para o vídeo aparecer desde o início.
    let tm;
    const agendar = (ms) => { clearTimeout(tm); tm = setTimeout(finish, ms); };
    const naCasca = !!window.ReactNativeWebView;
    agendar(naCasca ? 9000 : 6000);           // segurança: nunca trava a tela
    if (!naCasca) {
      if (!video.paused && video.currentTime > 0) agendar(2200);   // o autoplay já começou
      else video.addEventListener('playing', () => agendar(2200), { once: true });
    }
    window.reiniciarAbertura = () => {
      if (done) return;
      try { video.currentTime = 0; } catch { /* ignore */ }
      const q = video.play(); if (q && q.catch) q.catch(() => {});
      agendar(2400);
    };
    video.addEventListener('error', finish);  // se o vídeo não carregar, entra direto
    el.addEventListener('click', finish);     // tocar na tela pula a abertura
    const p = video.play();
    if (p && p.catch) p.catch(() => {});
  })();
})();
