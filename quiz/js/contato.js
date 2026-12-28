(function () {
  // Consentimento, perguntas, resultado e envio. A capa e o documento animado estão em quiz.js.
  var LP = window.LP = window.LP || {};
  document.documentElement.classList.add('js');

  // ---------- Consentimento e origem do anúncio ----------
  var temAnuncios = Boolean(LP.gtmId);
  function ler(chave) { try { return JSON.parse(localStorage.getItem(chave)); } catch (e) { return null; } }
  function gravar(chave, valor) { try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) { /* navegação privada */ } }

  var url = new URLSearchParams(location.search), origem = {};
  ['gclid', 'gbraid', 'wbraid', 'fbclid', 'utm_source', 'utm_campaign'].forEach(function (c) {
    var v = url.get(c);
    if (v) origem[c] = v.slice(0, 500);
  });
  if (origem.fbclid) origem.fbc = 'fb.1.' + Date.now() + '.' + origem.fbclid;

  var consentiu = temAnuncios && ler('lp-consentimento') === 'sim';

  function guardarOrigem() {
    var clique = origem.gclid || origem.gbraid || origem.wbraid || origem.fbclid, salva = ler('lp-origem');
    if (clique) gravar('lp-origem', { em: Date.now(), dados: origem });
    else if (salva && Date.now() - salva.em < 90 * 864e5) origem = Object.assign({}, salva.dados, origem);
  }
  // O Tag Manager, com as tags do Google e da Meta, só carrega depois do aceite.
  function ligarAnuncios() {
    guardarOrigem();
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(LP.gtmId);
    document.head.appendChild(s);
  }
  if (consentiu) ligarAnuncios();
  var aviso = document.getElementById('aviso');
  aviso.hidden = !temAnuncios || Boolean(ler('lp-consentimento'));
  aviso.addEventListener('click', function (e) {
    var b = e.target.closest('[data-aceita]');
    if (!b) return;
    gravar('lp-consentimento', b.dataset.aceita);
    aviso.hidden = true;
    consentiu = b.dataset.aceita === 'sim';
    if (consentiu) ligarAnuncios();
  });

  var calmo = matchMedia('(prefers-reduced-motion: reduce)');
  function animar(el, quadros, opcoes) {
    if (calmo.matches || !el.animate) return Promise.resolve();
    return el.animate(quadros, Object.assign({ duration: 380, easing: 'cubic-bezier(.22,.8,.25,1)' }, opcoes)).finished.catch(function () {});
  }
  function criar(tag, classe, texto) {
    var el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
  }
  function linkWhats(texto) { return 'https://wa.me/' + LP.whatsapp + '?text=' + encodeURIComponent(texto); }

  // ---------- Formulário que antecede todo contato pelo WhatsApp ----------
  var form = document.getElementById('form'), previa = document.getElementById('previa');
  var pronto = document.getElementById('pronto'), prontoLink = document.getElementById('pronto-link');
  var ultimoEnvio = '';
  var letras = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  var codigo = Array.from(crypto.getRandomValues(new Uint32Array(5)), function (n) { return letras[n % letras.length]; }).join('');

  // Cursos viram áreas: é a área, e não o texto digitado, que vai para as plataformas de anúncio.
  var areas = [
    ['Saúde', /enferm|medic|odont|fisio|farmac|nutri|psico|biomed|fono|saude|veterin|educacao fisica|terapia/],
    ['Direito', /direito|jurid/],
    ['Educação', /pedagog|letras|licenc|educac|histor|geograf|docen/],
    ['Engenharia e tecnologia', /engenh|arquit|sistema|comput|software|tecnolog|\bti\b|matemat|fisic|quimic|agron/],
    ['Gestão', /admin|contab|econom|gest|market|logist|recursos humanos|\brh\b|mba|comerc/],
    ['Humanas e sociais', /social|sociol|filos|teolog|jornal|public|design|comunic|artes/]
  ];
  function areaDo(curso) {
    if (areas.some(function (x) { return x[0] === curso; })) return curso;
    var c = curso.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    var a = areas.find(function (x) { return x[1].test(c); });
    return a ? a[0] : 'Outra';
  }
  function conferirCampos() {
    ['curso_outro', 'nome'].forEach(function (n) {
      var v = form[n].value;
      form[n].setCustomValidity(v && !v.trim() ? 'Preencha este campo.' : '');
    });
  }
  function respostas() {
    var d = new FormData(form), outro = (d.get('curso_outro') || '').trim();
    return { outro: outro, nome: (d.get('nome') || '').trim().replace(/\s+/g, ' '), curso: outro || (d.get('curso') || '').trim(), etapa: d.get('etapa') || '', paginas: d.get('paginas') || (d.get('paginas_numero') || '').trim(), trava: d.get('trava') || '', prazo: d.get('prazo') || '', isca: d.get('site') || '' };
  }
  function mensagem() {
    var r = respostas(), linhas = ['Olá, Dra. Ruth! ' + (r.nome ? 'Meu nome é ' + r.nome + '. ' : '') + 'Quero um orçamento de orientação para o meu TCC.'];
    if (r.curso) linhas.push((r.outro ? 'Curso: ' : 'Área: ') + r.curso);
    if (r.etapa) linhas.push('Etapa: ' + r.etapa);
    if (r.paginas) linhas.push('Páginas: ' + r.paginas);
    if (r.trava) linhas.push('O que mais trava: ' + r.trava);
    if (r.prazo) linhas.push('Prazo: ' + r.prazo);
    linhas.push('Código: ' + codigo);
    return linhas.join('\n');
  }
  function atualizarPrevia(e) {
    conferirCampos();
    previa.textContent = mensagem();
    pronto.hidden = true;
    if (e && e.type === 'change' && e.target.type === 'radio') {
      animar(previa, [{ transform: 'scale(.98)' }, { transform: 'scale(1)' }], { duration: 260 });
    }
  }
  form.addEventListener('input', atualizarPrevia);
  form.addEventListener('change', atualizarPrevia);
  atualizarPrevia();

  // ---------- Resultado do quiz ----------
  // Os textos abaixo falam em nome da Dra. Ruth. Cada dificuldade tem o que fazer agora e como ela ajuda.
  var roteiro = ['Tema e projeto', 'Referencial teórico', 'Metodologia', 'Resultados', 'Revisão e formatação', 'Banca'];
  var conselhos = {
    'Não sei por onde começar': ['Escolha um recorte pequeno e escreva, em uma frase, a pergunta que o trabalho vai responder. O resto depende dela.', 'Defino o tema com você e organizo os objetivos e a ordem dos capítulos.'],
    'Travei e não consigo avançar': ['Volte ao objetivo do trabalho e liste o que este capítulo precisa responder. Depois, escreva uma resposta por vez.', 'Leio o que você já tem e comento, trecho por trecho, o que falta.'],
    'Não entendo a metodologia': ['Parta da sua pergunta de pesquisa. É ela que mostra se você precisa de entrevistas, de dados ou de uma revisão de literatura.', 'Defino com você o tipo de pesquisa e a coleta, e explico como justificar a escolha para a banca.'],
    'Meu orientador não responde': ['Mande poucas perguntas, por escrito, e diga até quando precisa da resposta. Se não funcionar, procure a coordenação do curso.', 'Oriento as próximas etapas e preparo com você o que levar ao seu orientador.'],
    'Recebi correções e não sei resolver': ['Separe as correções em duas listas, conteúdo e forma. Comece pelo conteúdo, porque ele muda o texto.', 'Explico o que cada correção pede e reviso os trechos que você ajustar.'],
    'As normas da ABNT': ['Comece pelas referências: toda citação do texto precisa estar na lista, e o contrário também. Margens e títulos vêm depois.', 'Reviso o texto e formato o arquivo na norma que a sua instituição pede.'],
    'Não sei montar os slides': ['Siga a ordem do trabalho: problema, objetivo, método, resultado e conclusão. Use tópicos curtos e explique com a sua voz.', 'Organizo os slides com base no seu trabalho e treino a apresentação com você.'],
    'Medo da banca': ['Estude o trabalho antes de decorar a apresentação. Escreva as perguntas que mais assustam e responda em voz alta.', 'Treino você para apresentar sem ler a tela e responder às perguntas.'],
    'Falta de tempo': ['Reserve horários curtos e fixos na semana, com uma tarefa definida para cada um. Assim você não abre o arquivo sem saber o que fazer.', 'Divido o trabalho em partes com você e digo o próximo passo a cada correção.']
  };
  function conselhoDoPrazo(prazo, faltam) {
    if (prazo === 'Ainda não sei') return 'Pergunte a data à coordenação do curso ainda esta semana. Sem ela, não dá para montar um cronograma.';
    if (faltam === 1) return prazo === 'Este mês' ? 'Feche os slides primeiro e use os dias que sobrarem para treinar em voz alta, com cronômetro.' : 'Há tempo para treinar com calma. Feche os slides cedo e ensaie com alguém fazendo perguntas.';
    if (prazo === 'Este mês') return faltam > 3 ? 'O prazo está apertado para ' + faltam + ' etapas. Confirme a data exata e pergunte ao curso se existe prorrogação.' : 'Divida o mês por semana e deixe os últimos dias só para a revisão.';
    if (prazo === 'De 1 a 3 meses') return 'Marque uma data para cada etapa já nesta semana, contando os dias que o seu orientador leva para responder.';
    return 'O prazo é bom se você começar agora. Marque uma entrega por etapa para não deixar tudo para o último mês.';
  }
  // Escreve o sumário do trabalho, com a etapa atual marcada, e devolve quantas etapas faltam.
  function montarRoteiro() {
    var etapa = respostas().etapa, pos = roteiro.indexOf(etapa), novo = etapa === 'Ainda não comecei';
    if (novo) pos = 0;
    var linhas = roteiro.map(function (t, i) { return { nome: (i + 1) + ' ' + t, estado: i < pos ? 'feita' : i === pos ? 'agora' : 'depois' }; });
    if (etapa === 'Correções do orientador') linhas = [{ nome: 'Correções', estado: 'agora' }].concat(linhas.slice(4));
    var lista = document.getElementById('roteiro');
    lista.replaceChildren();
    linhas.forEach(function (l) {
      var li = criar('li', l.estado);
      li.append(criar('span', '', l.nome), criar('i'), criar('small', '', l.estado === 'feita' ? 'já passou' : l.estado === 'agora' ? (novo ? 'comece aqui' : 'você está aqui') : etapa ? 'a fazer' : ''));
      lista.append(li);
    });
    return linhas.filter(function (l) { return l.estado !== 'feita'; }).length;
  }
  function montarResultado() {
    var r = respostas(), faltam = montarRoteiro();
    document.getElementById('resultado-titulo').textContent = r.etapa === 'Ainda não comecei' ? 'São ' + faltam + ' etapas até a banca'
      : faltam === 1 ? 'Só falta a banca' : 'Faltam ' + faltam + ' etapas';
    var c = conselhos[r.trava] || ['', ''], lista = document.getElementById('conselhos');
    lista.replaceChildren();
    [['Comece por aqui', c[0]], ['Sobre o prazo', conselhoDoPrazo(r.prazo, faltam)], ['Como eu ajudo', c[1]]].forEach(function (x) {
      if (x[1]) lista.append(criar('dt', '', x[0]), criar('dd', '', x[1]));
    });
  }
  function revelarResultado() {
    document.querySelectorAll('#roteiro li').forEach(function (li, i) {
      animar(li, [{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 340, delay: 120 + i * 70, fill: 'backwards' });
    });
    animar(document.querySelector('#resultado .balao'), [{ opacity: 0, transform: 'translateX(28px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 560, fill: 'backwards' });
  }
  // "Outra área" abre um campo para escrever o curso.
  var campoOutro = document.getElementById('outro');
  form.addEventListener('change', function (e) {
    if (e.target.name !== 'curso') return;
    campoOutro.hidden = form.curso_outro.disabled = e.target.value !== 'Outra';
    atualizarPrevia();
  });
  // Só aparecem as dificuldades que fazem sentido na etapa escolhida.
  function ajustarTravas() {
    var n = [].findIndex.call(form.querySelectorAll('[name=etapa]'), function (i) { return i.checked; });
    form.querySelectorAll('#travas label').forEach(function (l) {
      var fora = n >= 0 && l.dataset.para.indexOf(n) < 0, i = l.querySelector('input');
      l.hidden = i.disabled = fora;
      if (fora) i.checked = false;
    });
  }
  form.addEventListener('change', function (e) {
    if (e.target.name !== 'etapa') return;
    ajustarTravas();
    atualizarPrevia();
  });
  // Mostra no Tag Manager em qual pergunta as pessoas desistem. Cada uma conta uma vez.
  var medidas = {};
  function medir(pergunta) {
    if (!consentiu || !pergunta || medidas[pergunta]) return;
    medidas[pergunta] = true;
    window.dataLayer.push({ event: 'quiz', pergunta: pergunta });
  }

  // Uma pergunta por vez. Sem JavaScript, o formulário aparece inteiro.
  var perguntas = [].slice.call(form.querySelectorAll('.pergunta')), passo = 0;
  var andamento = document.getElementById('andamento'), voltar = document.getElementById('voltar'), enviar = document.getElementById('enviar');
  form.noValidate = true;
  form.classList.add('em-passos');
  andamento.hidden = false;
  document.getElementById('resultado').hidden = false;
  perguntas.forEach(function (p, i) {
    p.querySelector('.passo__titulo,label,legend').tabIndex = -1;
    if (i) andamento.appendChild(criar('i'));
  });
  function mostrarPasso(n, focar) {
    var lado = n < passo ? -1 : 1, atual = perguntas[n], fim = n === perguntas.length - 1;
    passo = n;
    perguntas.forEach(function (p) { p.hidden = p !== atual; });
    andamento.querySelectorAll('i').forEach(function (m, i) {
      m.className = i <= n ? 'feito' : '';
    });
    andamento.firstElementChild.textContent = fim ? 'Seu resultado' : 'Pergunta ' + (n + 1) + ' de ' + (perguntas.length - 1);
    form.classList.toggle('no-fim', fim);
    if (fim) montarResultado();
    voltar.hidden = n === 0;
    enviar.lastElementChild.textContent = fim ? 'Enviar pelo WhatsApp' : n === perguntas.length - 2 ? 'Ver o resultado' : 'Continuar';
    enviar.firstElementChild.style.display = fim ? '' : 'none';
    form.dispatchEvent(new CustomEvent('passo', { detail: { pergunta: atual.dataset.pergunta || '', fim: fim, focar: Boolean(focar) } }));
    if (!focar) return;
    pronto.hidden = true;
    var texto = !fim && matchMedia('(hover: hover)').matches && atual.querySelector('input[type=text]:not(:disabled)');
    (texto || atual.querySelector('.passo__titulo,label,legend')).focus({ preventScroll: true });
    if (fim) revelarResultado();
    animar(atual, [{ opacity: 0, transform: 'translateX(' + lado * 24 + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 300 });
  }
  function campoInvalido(p) {
    return [].find.call(p.querySelectorAll('input[required]'), function (i) { return !i.checkValidity(); });
  }
  function avancar() {
  if (perguntas[passo].dataset.pergunta === 'paginas') {
    var numeroPaginas = form.paginas_numero;
    var naoSeiPaginas = form.querySelector('input[name=paginas]:checked');
    numeroPaginas.setCustomValidity('');
    if (!naoSeiPaginas && !numeroPaginas.value.trim()) {
      numeroPaginas.setCustomValidity('Informe o número de páginas ou escolha "Não sei".');
      numeroPaginas.reportValidity();
      return false;
    }
    if (!naoSeiPaginas && !/^[0-9]+$/.test(numeroPaginas.value.trim())) {
      numeroPaginas.setCustomValidity('Informe apenas o número de páginas, por exemplo: 30.');
      numeroPaginas.reportValidity();
      return false;
    }
  }
    var ruim = campoInvalido(perguntas[passo]);
    if (ruim) ruim.reportValidity();
    else if (passo < perguntas.length - 1) {
      medir(perguntas[passo].dataset.pergunta);
      mostrarPasso(passo + 1, true);
    } else {
      var falta = perguntas.findIndex(campoInvalido);
      if (falta < 0) return true;
      mostrarPasso(falta, true);
    }
    return false;
  }
  voltar.addEventListener('click', function () { mostrarPasso(passo - 1, true); });
  // Toque em uma opção já avança. Com o teclado, as setas só trocam a opção.
  form.addEventListener('click', function (e) {
    if (e.target.type !== 'radio' || !e.detail) return;
    if (e.target.name === 'paginas') {
    var numeroPaginas = form.paginas_numero;
    if (numeroPaginas) { numeroPaginas.value = ''; numeroPaginas.setCustomValidity(''); }
  }
  if (e.target.name === 'curso' && e.target.value === 'Outra') {
      // O navegador dispara "change" depois do clique; o campo precisa estar visível para receber o foco.
      campoOutro.hidden = form.curso_outro.disabled = false;
      form.curso_outro.focus();
      return;
    }
    var daqui = passo;
    setTimeout(function () { if (passo === daqui && passo < perguntas.length - 1) avancar(); }, 260);
  });
  var campoPaginas = form.paginas_numero;
if (campoPaginas) campoPaginas.addEventListener('input', function () {
  campoPaginas.setCustomValidity('');
  var naoSei = form.querySelector('input[name=paginas]:checked');
  if (naoSei) naoSei.checked = false;
});

mostrarPasso(0);

  function ehClienteIdeal(c) {
    var i = LP.clienteIdeal || {}, regras = [['areas', c.area], ['etapas', c.etapa], ['travas', c.trava], ['prazos', c.prazo]]
      .filter(function (r) { return i[r[0]] && i[r[0]].length; });
    return regras.length > 0 && regras.every(function (r) { return i[r[0]].indexOf(r[1]) >= 0; });
  }
  function cookie(nome) {
    var m = document.cookie.match('(?:^|; )' + nome + '=([^;]*)');
    return m ? m[1] : '';
  }
  function guardar(c) {
    if (!LP.planilhaUrl) return;
    var corpo = JSON.stringify(c);
    // text/plain evita a checagem de CORS, que o Google Apps Script não responde.
    if (navigator.sendBeacon && navigator.sendBeacon(LP.planilhaUrl, new Blob([corpo], { type: 'text/plain;charset=utf-8' }))) return;
    fetch(LP.planilhaUrl, { method: 'POST', mode: 'no-cors', keepalive: true, body: corpo }).catch(function () {});
  }
  function avisarPlataformas(c, primeiroEnvio) {
    if (!consentiu || !primeiroEnvio) return;
    // O nome e o curso digitado não são enviados às plataformas.
    var perfil = { area: c.area, etapa: c.etapa, trava: c.trava, prazo: c.prazo };
    window.dataLayer.push(Object.assign({ event: 'contato', evento_id: c.codigo + '-lead' }, perfil));
    if (c.ideal) window.dataLayer.push(Object.assign({ event: 'cliente_ideal', evento_id: c.codigo + '-ideal' }, perfil));
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!avancar()) return;
    var r = respostas(), area = areaDo(r.curso);
    var c = {
      codigo: codigo, nome: r.nome, curso: r.curso, area: area, etapa: r.etapa, paginas: r.paginas, trava: r.trava, prazo: r.prazo, isca: r.isca,
      pagina: location.origin + location.pathname,
      origem: origem.utm_source || (origem.fbclid ? 'meta' : origem.gclid || origem.gbraid || origem.wbraid ? 'google' : 'direto'),
      campanha: origem.utm_campaign || '', consentiu: consentiu
    };
    c.ideal = ehClienteIdeal(c);
    var assinatura = [r.nome, r.curso, r.etapa, r.paginas, r.trava, r.prazo].join('|');
    if (assinatura !== ultimoEnvio) {
      avisarPlataformas(c, !ultimoEnvio);
      if (consentiu) {
        ['gclid', 'gbraid', 'wbraid'].forEach(function (k) { c[k] = origem[k] || ''; });
        c.fbc = cookie('_fbc') || origem.fbc || '';
        c.fbp = cookie('_fbp');
        c.navegador = navigator.userAgent;
      }
      guardar(c);
      ultimoEnvio = assinatura;
    }
    // Sem usar um link: o Analytics registra o endereço de links externos, e este leva o nome da pessoa.
    window.open(linkWhats(mensagem()), '_blank', 'noopener');
    pronto.hidden = false;
  });

  prontoLink.addEventListener('click', function () { location.href = linkWhats(mensagem()); });

  Object.assign(LP, {
    calmo: calmo, animar: animar, criar: criar, respostas: respostas, montarRoteiro: montarRoteiro
  });
})();
