// Scripts para o envio de situações, relatar

const issueForm = document.getElementById('form-issue');
const sendButton = document.getElementById('btn-send');
const formStatus = document.getElementById('form-status');

function showStatus(text, type) {
    formStatus.textContent = text;
    formStatus.className = `form-status form-status--${type}`;
    formStatus.hidden = false;
}

function hideStatus() {
    formStatus.hidden = true;
    formStatus.textContent = '';
}

function valueOrNull(id) {
    const text = document.getElementById(id).value.trim();
    return text === '' ? null : text;
}

function normalizeLink(text) {
    if (!text) return null;

    let url = text;
    if (!/^https?:\/\//i.test(url)) {
        const hasOtherScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(url) || /^(javascript|data|vbscript|file|mailto|tel|blob):/i.test(url);
        if (hasOtherScheme) throw new Error('Esquema de link não autorizado');
        url = 'https://' + url;
    }

    const address = new URL(url);
    if (!address.hostname.includes('.')) throw new Error('Endereço sem domínio');
    return url;
}

issueForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideStatus();

    let link;
    try {
        link = normalizeLink(document.getElementById('link').value.trim());
    } catch (error) {
        showStatus('O link informado não parece válido. Confira e tente de novo.', 'error');
        document.getElementById('link').focus();
        return;
    }

    sendButton.disabled = true;
    const originalText = sendButton.textContent;
    sendButton.textContent = 'Enviando...';

    const typedCity = cityInput.value.trim();
    const municipality = findCity(typedCity) || typedCity;

    const issue = {
        name: document.getElementById('name').value.trim(),
        description: document.getElementById('description').value.trim(),
        link,
        state: stateSelect.value,
        municipality,
        location: document.getElementById('location').value.trim(),
        reference_point: valueOrNull('reference-point'),
        person_name: document.getElementById('person-name').value.trim(),
    };

    try {
        const { error } = await db.from('issues').insert(issue);
        if (error) throw error;

        issueForm.reset();
        loadCities('');
        showStatus('Relato enviado! Ele será analisado antes de ser publicado.', 'ok');
    } catch (error) {
        console.error('Erro ao enviar o relato:', error);
        showStatus('Não foi possível enviar o relato. Tente novamente em instantes.', 'error');
    } finally {
        sendButton.disabled = false;
        sendButton.textContent = originalText;
    }
});