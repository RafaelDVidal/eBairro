// Scripts de login de usuário

const MANAGER_PAGE = 'manager.html';

const loginForm = document.getElementById('form-login');
const loginButton = document.getElementById('btn-login');
const loginStatus = document.getElementById('form-status');

function showStatus(text, type) {
    loginStatus.textContent = text;
    loginStatus.className = `form-status form-status--${type}`;
    loginStatus.hidden = false;
}

function hideStatus() {
    loginStatus.hidden = true;
    loginStatus.textContent = '';
}

function getErrorMessage(error) {
    if (error.code === 'invalid_credentials') return 'E-mail ou senha incorretos.';
    if (error.code === 'email_not_confirmed') return 'Esta conta ainda não foi confirmada. Fale com o administrador.';
    if (error.code === 'over_request_rate_limit' || error.status === 429) {
        return 'Muitas tentativas seguidas. Aguarde um pouco e tente de novo.';
    }
    return 'Não foi possível entrar. Tente novamente em instantes.';
}

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideStatus();

    loginButton.disabled = true;
    const originalText = loginButton.textContent;
    loginButton.textContent = 'Entrando...';

    try {
        const { error } = await db.auth.signInWithPassword({
            email: document.getElementById('email').value.trim(),
            password: document.getElementById('password').value,
        });
        if (error) throw error;

        window.location.replace(MANAGER_PAGE);
    } catch (error) {
        console.error('Erro ao tentar logar:', error);
        showStatus(getErrorMessage(error), 'error');
        loginButton.disabled = false;
        loginButton.textContent = originalText;
        document.getElementById('password').focus();
    }
});

(async () => {
    const { data, error } = await db.auth.getUser();
    if (!error && data.user) window.location.replace(MANAGER_PAGE);
})();