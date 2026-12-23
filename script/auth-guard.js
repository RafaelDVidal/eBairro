// Proteção de sessão

const LOGIN_PAGE = 'signin.html';

async function goToLogin() {
    await db.auth.signOut({ scope: 'local' });
    window.location.replace(LOGIN_PAGE);
}

const managerAccess = (async () => {
    const { data, error } = await db.auth.getUser();
    if (error || !data.user) {
        goToLogin();
        return false;
    }
    document.documentElement.hidden = false;
    return true;
})();

db.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') window.location.replace(LOGIN_PAGE);
});

document.querySelectorAll('[data-logout]').forEach((button) => {
    button.addEventListener('click', async () => {
        await db.auth.signOut();
        window.location.replace(LOGIN_PAGE);
    });
});