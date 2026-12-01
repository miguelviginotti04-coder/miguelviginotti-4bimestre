// Array principal usado para armazenar as inscrições entre as subpáginas.
let inscricoes = JSON.parse(
  localStorage.getItem("arenaPrimeInscricoes") || "[]",
);

const form = document.getElementById("formInscricao");
const feedback = document.getElementById("formFeedback");

function mostrarMensagem(mensagem, tipo) {
  feedback.textContent = mensagem;
  feedback.className = `alert alert-${tipo}`;
  feedback.classList.remove("d-none");
}

function limparErro(campo) {
  campo.classList.remove("is-invalid");
  const erro = document.getElementById(`erro-${campo.id}`);
  if (erro) erro.textContent = "";
}

function mostrarErro(campo, mensagem) {
  campo.classList.add("is-invalid");
  const erro = document.getElementById(`erro-${campo.id}`);
  if (erro) erro.textContent = mensagem;
}

function validarFormulario() {
  const ids = [
    "nome",
    "idade",
    "telefone",
    "modalidade",
    "nivel",
    "plano",
    "horario",
  ];
  const campos = ids.map((id) => document.getElementById(id));
  campos.forEach(limparErro);
  let primeiroErro = null,
    valido = true;
  const erro = (campo, msg) => {
    mostrarErro(campo, msg);
    valido = false;
    primeiroErro = primeiroErro || campo;
  };

  if (campos[0].value.trim().length < 3)
    erro(campos[0], "Informe seu nome completo.");
  const idade = Number(campos[1].value);
  if (!idade || idade < 10 || idade > 100)
    erro(campos[1], "Informe uma idade válida entre 10 e 100 anos.");
  const telefone = campos[2].value.replace(/\D/g, "");
  if (telefone.length < 10 || telefone.length > 11)
    erro(campos[2], "Informe um telefone válido com DDD.");
  campos.slice(3).forEach((campo) => {
    if (!campo.value) erro(campo, "Selecione uma opção válida.");
  });

  if (!valido) {
    mostrarMensagem(
      "Preencha corretamente todos os campos obrigatórios.",
      "danger",
    );
    primeiroErro?.focus();
  } else feedback?.classList.add("d-none");

  return valido;
}

function cadastrarInscricao(event) {
  event.preventDefault();
  if (!validarFormulario()) return;
  const nova = {
    id: Date.now(),
    nome: document.getElementById("nome").value.trim(),
    idade: document.getElementById("idade").value,
    telefone: document.getElementById("telefone").value.trim(),
    modalidade: document.getElementById("modalidade").value,
    nivel: document.getElementById("nivel").value,
    plano: document.getElementById("plano").value,
    horario: document.getElementById("horario").value,
  };
  inscricoes.push(nova);
  localStorage.setItem("arenaPrimeInscricoes", JSON.stringify(inscricoes));
  form.reset();
  sessionStorage.setItem(
    "arenaPrimeFeedback",
    "Inscrição realizada com sucesso! Bem-vindo à Arena Viginotti.",
  );
  location.href = "participantes.html";
}

function renderizarInscricoes() {
  const lista = document.getElementById("listaInscritos");
  if (!lista) return;
  if (!inscricoes.length) {
    lista.innerHTML =
      '<div class="empty-state">Nenhuma inscrição realizada ainda. Seja o primeiro participante!</div>';
    return;
  }
  lista.innerHTML = inscricoes
    .map(
      (i) =>
        `<div class="col-md-6 col-lg-4"><article class="participant-card"><h3>${i.nome}</h3><p>Idade: ${i.idade} anos</p><p>Modalidade: ${i.modalidade}</p><p>Nível: ${i.nivel}</p><p>Plano: ${i.plano}</p><p>Horário: ${i.horario}</p><button type="button" class="remove-button" data-id="${i.id}">Remover inscrição</button></article></div>`,
    )
    .join("");
  lista
    .querySelectorAll(".remove-button")
    .forEach((b) => (b.onclick = () => removerInscricao(Number(b.dataset.id))));
}

function atualizarIndicadores() {
  const total = document.getElementById("totalInscritos");
  if (!total) return;
  document.getElementById("totalInscritos").textContent = inscricoes.length;
  document.getElementById("totalFutevolei").textContent = inscricoes.filter(
    (i) => i.modalidade === "Futevôlei" || i.modalidade === "Ambas",
  ).length;
  document.getElementById("totalAltinha").textContent = inscricoes.filter(
    (i) => i.modalidade === "Altinha" || i.modalidade === "Ambas",
  ).length;
}

