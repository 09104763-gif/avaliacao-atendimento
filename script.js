let notaSelecionada = 0;
let motivoSelecionado = "";
let wakeLock = null;

// ======================================================
// CONFIGURAÇÃO DO SUPABASE
// ======================================================

const SUPABASE_URL = "https://mbahrexbdjiafiptdkti.supabase.co";
const SUPABASE_KEY =
  "sb_publishable_cTxEAMs58WiMPVgV2jCS0w_MlOTUm4h";


// ======================================================
// IDENTIFICAÇÃO DO SETOR PELA URL
// ======================================================

const parametros = new URLSearchParams(window.location.search);
const setorRecebido = parametros.get("setor");
const setor = formatarSetor(setorRecebido);


// ======================================================
// MANTER A TELA DO TABLET LIGADA
// ======================================================

async function manterTelaLigada() {

  if (!("wakeLock" in navigator)) {
    console.log("Wake Lock não suportado neste navegador.");
    return;
  }

  try {

    wakeLock = await navigator.wakeLock.request("screen");

    console.log("Tela mantida ativa.");

    wakeLock.addEventListener("release", () => {
      console.log("Wake Lock foi liberado.");
    });

  } catch (erro) {

    console.log(
      "Não foi possível manter a tela ativa:",
      erro
    );

  }
}


// Tenta manter a tela ligada assim que a página é aberta

manterTelaLigada();


// Se o navegador perder o Wake Lock,
// tenta ativá-lo novamente quando a página voltar

document.addEventListener(
  "visibilitychange",
  async () => {

    if (
      document.visibilityState === "visible" &&
      (!wakeLock || wakeLock.released)
    ) {

      await manterTelaLigada();

    }

  }
);


// ======================================================
// LOGO SENAI
// ======================================================

function logoSenai() {

  return `
    <img
      src="logo-senai.png"
      alt="Logo SENAI"
      class="logo"
    >
  `;

}


// ======================================================
// RECEBE A NOTA ESCOLHIDA
// ======================================================

function avaliar(nota) {

  notaSelecionada = nota;
  motivoSelecionado = "";

  if (nota <= 3) {

    mostrarMotivosNegativos();

  } else {

    mostrarMotivosPositivos();

  }

}


// ======================================================
// MOTIVOS DAS AVALIAÇÕES NEGATIVAS
// ======================================================

function mostrarMotivosNegativos() {

  const container = document.querySelector(".container");

  container.innerHTML = `

    ${logoSenai()}

    <h2>O que podemos melhorar?</h2>

    <div class="motivos">

      <button
        onclick="selecionarMotivo('Tempo de espera')">
        Tempo de espera
      </button>

      <button
        onclick="selecionarMotivo('Cordialidade no atendimento')">
        Cordialidade no atendimento
      </button>

      <button
        onclick="selecionarMotivo('Clareza das informações')">
        Clareza das informações
      </button>

      <button
        onclick="selecionarMotivo('Problema não resolvido')">
        Problema não resolvido
      </button>

      <button
        onclick="selecionarMotivo('Organização')">
        Organização
      </button>

      <button
        onclick="selecionarMotivo('Outro')">
        Outro
      </button>

    </div>

  `;

}


// ======================================================
// MOTIVOS DAS AVALIAÇÕES POSITIVAS
// ======================================================

function mostrarMotivosPositivos() {

  const container = document.querySelector(".container");

  container.innerHTML = `

    ${logoSenai()}

    <h2>O que você mais gostou no atendimento?</h2>

    <div class="motivos">

      <button
        onclick="selecionarMotivo('Agilidade no atendimento')">
        Agilidade no atendimento
      </button>

      <button
        onclick="selecionarMotivo('Cordialidade no atendimento')">
        Cordialidade no atendimento
      </button>

      <button
        onclick="selecionarMotivo('Clareza das informações')">
        Clareza das informações
      </button>

      <button
        onclick="selecionarMotivo('Problema resolvido')">
        Problema resolvido
      </button>

      <button
        onclick="selecionarMotivo('Organização')">
        Organização
      </button>

      <button
        onclick="selecionarMotivo('Outro')">
        Outro
      </button>

    </div>

  `;

}


// ======================================================
// SELECIONA O MOTIVO
// ======================================================

function selecionarMotivo(motivo) {

  motivoSelecionado = motivo;

  mostrarComentario();

}


// ======================================================
// TELA DE COMENTÁRIO
// ======================================================

