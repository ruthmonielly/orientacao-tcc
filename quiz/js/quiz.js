// Quiz em tela cheia: a capa abre e o documento é preenchido a cada resposta.
// As perguntas, o resultado e o envio estão em contato.js.
(function () {
  var LP = window.LP, animar = LP.animar, calmo = LP.calmo;
  function el(id) { return document.getElementById(id); }
  var corpo = document.body, capa = el('capa'), quiz = el('quiz'), mesa = el('mesa'), doc = el('documento'), form = el('form');
  var roteiro = el('roteiro'), area = el('doc-area'), prazo = el('doc-prazo'), balao = el('comentario'), fala = el('fala'), depois = el('depois');
  var etapa = null, pergunta = 'curso', fim = false, relogio;

  // O que a Dra. Ruth comenta enquanto a pessoa responde
  var falas = {
    'Ainda não comecei': 'Boa hora para pedir ajuda: dá para acertar o tema desde o início.',
    'Tema e projeto': 'Um bom recorte agora evita refazer depois.',
    'Referencial teórico': 'Aqui, o que conta é ligar os autores à sua pergunta.',
    'Metodologia': 'A banca costuma perguntar por que você escolheu este caminho.',
    'Resultados': 'Agora é explicar o que os seus dados significam.',
    'Revisão e formatação': 'Falta pouco. É hora de olhar os detalhes.',
    'Banca': 'O texto já existe. Agora é treinar a fala.',
    'Correções do orientador': 'Correção faz parte. Vamos por ordem.'
  };
  function falaAtual() {
    var r = LP.respostas();
    if (r.trava) return 'Anotado. Falta só o prazo para eu dizer por onde começar.';
    if (r.etapa) return falas[r.etapa];
    if (r.curso) return 'Atendo ' + (form.curso.value === 'Outra' ? 'todas as áreas' : 'essa área') + ', da graduação ao doutorado.';
    return 'Responda e eu comento aqui.';
  }
  function dizer(texto) {
    if (fala.textContent === texto) return;
    fala.textContent = texto;
    animar(balao, [{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 420 });
  }
  function escrever(linha, texto) {
    var b = linha.lastElementChild;
    if (b.textContent === texto) return;
    b.textContent = texto;
    animar(b, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 520, easing: 'steps(14)' });
  }
  // No celular, a folha é maior que o espaço: ela desliza até o trecho da pergunta atual.
  function enquadrar() {
    var alvo = { curso: area, etapa: roteiro, trava: roteiro.querySelector('.agora') || roteiro, prazo: prazo }[pergunta];
    // O trecho fica no terço de cima, porque o comentário ocupa a parte de baixo.
    var y = fim ? 0 : alvo.offsetTop + Math.min(alvo.offsetHeight, 60) / 2 - mesa.clientHeight * 0.33;
    doc.style.transform = 'translateY(' + -Math.max(0, y) + 'px)';
  }
  function preencher() {
    var r = LP.respostas();
    escrever(area, r.curso === 'Outra' ? '' : r.curso);
    escrever(prazo, r.prazo);
    if (r.etapa !== etapa) {
      etapa = r.etapa;
      LP.montarRoteiro();
      if (etapa) animar(roteiro.querySelector('.agora'), [{ backgroundSize: '0 100%' }, { backgroundSize: '100% 100%' }], { duration: 520 });
    }
    dizer(falaAtual());
    enquadrar();
  }
  form.addEventListener('change', preencher);
  // O curso digitado aparece no documento letra por letra.
  form.curso_outro.addEventListener('input', function () { area.lastElementChild.textContent = LP.respostas().outro; });
  form.addEventListener('passo', function (e) {
    pergunta = e.detail.pergunta;
    fim = e.detail.fim;
    corpo.classList.toggle('no-resultado', fim);
    depois.hidden = !fim;
    if (fim) scrollTo({ top: 0, behavior: 'instant' });
    // Espera o clique terminar de marcar a resposta e a página se acomodar.
    clearTimeout(relogio);
    relogio = setTimeout(preencher);
  });
  new ResizeObserver(enquadrar).observe(mesa);
  preencher();

  // Abertura
  quiz.inert = true;
  el('comecar').addEventListener('click', function () {
    corpo.classList.remove('na-capa');
    corpo.classList.add('perguntando');
    quiz.inert = false;
    capa.inert = true;
    form.querySelector('legend').focus({ preventScroll: true });
    if (calmo.matches) capa.hidden = true;
    else capa.addEventListener('transitionend', function (e) { if (e.target === capa) capa.hidden = true; });
  });
  el('pedir').addEventListener('click', function (e) {
    e.preventDefault();
    form.nome.focus({ preventScroll: true });
    form.nome.scrollIntoView({ block: 'center' });
  });
})();
