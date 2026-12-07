let wakeLock = null;

async function manterTelaLigada() {
  if (!("wakeLock" in navigator)) {
    console.log("Wake Lock não suportado.");
    return;
  }

  try {
    wakeLock = await navigator.wakeLock.request("screen");
    console.log("Tela mantida ativa.");
  } catch (erro) {
    console.log("Erro ao ativar Wake Lock:", erro);
  }
}

document.addEventListener("visibilitychange", async () => {
  if (
    document.visibilityState === "visible" &&
    (!wakeLock || wakeLock.released)
  ) {
    await manterTelaLigada();
  }
});

manterTelaLigada();
let notaSelecionada = 0;
let motivoSelecionado = "";

// ================================
// CONFIGURAÇÃO DO SUPABASE
// ================================

const SUPABASE_URL = "https://mbahrexbdjiafiptdkti.supabase.co";
const SUPABASE_KEY = "sb_publishable_cTxEAMs58WiMPVgV2jCS0w_MlOTUm4h";

// ================================
// IDENTIFICAÇÃO DO SETOR PELO LINK
// ================================

const parametros = new URLSearchParams(window.location.search);
const setorRecebido = parametros.get("setor");
const setor = formatarSetor(setorRecebido);

// ================================
// LOGO
// ================================

function logoSenai() {
    return `
        <img src="logo.png" alt="Logo SENAI" class="logo">
    `;
}

// ================================
// FLUXO DA AVALIAÇÃO
// ================================

function avaliar(nota) {

    notaSelecionada = nota;
    motivoSelecionado = "";

    if (nota <= 3) {

        mostrarMotivosNegativos();

    } else {

        mostrarMotivosPositivos();

    }
}

// ================================
// MOTIVOS NEGATIVOS
// ================================

function mostrarMotivosNegativos() {

    const container = document.querySelector(".container");

    container.innerHTML = `
        ${logoSenai()}

        <h1>O que podemos melhorar?</h1>

        <div class="motivos">

            <button class="botao-motivo" onclick="selecionarMotivo('Tempo de espera')">
                Tempo de espera
            </button>

            <button class="botao-motivo" onclick="selecionarMotivo('Cordialidade no atendimento')">
                Cordialidade no atendimento
            </button>

            <button class="botao-motivo" onclick="selecionarMotivo('Clareza das informações')">
                Clareza das informações
            </button>

            <button class="botao-motivo" onclick="selecionarMotivo('Problema não resolvido')">
                Problema não resolvido
            </button>

            <button class="botao-motivo" onclick="selecionarMotivo('Organização')">
                Organização
            </button>

            <button class="botao-motivo" onclick="selecionarMotivo('Outro')">
                Outro
            </button>

        </div>
    `;
}

// ================================
// MOTIVOS POSITIVOS
// ================================

function mostrarMotivosPositivos() {

    const container = document.querySelector(".container");

    container.innerHTML = `
        ${logoSenai()}

        <h1>O que você mais gostou no atendimento?</h1>

        <div class="motivos">

            <button class="botao-motivo" onclick="selecionarMotivo('Agilidade no atendimento')">
                Agilidade no atendimento
            </button>

            <button class="botao-motivo" onclick="selecionarMotivo('Cordialidade no atendimento')">
                Cordialidade no atendimento
            </button>

            <button class="botao-motivo" onclick="selecionarMotivo('Clareza das informações')">
                Clareza das informações
            </button>

            <button class="botao-motivo" onclick="selecionarMotivo('Problema resolvido')">
                Problema resolvido
            </button>

            <button class="botao-motivo" onclick="selecionarMotivo('Organização')">
                Organização
            </button>

            <button class="botao-motivo" onclick="selecionarMotivo('Outro')">
                Outro
            </button>

        </div>
    `;
}

// ================================
// SELEÇÃO DO MOTIVO
// ================================

function selecionarMotivo(motivo) {

    motivoSelecionado = motivo;

    mostrarComentario();
}

// ================================
// COMENTÁRIO OPCIONAL
// ================================

function mostrarComentario() {

    const container = document.querySelector(".container");

    container.innerHTML = `
        ${logoSenai()}

        <h1>Deseja deixar um comentário?</h1>

        <p class="texto-apoio">
            Este campo é opcional.
        </p>

        <textarea
            id="comentario"
            placeholder="Escreva aqui seu comentário..."
            maxlength="500"
        ></textarea>

        <div class="acoes-comentario">

            <button class="botao-acao" onclick="enviarAvaliacao()">
                Enviar
            </button>

            <button class="botao-pular" onclick="enviarSemComentario()">
                Pular
            </button>

        </div>
    `;
}

function enviarAvaliacao() {

    const campoComentario = document.getElementById("comentario");

    const comentario = campoComentario.value.trim();

    finalizarAvaliacao(comentario);
}

function enviarSemComentario() {

    finalizarAvaliacao("");
}

// ================================
// FINALIZAÇÃO
// ================================

async function finalizarAvaliacao(comentario) {

    const avaliacao = criarPacoteAvaliacao(comentario);

    console.log("PACOTE DA AVALIAÇÃO:");
    console.log(avaliacao);

    const sucesso = await enviarParaSupabase(avaliacao);

    if (sucesso) {

        mostrarAgradecimento();

    } else {

        mostrarErro();

    }
}

// ================================
// PACOTE DA AVALIAÇÃO
// ================================

function criarPacoteAvaliacao(comentario) {

    return {

        setor: setor,

        nota: notaSelecionada,

        classificacao: obterClassificacao(notaSelecionada),

        motivo: motivoSelecionado,

        comentario: comentario

    };
}

// ================================
// ENVIO PARA O SUPABASE
// ================================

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

            const erro = await resposta.text();

            console.error("Erro do Supabase:");
            console.error(erro);

            return false;
        }

        console.log("Avaliação salva com sucesso!");

        return true;

    } catch (erro) {

        console.error("Erro de conexão:");
        console.error(erro);

        return false;
    }
}

// ================================
// CLASSIFICAÇÃO
// ================================

function obterClassificacao(nota) {

    if (nota === 1) {
        return "Péssimo";
    }

    if (nota === 2) {
        return "Ruim";
    }

    if (nota === 3) {
        return "Regular";
    }

    if (nota === 4) {
        return "Bom";
    }

    if (nota === 5) {
        return "Excelente";
    }

    return "";
}

// ================================
// FORMATAÇÃO DO SETOR
// ================================

function formatarSetor(valor) {

    if (!valor) {
        return "Não informado";
    }

    const setores = {
        supervisao: "Pedagogia",
        pedagogia: "Pedagogia",
        secretaria: "Secretaria",
        biblioteca: "Biblioteca",
        coordenacao: "Coordenação",
        portaria: "Portaria"
    };

    const valorNormalizado = valor.toLowerCase();

    return setores[valorNormalizado] || valor;
}

// ================================
// TELAS FINAIS
// ================================

function mostrarAgradecimento() {

    const container = document.querySelector(".container");

    container.innerHTML = `
        ${logoSenai()}

        <h1>Obrigado pela sua avaliação!</h1>

        <p style="font-size: 24px;">
            Sua opinião é muito importante para nós.
        </p>
    `;

    setTimeout(() => {

        location.reload();

    }, 3000);
}

function mostrarErro() {

    const container = document.querySelector(".container");

    container.innerHTML = `
        ${logoSenai()}

        <h1>Não foi possível registrar a avaliação.</h1>

        <p style="font-size: 22px;">
            Tente novamente em alguns instantes.
        </p>
    `;

    setTimeout(() => {

        location.reload();

    }, 4000);
}