function mostrarComentario() {

  const container = document.querySelector(".container");

  container.innerHTML = `

    ${logoSenai()}

    <h2>Deseja deixar um comentário?</h2>

    <textarea
      id="comentario"
      placeholder="Digite seu comentário..."
      rows="5">
    </textarea>

    <div class="botoes-comentario">

      <button onclick="enviarAvaliacao()">
        Enviar
      </button>

      <button onclick="enviarSemComentario()">
        Pular
      </button>

    </div>

  `;

}


// ======================================================
// ENVIO COM COMENTÁRIO
// ======================================================

function enviarAvaliacao() {

  const campoComentario =
    document.getElementById("comentario");

  const comentario =
    campoComentario.value.trim();

  finalizarAvaliacao(comentario);

}


// ======================================================
// ENVIO SEM COMENTÁRIO
// ======================================================

function enviarSemComentario() {

  finalizarAvaliacao("");

}


// ======================================================
// FINALIZA A AVALIAÇÃO
// ======================================================

async function finalizarAvaliacao(comentario) {

  const avaliacao =
    criarPacoteAvaliacao(comentario);

  console.log("PACOTE DA AVALIAÇÃO:");

  console.log(avaliacao);

  const sucesso =
    await enviarParaSupabase(avaliacao);

  if (sucesso) {

    mostrarAgradecimento();

  } else {

    mostrarErro();

  }

}


// ======================================================
// MONTA OS DADOS QUE SERÃO ENVIADOS
// ======================================================

function criarPacoteAvaliacao(comentario) {

  return {

    setor: setor,

    nota: notaSelecionada,

    classificacao:
      obterClassificacao(notaSelecionada),

    motivo: motivoSelecionado,

    comentario: comentario

  };

}


// ======================================================
// ENVIA PARA O SUPABASE
// ======================================================

async function enviarParaSupabase(avaliacao) {

  try {

    const resposta = await fetch(

      `${SUPABASE_URL}/rest/v1/avaliacoes`,

      {

        method: "POST",

        headers: {

          "Content-Type": "application/json",

          "apikey": SUPABASE_KEY,

          "Prefer": "return=minimal"

        },

        body: JSON.stringify(avaliacao)

      }

    );


    if (!resposta.ok) {

      const erro =
        await resposta.text();

      console.error(
        "Erro do Supabase:"
      );

      console.error(erro);

      return false;

    }


    console.log(
      "Avaliação salva com sucesso!"
    );

    return true;


  } catch (erro) {

    console.error(
      "Erro de conexão:"
    );

    console.error(erro);

    return false;

  }

}


// ======================================================
// CLASSIFICAÇÃO DA NOTA
// ======================================================

function obterClassificacao(nota) {

  switch (nota) {

    case 1:
      return "Péssimo";

    case 2:
      return "Ruim";

    case 3:
      return "Regular";

    case 4:
      return "Bom";

    case 5:
      return "Excelente";

    default:
      return "";

  }

}


// ======================================================
// FORMATA O SETOR RECEBIDO PELA URL
// ======================================================

function formatarSetor(setorRecebido) {

  const setores = {

    supervisao: "Pedagogia",

    pedagogia: "Pedagogia",

    secretaria: "Secretaria",

    biblioteca: "Biblioteca",

    coordenacao: "Coordenação",

    portaria: "Portaria"

  };


  if (!setorRecebido) {

    return "Não informado";

  }


  const setorFormatado =
    setores[setorRecebido.toLowerCase()];


  return setorFormatado ||
    setorRecebido;

}


// ======================================================
// TELA DE AGRADECIMENTO
// ======================================================

function mostrarAgradecimento() {

  const container =
    document.querySelector(".container");


  container.innerHTML = `

    ${logoSenai()}

    <h2>
      Obrigado pela sua avaliação!
    </h2>

    <p>
      Sua opinião é muito importante para nós.
    </p>

  `;


  setTimeout(() => {

    location.reload();

  }, 3000);

}


// ======================================================
// TELA DE ERRO
// ======================================================

function mostrarErro() {

  const container =
    document.querySelector(".container");


  container.innerHTML = `

    ${logoSenai()}

    <h2>
      Não foi possível registrar a avaliação.
    </h2>

    <p>
      Tente novamente em alguns instantes.
    </p>

  `;


  setTimeout(() => {

    location.reload();

  }, 4000);

}
