// Proteção de sessão

const PAGINA_LOGIN = 'signin.html';

async function voltarParaLogin() {
    await db.auth.signOut({ scope: 'local' });
    window.location.replace(PAGINA_LOGIN);
}

(async () => {
    const { data, error } = await db.auth.getUser();
    if (error || !data.user) {
        voltarParaLogin();
        return;
    }
    document.documentElement.hidden = false;
})();

db.auth.onAuthStateChange((evento) => {
    if (evento === 'SIGNED_OUT') window.location.replace(PAGINA_LOGIN);
});

document.querySelectorAll('[data-sair]').forEach((botao) => {
    botao.addEventListener('click', async () => {
        await db.auth.signOut();
        window.location.replace(PAGINA_LOGIN);
    });
});