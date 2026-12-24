// Gerador de Currículo Online: formulário (dados pessoais, resumo,
// experiências e formação com blocos dinâmicos, habilidades/idiomas em texto
// livre separado por vírgula) que renderiza uma prévia de currículo ao vivo
// a cada input digitado (atualizarPreview()). O "salvar como PDF" é o
// Ctrl+P/Cmd+P nativo do navegador — o CSS @media print em curriculo.css
// isola só a .curriculo-preview na hora de imprimir. 100% client-side, sem
// lib externa de PDF.

(function () {

  const form = document.getElementById("curriculoForm");
  const preview = document.getElementById("curriculoPreview");
  const experienciasContainer = document.getElementById("experienciasContainer");
  const formacaoContainer = document.getElementById("formacaoContainer");
  const addExperienciaBtn = document.getElementById("addExperiencia");
  const addFormacaoBtn = document.getElementById("addFormacao");
  const btnImprimir = document.getElementById("btnImprimir");

  let experienciaCount = 0;
  let formacaoCount = 0;

  // Escapa o texto digitado antes de jogar no innerHTML da prévia, pra um
  // "<" ou "&" no meio do currículo não quebrar a marcação.
  function escapeHtml(str) {
    return (str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function bindRemove(bloco) {
    const btn = bloco.querySelector(".curriculo-remove-btn");
    btn.addEventListener("click", () => {
      bloco.remove();
      atualizarPreview();
    });
  }

  // Escuta "input" em todos os campos do bloco recém-criado — é assim que a
  // prévia reage em tempo real também dentro de blocos dinâmicos.
  function bindInputs(bloco) {
    bloco.querySelectorAll(".tool-input").forEach((el) => {
      el.addEventListener("input", atualizarPreview);
    });
  }

  function criarBlocoExperiencia() {
    experienciaCount++;
    const div = document.createElement("div");
    div.className = "curriculo-bloco tool-subcard";
    div.innerHTML =
      '<div class="curriculo-bloco-header">' +
        '<h3>Experiência ' + experienciaCount + '</h3>' +
        '<button type="button" class="curriculo-remove-btn" aria-label="Remover experiência">' +
          '<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;vertical-align:-.15em"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="tool-field">' +
        '<label>Empresa</label>' +
        '<input type="text" class="tool-input exp-empresa" placeholder="Nome da empresa">' +
      '</div>' +
      '<div class="tool-field">' +
        '<label>Cargo</label>' +
        '<input type="text" class="tool-input exp-cargo" placeholder="Cargo ocupado">' +
      '</div>' +
      '<div class="tool-field">' +
        '<label>Período</label>' +
        '<input type="text" class="tool-input exp-periodo" placeholder="Ex: Jan/2020 - Atual">' +
      '</div>' +
      '<div class="tool-field">' +
        '<label>Descrição</label>' +
        '<textarea class="tool-input exp-descricao" rows="3" placeholder="Principais atividades e resultados"></textarea>' +
      '</div>';

    experienciasContainer.appendChild(div);
    bindRemove(div);
    bindInputs(div);
  }

  function criarBlocoFormacao() {
    formacaoCount++;
    const div = document.createElement("div");
    div.className = "curriculo-bloco tool-subcard";
    div.innerHTML =
      '<div class="curriculo-bloco-header">' +
        '<h3>Formação ' + formacaoCount + '</h3>' +
        '<button type="button" class="curriculo-remove-btn" aria-label="Remover formação">' +
          '<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;vertical-align:-.15em"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="tool-field">' +
        '<label>Instituição</label>' +
        '<input type="text" class="tool-input form-instituicao" placeholder="Nome da instituição">' +
      '</div>' +
      '<div class="tool-field">' +
        '<label>Curso</label>' +
        '<input type="text" class="tool-input form-curso" placeholder="Ex: Ensino Médio Completo">' +
      '</div>' +
      '<div class="tool-field">' +
        '<label>Período</label>' +
        '<input type="text" class="tool-input form-periodo" placeholder="Ex: 2018 - 2022">' +
      '</div>';

    formacaoContainer.appendChild(div);
    bindRemove(div);
    bindInputs(div);
  }

  function coletarExperiencias() {
    return Array.from(experienciasContainer.querySelectorAll(".curriculo-bloco"))
      .map((bloco) => ({
        empresa: bloco.querySelector(".exp-empresa").value.trim(),
        cargo: bloco.querySelector(".exp-cargo").value.trim(),
        periodo: bloco.querySelector(".exp-periodo").value.trim(),
        descricao: bloco.querySelector(".exp-descricao").value.trim()
      }))
      .filter((exp) => exp.empresa || exp.cargo || exp.periodo || exp.descricao);
  }

  function coletarFormacoes() {
    return Array.from(formacaoContainer.querySelectorAll(".curriculo-bloco"))
      .map((bloco) => ({
        instituicao: bloco.querySelector(".form-instituicao").value.trim(),
        curso: bloco.querySelector(".form-curso").value.trim(),
        periodo: bloco.querySelector(".form-periodo").value.trim()
      }))
      .filter((f) => f.instituicao || f.curso || f.periodo);
  }

  // Habilidades e idiomas usam o mesmo padrão: texto livre separado por
  // vírgula, que vira uma lista de chips na prévia.
  function coletarTags(valor) {
    return (valor || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function atualizarPreview() {
    const nome = document.getElementById("nomeCompleto").value.trim();
    const cargoTitulo = document.getElementById("cargoTitulo").value.trim();
    const email = document.getElementById("email").value.trim();
    const telefone = document.getElementById("telefone").value.trim();
    const cidadeUf = document.getElementById("cidadeUf").value.trim();
    const linkedin = document.getElementById("linkedin").value.trim();
    const portfolio = document.getElementById("portfolio").value.trim();
    const objetivo = document.getElementById("objetivo").value.trim();
    const resumo = document.getElementById("resumo").value.trim();
    const habilidades = coletarTags(document.getElementById("habilidades").value);
    const idiomas = coletarTags(document.getElementById("idiomas").value);
    const experiencias = coletarExperiencias();
    const formacoes = coletarFormacoes();

    const contatoPartes = [];
    if (email) contatoPartes.push('<span><svg viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;vertical-align:-.15em"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>' + escapeHtml(email) + '</span>');
    if (telefone) contatoPartes.push('<span><svg viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;vertical-align:-.15em"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' + escapeHtml(telefone) + '</span>');
    if (cidadeUf) contatoPartes.push('<span><svg viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;vertical-align:-.15em"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>' + escapeHtml(cidadeUf) + '</span>');
    if (linkedin) contatoPartes.push('<span><svg viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="currentColor" aria-hidden="true" style="flex-shrink:0;vertical-align:-.15em"><path d="M4.98 3.5C4.98 4.88 3.86 6 2.48 6S0 4.88 0 3.5 1.12 1 2.48 1s2.5 1.12 2.5 2.5zM0 8h5v16H0V8zm7.5 0h4.7v2.2h.07c.65-1.23 2.24-2.5 4.6-2.5 4.92 0 5.83 3.23 5.83 7.42V24h-5V15.6c0-2-.03-4.6-2.8-4.6-2.8 0-3.2 2.2-3.2 4.45V24h-5V8z"/></svg>' + escapeHtml(linkedin) + '</span>');
    if (portfolio) contatoPartes.push('<span><svg viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;vertical-align:-.15em"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/></svg>' + escapeHtml(portfolio) + '</span>');

    let html = "";

    html += '<header class="cv-header">';
    html += '<h1>' + (nome ? escapeHtml(nome) : "Seu Nome") + '</h1>';
    if (cargoTitulo) html += '<p class="cv-titulo">' + escapeHtml(cargoTitulo) + '</p>';
    if (contatoPartes.length) html += '<div class="cv-contato">' + contatoPartes.join("") + '</div>';
    html += '</header>';

    if (objetivo) {
      html +=
        '<section class="cv-section">' +
          '<h2>Objetivo</h2>' +
          '<p class="cv-resumo">' + escapeHtml(objetivo).replace(/\n/g, "<br>") + '</p>' +
        '</section>';
    }

    if (resumo) {
      html +=
        '<section class="cv-section">' +
          '<h2>Resumo Profissional</h2>' +
          '<p class="cv-resumo">' + escapeHtml(resumo).replace(/\n/g, "<br>") + '</p>' +
        '</section>';
    }

    if (experiencias.length) {
      html += '<section class="cv-section"><h2>Experiência Profissional</h2>';
      experiencias.forEach((exp) => {
        const titulo = escapeHtml(exp.cargo || "Cargo") + (exp.empresa ? " — " + escapeHtml(exp.empresa) : "");
        html +=
          '<div class="cv-item">' +
            '<div class="cv-item-topo">' +
              '<strong>' + titulo + '</strong>' +
              (exp.periodo ? '<span class="cv-periodo">' + escapeHtml(exp.periodo) + '</span>' : "") +
            '</div>' +
            (exp.descricao ? '<p>' + escapeHtml(exp.descricao).replace(/\n/g, "<br>") + '</p>' : "") +
          '</div>';
      });
      html += '</section>';
    }

    if (formacoes.length) {
      html += '<section class="cv-section"><h2>Formação Acadêmica</h2>';
      formacoes.forEach((f) => {
        const titulo = escapeHtml(f.curso || "Curso") + (f.instituicao ? " — " + escapeHtml(f.instituicao) : "");
        html +=
          '<div class="cv-item">' +
            '<div class="cv-item-topo">' +
              '<strong>' + titulo + '</strong>' +
              (f.periodo ? '<span class="cv-periodo">' + escapeHtml(f.periodo) + '</span>' : "") +
            '</div>' +
          '</div>';
      });
      html += '</section>';
    }

    if (habilidades.length) {
      html +=
        '<section class="cv-section">' +
          '<h2>Habilidades</h2>' +
          '<div class="cv-chips">' + habilidades.map((h) => '<span class="cv-chip">' + escapeHtml(h) + '</span>').join("") + '</div>' +
        '</section>';
    }

    if (idiomas.length) {
      html +=
        '<section class="cv-section">' +
          '<h2>Idiomas</h2>' +
          '<div class="cv-chips">' + idiomas.map((i) => '<span class="cv-chip">' + escapeHtml(i) + '</span>').join("") + '</div>' +
        '</section>';
    }

    preview.innerHTML = html;
  }

  // Campos estáticos (dados pessoais, objetivo, resumo, habilidades, idiomas)
  // — bind ANTES de criar os primeiros blocos dinâmicos, pra não
  // selecionar/duplicar listener nos inputs de dentro de
  // experienciasContainer/formacaoContainer.
  form.querySelectorAll(".tool-input").forEach((el) => {
    el.addEventListener("input", atualizarPreview);
  });

  // Botões "Usar exemplo": preenchem o campo com um texto pronto pra quem
  // não sabe por onde começar (comum em quem busca o primeiro emprego),
  // deixando livre pra editar depois.
  form.querySelectorAll(".curriculo-exemplo-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const campo = document.getElementById(btn.dataset.target);
      campo.value = btn.dataset.exemplo;
      campo.dispatchEvent(new Event("input"));
      campo.focus();
    });
  });

  addExperienciaBtn.addEventListener("click", () => {
    criarBlocoExperiencia();
    atualizarPreview();
  });

  addFormacaoBtn.addEventListener("click", () => {
    criarBlocoFormacao();
    atualizarPreview();
  });

  btnImprimir.addEventListener("click", () => {
    window.print();
  });

  // Estado inicial: só 1 bloco de formação já visível. Experiência começa
  // vazia (com a dica "sem experiência ainda?" acima) pra não parecer
  // obrigatória pra quem está buscando o primeiro emprego.
  criarBlocoFormacao();
  atualizarPreview();

})();
