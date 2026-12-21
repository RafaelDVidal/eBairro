// Scripts da tela de feedback

const TABELA_FEEDBACK = 'feedback';

const formFeedback = document.getElementById('form-feedback');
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

formFeedback.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    esconderAviso();

    const feedback = {
        person_name: document.getElementById('nome').value.trim(),
        source: document.getElementById('origem').value,
        feedback: document.getElementById('mensagem').value.trim(),
    };

    if (!feedback.person_name || !feedback.feedback) {
        mostrarAviso('Preencha o seu nome e o feedback.', 'erro');
        return;
    }

    botaoEnviar.disabled = true;
    const textoOriginal = botaoEnviar.textContent;
    botaoEnviar.textContent = 'Enviando...';

    try {
        const { error } = await db.from(TABELA_FEEDBACK).insert(feedback);
        if (error) throw error;

        formFeedback.reset();
        mostrarAviso('Feedback enviado! Muito obrigado pela sua contribuição.', 'ok');
    } catch (erro) {
        console.error('Erro ao enviar o feedback:', erro);
        mostrarAviso('Não foi possível enviar o feedback. Tente novamente em instantes.', 'erro');
    } finally {
        botaoEnviar.disabled = false;
        botaoEnviar.textContent = textoOriginal;
    }
});