// Scripts para busca de municípios

const selectUf = document.getElementById('uf');
const campoCidade = document.getElementById('cidade');
const listaCidades = document.getElementById('cidades');
const erroCidade = document.getElementById('cidade-erro');

const MSG_INVALIDA = 'Escolha uma cidade da lista.';
const MSG_VAZIA = 'Informe a cidade.';

const cacheCidades = {};
let cidadesAtuais = [];

function normalizar(texto) {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function encontrarCidade(texto) {
    const alvo = normalizar(texto);
    return cidadesAtuais.find((nome) => normalizar(nome) === alvo);
}

function mostrarErro(mensagem) {
    erroCidade.textContent = mensagem;
    erroCidade.hidden = false;
    campoCidade.classList.add('has-error');
}

function limparErro() {
    erroCidade.textContent = '';
    erroCidade.hidden = true;
    campoCidade.classList.remove('has-error');
}

function atualizarValidade() {
    const digitado = campoCidade.value.trim();
    if (digitado && !encontrarCidade(digitado)) {
        campoCidade.setCustomValidity(MSG_INVALIDA);
    } else {
        campoCidade.setCustomValidity('');
    }
}

function definirEstadoCampo(placeholder, habilitado) {
    campoCidade.placeholder = placeholder;
    campoCidade.disabled = !habilitado;
}

function preencherSugestoes(nomes) {
    const opcoes = nomes.map((nome) => {
        const opcao = document.createElement('option');
        opcao.value = nome;
        return opcao;
    });
    listaCidades.replaceChildren(...opcoes);
}

async function carregarCidades(uf) {
    cidadesAtuais = [];
    preencherSugestoes([]);
    campoCidade.value = '';
    limparErro();
    atualizarValidade();

    if (!uf) {
        definirEstadoCampo('Selecione uma UF primeiro', false);
        return;
    }

    definirEstadoCampo('Carregando cidades...', false);

    if (!cacheCidades[uf]) {
        try {
            const url = `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios?orderBy=nome`;
            const resposta = await fetch(url);
            if (!resposta.ok) throw new Error(`Erro ${resposta.status}`);
            const municipios = await resposta.json();
            cacheCidades[uf] = municipios.map((m) => m.nome);
        } catch (erro) {
            console.error('Não foi possível carregar as cidades:', erro);
            if (selectUf.value === uf) {
                definirEstadoCampo('Não foi possível carregar as cidades', false);
            }
            return;
        }
    }

    if (selectUf.value === uf) {
        cidadesAtuais = cacheCidades[uf];
        preencherSugestoes(cidadesAtuais);
        definirEstadoCampo(campoCidade.dataset.placeholderPronto || 'Digite para filtrar a cidade', true);
    }
}

selectUf.addEventListener('change', () => carregarCidades(selectUf.value));

campoCidade.addEventListener('input', () => {
    limparErro();
    atualizarValidade();
});

campoCidade.addEventListener('change', () => {
    const digitado = campoCidade.value.trim();
    const cidade = digitado ? encontrarCidade(digitado) : null;

    if (cidade) campoCidade.value = cidade;
    atualizarValidade();

    if (digitado && !cidade) {
        mostrarErro(MSG_INVALIDA);
    } else {
        limparErro();
    }
});

campoCidade.addEventListener('invalid', () => {
    mostrarErro(campoCidade.value.trim() ? MSG_INVALIDA : MSG_VAZIA);
});

carregarCidades(selectUf.value);