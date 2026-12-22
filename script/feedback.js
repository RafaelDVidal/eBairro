// Scripts da tela de feedback

const FEEDBACK_TABLE = 'feedback';

const feedbackForm = document.getElementById('form-feedback');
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

feedbackForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideStatus();

    const feedback = {
        person_name: document.getElementById('person-name').value.trim(),
        source: document.getElementById('source').value,
        feedback: document.getElementById('message').value.trim(),
    };

    if (!feedback.person_name || !feedback.feedback) {
        showStatus('Preencha o seu nome e o feedback.', 'error');
        return;
    }

    sendButton.disabled = true;
    const originalText = sendButton.textContent;
    sendButton.textContent = 'Enviando...';

    try {
        const { error } = await db.from(FEEDBACK_TABLE).insert(feedback);
        if (error) throw error;

        feedbackForm.reset();
        showStatus('Feedback enviado! Muito obrigado pela sua contribuição.', 'ok');
    } catch (error) {
        console.error('Error sending the feedback:', error);
        showStatus('Não foi possível enviar o feedback. Tente novamente em instantes.', 'error');
    } finally {
        sendButton.disabled = false;
        sendButton.textContent = originalText;
    }
});