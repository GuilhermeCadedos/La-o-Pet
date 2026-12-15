const faixaDeCards = document.querySelector(".card-track");
const grupoOriginal = faixaDeCards?.querySelector(".card-group");
const dialogoAdocao = document.querySelector("#formulario-adocao");
const formularioInscricao = document.querySelector("#formulario-inscricao");
const containerCards = document.querySelector(".card-container");
const campoAnimal = document.querySelector("#animal-escolhido");
const mensagemFormulario = document.querySelector("#mensagem-formulario");
const mensagemSemAnimais = document.querySelector("#mensagem-sem-animais");
const anoAtual = document.querySelector("#ano-atual");
let grupoDuplicado;
let filtroAtual = "todos";

if (faixaDeCards && grupoOriginal) {
  grupoDuplicado = grupoOriginal.cloneNode(true);
  grupoDuplicado.setAttribute("aria-hidden", "true");
  grupoDuplicado.inert = true;
  grupoDuplicado.querySelectorAll("[id]").forEach((elemento) => {
    elemento.removeAttribute("id");
  });
  faixaDeCards.appendChild(grupoDuplicado);
}

function aplicarFiltro(filtro) {
  filtroAtual = filtro;
  let quantidadeVisivel = 0;
  const grupos = [grupoOriginal, grupoDuplicado].filter(Boolean);

  grupos.forEach((grupo) => {
    grupo.querySelectorAll(".card").forEach((cartao) => {
      const especie = cartao.dataset.especie;
      const favorito =
        cartao
          .querySelector(".botao-favorito")
          ?.getAttribute("aria-pressed") === "true";
      const deveExibir =
        filtro === "todos" ||
        filtro === especie ||
        (filtro === "favoritos" && favorito);

      cartao.hidden = !deveExibir;

      if (grupo === grupoOriginal && deveExibir) {
        quantidadeVisivel += 1;
      }
    });
  });

  if (mensagemSemAnimais) {
    mensagemSemAnimais.hidden = quantidadeVisivel > 0;
  }

  containerCards?.classList.toggle(
    "animacao-pausada",
    filtro !== "todos" || Boolean(dialogoAdocao?.open),
  );
}

aplicarFiltro("todos");

document.querySelectorAll("[data-filtro-animal]").forEach((link) => {
  link.addEventListener("click", () => {
    aplicarFiltro(link.dataset.filtroAnimal);
  });
});

if (anoAtual) {
  anoAtual.textContent = new Date().getFullYear();
}

containerCards?.addEventListener("click", (evento) => {
  const botaoFavorito = evento.target.closest(".botao-favorito");

  if (botaoFavorito) {
    if (botaoFavorito.closest('[aria-hidden="true"]')) {
      return;
    }

    const cartao = botaoFavorito.closest(".card");
    const nomeAnimal = cartao?.querySelector("h2")?.textContent.trim();
    const indiceCartao = grupoOriginal
      ? [...grupoOriginal.children].indexOf(cartao)
      : -1;
    const botaoEspelhado =
      indiceCartao >= 0
        ? grupoDuplicado?.children[indiceCartao]?.querySelector(".botao-favorito")
        : null;
    const foiFavorito = botaoFavorito.getAttribute("aria-pressed") === "true";
    const novoEstado = !foiFavorito;
    const botoesParaAtualizar = [botaoFavorito, botaoEspelhado].filter(Boolean);

    botoesParaAtualizar.forEach((botao) => {
      botao.setAttribute("aria-pressed", String(novoEstado));
      botao.setAttribute(
        "aria-label",
        `${novoEstado ? "Remover" : "Adicionar"} ${nomeAnimal} ${
          novoEstado ? "dos" : "aos"
        } favoritos`,
      );
      botao.querySelector("span").textContent = novoEstado ? "♥" : "♡";
    });

    aplicarFiltro(filtroAtual);
    return;
  }

  const botaoAgendar = evento.target.closest(
    ".agendar-pink-card, .agendar-blue-card",
  );

  if (!botaoAgendar || botaoAgendar.closest('[aria-hidden="true"]')) {
    return;
  }

  const cartao = botaoAgendar.closest(".card");
  const nomeAnimal = cartao?.querySelector("h2")?.textContent.trim();

  if (!dialogoAdocao || !campoAnimal || !mensagemFormulario || !nomeAnimal) {
    return;
  }

  campoAnimal.value = nomeAnimal;
  mensagemFormulario.textContent = "";
  containerCards?.classList.add("animacao-pausada");
  dialogoAdocao.showModal();
  document.querySelector("#nome").focus();
});

dialogoAdocao?.addEventListener("close", () => {
  containerCards?.classList.toggle("animacao-pausada", filtroAtual !== "todos");
});

document
  .querySelector(".fechar-formulario")
  ?.addEventListener("click", () => dialogoAdocao?.close());

formularioInscricao?.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const animal = campoAnimal.value;
  formularioInscricao.reset();
  campoAnimal.value = animal;
  mensagemFormulario.textContent =
    `Formulário preenchido para ${animal}. Este site ainda não envia os dados; ` +
    "entre em contato com a equipe para concluir sua inscrição.";
});