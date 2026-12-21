// Scripts da tela de relatar

const formRelato = document.getElementById('form-relato');
const botaoEnviar = document.getElementById('btn-enviar');
const avisoEnvio = document.getElementById('form-status');

function mostrarAviso(texto, tipo) {
    avisoEnvio.textContent = texto;
    avisoEnvio.className = `form-status form-status--${tipo}`;
    avisoEnvio.hidden = false;
}

function esconderAviso() {
    avisoEnvio.hidden = true;
    avisoEnvio.textContent = '';
}

function valorOuNulo(id) {
    const texto = document.getElementById(id).value.trim();
    return texto === '' ? null : texto;
}

formRelato.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    esconderAviso();

    botaoEnviar.disabled = true;
    const textoOriginal = botaoEnviar.textContent;
    botaoEnviar.textContent = 'Enviando...';

    const municipioDigitado = campoCidade.value.trim();
    const municipio = encontrarCidade(municipioDigitado) || municipioDigitado;

    const relato = {
        name: document.getElementById('titulo').value.trim(),
        description: document.getElementById('descricao').value.trim(),
        link: valorOuNulo('link'),
        state: document.getElementById('uf').value,
        municipality: municipio,
        location: document.getElementById('logradouro').value.trim(),
        reference_point: valorOuNulo('referencia'),
        person_name: document.getElementById('nome').value.trim(),
    };

    try {
        const { error } = await db.from('issues').insert(relato);
        if (error) throw error;

        formRelato.reset();
        carregarCidades('');
        mostrarAviso('Relato enviado com sucesso! Enviaremos para análise.', 'ok');
    } catch (erro) {
        console.error('Erro ao enviar o relato:', erro);
        mostrarAviso('Não foi possível enviar o relato. Tente novamente.', 'erro');
    } finally {
        botaoEnviar.disabled = false;
        botaoEnviar.textContent = textoOriginal;
    }
});