function removerInscricao(id) {
  inscricoes = inscricoes.filter((i) => i.id !== id);
  localStorage.setItem("arenaPrimeInscricoes", JSON.stringify(inscricoes));
  renderizarInscricoes();
  atualizarIndicadores();
  mostrarMensagem?.("Inscrição removida com sucesso.", "warning");
}

function limparFormulario() {
  form?.reset();
  form
    ?.querySelectorAll(".is-invalid")
    .forEach((c) => c.classList.remove("is-invalid"));
}

// Preenche automaticamente modalidade ou plano ao clicar nos cards e planos.
function configurarSelecaoAutomatica() {
  document.querySelectorAll(".selection-button").forEach(
    (b) =>
      (b.onclick = () => {
        document.getElementById("modalidade").value = b.dataset.modalidade;
        document
          .getElementById("inscricao")
          ?.scrollIntoView({ behavior: "smooth" });
      }),
  );
  document.querySelectorAll(".plan-button").forEach(
    (b) =>
      (b.onclick = () => {
        const plano = b.dataset.plano;
        document.getElementById("plano").value = plano;
        document.getElementById("modalidade").value = {
          "Plano Futevôlei": "Futevôlei",
          "Plano Altinha": "Altinha",
          "Plano Completo": "Ambas",
        }[plano];
        document
          .querySelectorAll(".plan-card")
          .forEach((c) => c.classList.remove("is-selected"));
        b.closest(".plan-card")?.classList.add("is-selected");
        document
          .getElementById("inscricao")
          ?.scrollIntoView({ behavior: "smooth" });
      }),
  );
}

// Interação adicional: animações ativadas enquanto as seções aparecem na tela.
function configurarAnimacoes() {
  const elementos = document.querySelectorAll(
    ".sport-card,.level-card,.plan-card,.stat-card,.inscription-wrap,.section-heading,.section-title",
  );
  elementos.forEach((e, i) => {
    e.classList.add("reveal");
    if (i % 3) e.classList.add(`reveal-delay-${i % 3}`);
  });
  if (!("IntersectionObserver" in window)) {
    elementos.forEach((e) => e.classList.add("visible"));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          obs.unobserve(e.target);
        }
      }),
    { threshold: 0.12 },
  );
  elementos.forEach((e) => obs.observe(e));
}

// Destaca no menu a seção que estiver em destaque na tela.
function configurarNavegacaoAtiva() {
  const secoes = document.querySelectorAll("main section[id]"),
    links = document.querySelectorAll("#menuPrincipal .nav-link");
  if (!("IntersectionObserver" in window)) return;
  const obs = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting)
          links.forEach((l) =>
            l.classList.toggle(
              "active",
              l.getAttribute("href") === `#${e.target.id}`,
            ),
          );
      }),
    { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
  );
  secoes.forEach((s) => obs.observe(s));
}

// Aplica máscara simples de telefone durante a digitação.
function configurarMascaraTelefone() {
  const t = document.getElementById("telefone");
  if (!t) return;
  t.oninput = () => {
    let d = t.value.replace(/\D/g, "").slice(0, 11);
    t.value =
      d.length > 10
        ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
        : d.length > 6
          ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
          : d.length > 2
            ? `(${d.slice(0, 2)}) ${d.slice(2)}`
            : d
              ? `(${d}`
              : "";
  };
}

// Fecha o menu móvel depois que um link é escolhido.
function configurarMenuMobile() {
  document.querySelectorAll("#menu .nav-link,#menuPrincipal .nav-link").forEach(
    (l) =>
      (l.onclick = () => {
        const m =
          document.getElementById("menu") ||
          document.getElementById("menuPrincipal");
        if (window.bootstrap && m?.classList.contains("show"))
          bootstrap.Collapse.getOrCreateInstance(m).hide();
      }),
  );
}
function preencherDadosDaUrl() {
  const p = new URLSearchParams(location.search),
    m = document.getElementById("modalidade"),
    pl = document.getElementById("plano");
  if (p.get("modalidade") && m) m.value = p.get("modalidade");
  if (p.get("plano") && pl) pl.value = p.get("plano");
}

if (form) {
  form.addEventListener("submit", cadastrarInscricao);
}

configurarSelecaoAutomatica();
configurarAnimacoes();
configurarNavegacaoAtiva();
configurarMascaraTelefone();
preencherDadosDaUrl();

const feedbackSalvo = sessionStorage.getItem("arenaPrimeFeedback");
if (
  feedbackSalvo &&
  document.getElementById("formFeedback") &&
  window.location.pathname.includes("participantes.html")
) {
  mostrarMensagem(feedbackSalvo, "success");
  sessionStorage.removeItem("arenaPrimeFeedback");
}

configurarMenuMobile();
renderizarInscricoes();
atualizarIndicadores();
