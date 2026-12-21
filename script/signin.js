// Script de login

const PAGINA_GESTOR = 'manager.html';

const formLogin = document.getElementById('form-login');
const botaoEntrar = document.getElementById('btn-entrar');
const avisoLogin = document.getElementById('form-status');

function mostrarAviso(texto, tipo) {
    avisoLogin.textContent = texto;
    avisoLogin.className = `form-status form-status--${tipo}`;
    avisoLogin.hidden = false;
}

function esconderAviso() {
    avisoLogin.hidden = true;
    avisoLogin.textContent = '';
}

function mensagemDeErro(erro) {
    if (erro.code === 'invalid_credentials') return 'E-mail ou senha incorretos.';
    if (erro.code === 'email_not_confirmed') return 'Esta conta ainda não foi confirmada. Fale com o administrador.';
    if (erro.code === 'over_request_rate_limit' || erro.status === 429) {
        return 'Muitas tentativas seguidas. Aguarde um pouco e tente de novo.';
    }
    return 'Não foi possível entrar. Tente novamente em instantes.';
}

formLogin.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    esconderAviso();

    botaoEntrar.disabled = true;
    const textoOriginal = botaoEntrar.textContent;
    botaoEntrar.textContent = 'Entrando...';

    try {
        const { error } = await db.auth.signInWithPassword({
            email: document.getElementById('email').value.trim(),
            password: document.getElementById('senha').value,
        });
        if (error) throw error;

        window.location.replace(PAGINA_GESTOR);
    } catch (erro) {
        console.error('Erro ao entrar:', erro);
        mostrarAviso(mensagemDeErro(erro), 'erro');
        botaoEntrar.disabled = false;
        botaoEntrar.textContent = textoOriginal;
        document.getElementById('senha').focus();
    }
});

(async () => {
    const { data, error } = await db.auth.getUser();
    if (!error && data.user) window.location.replace(PAGINA_GESTOR);
})();